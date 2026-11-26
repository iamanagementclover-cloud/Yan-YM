/* FAQ : accordéon exclusif, hauteur animée, liens profonds #faq-1 à #faq-8, suivi faq_open. */
(function () {
    'use strict';
    var root = document.getElementById('faq');
    if (!root) return;

    var DURATION = 350;                                  // aligné sur la transition CSS de .fq-panel
    var HASH = /^#faq-(\d+)$/;
    var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    var findable = 'onbeforematch' in document.body;     // hidden="until-found" : Ctrl+F ouvre la bonne réponse

    var entries = [];
    Array.prototype.forEach.call(root.querySelectorAll('.fq-item'), function (item) {
        var btn = item.querySelector('.fq-btn');
        var panel = btn && document.getElementById(btn.getAttribute('aria-controls'));
        if (!panel) return;
        var label = btn.querySelector('.fq-label') || btn;
        var tag = item.id ? root.querySelector('.fq-tag[href="#' + item.id + '"]') : null;
        entries.push({ item: item, btn: btn, panel: panel, tag: tag, timer: 0, q: label.textContent.replace(/\s+/g, ' ').trim() });
    });
    if (!entries.length) return;

    function hide(panel) {
        if (findable) panel.setAttribute('hidden', 'until-found'); else panel.hidden = true;
    }
    function isOpen(e) { return e.btn.getAttribute('aria-expanded') === 'true'; }
    function entryOf(node) {
        for (var i = 0; i < entries.length; i++) {
            if (entries[i].item === node || entries[i].btn === node || entries[i].panel === node) return entries[i];
        }
        return null;
    }
    function track(e) {
        var Y = window.YAN;
        if (Y && typeof Y.track === 'function') Y.track('faq_open', { q: e.q });
    }

    // Sans JavaScript, toutes les réponses restent lisibles ; ici on replie tout.
    root.classList.add('fq-on');
    entries.forEach(function (e) {
        e.btn.setAttribute('aria-expanded', 'false');
        hide(e.panel);
    });

    // Ouvre ou ferme un panneau, en animant la hauteur (0 <-> hauteur du contenu).
    function setOpen(e, open, instant) {
        var panel = e.panel;
        clearTimeout(e.timer);
        e.btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        e.item.classList.toggle('is-open', open);
        if (e.tag) {                                      // l'accès direct suit la question ouverte
            e.tag.classList.toggle('is-active', open);
            if (open) e.tag.setAttribute('aria-current', 'true'); else e.tag.removeAttribute('aria-current');
        }
        if (instant || reduce.matches) {
            panel.style.height = '';
            if (open) panel.hidden = false; else hide(panel);
            return;
        }
        var from = panel.hidden ? 0 : panel.getBoundingClientRect().height;
        panel.hidden = false;
        panel.style.height = from + 'px';
        var to = open ? panel.scrollHeight : 0;
        void panel.offsetHeight;                          // fige la hauteur de départ avant la transition
        panel.style.height = to + 'px';
        e.timer = setTimeout(function () {
            panel.style.height = '';
            if (!open) hide(panel);
        }, DURATION + 50);
    }

    // Une seule réponse ouverte à la fois.
    // keepInPlace : si la réponse ouverte est AU-DESSUS, on la referme d'un coup et on compense
    // le défilement pour que la question touchée reste sous le doigt.
    function openEntry(target, opts) {
        opts = opts || {};
        var already = isOpen(target);
        var before = target.btn.getBoundingClientRect().top;
        var shifted = false;
        entries.forEach(function (e) {
            if (e === target || !isOpen(e)) return;
            var above = e.item.compareDocumentPosition(target.item) & Node.DOCUMENT_POSITION_FOLLOWING;
            if (above || opts.instantOthers) {
                setOpen(e, false, true);
                if (above) shifted = true;
            } else {
                setOpen(e, false, false);
            }
        });
        if (shifted && opts.keepInPlace) {
            var delta = target.btn.getBoundingClientRect().top - before;
            if (delta) window.scrollTo(0, (window.pageYOffset || document.documentElement.scrollTop) + delta);
        }
        setOpen(target, true, opts.instant || already);
        if (!already) track(target);
    }

    // Garde l'adresse en phase avec la question ouverte (lien partageable), sans ajouter d'historique.
    function setHash(hash) {
        if (!window.history || typeof history.replaceState !== 'function') return;
        try {
            if (hash) {
                if (location.hash !== hash) history.replaceState(history.state, '', hash);
            } else if (HASH.test(location.hash)) {
                history.replaceState(history.state, '', location.pathname + location.search);
            }
        } catch (err) { /* file:// ou bac à sable : sans conséquence */ }
    }

    function flash(e) {
        if (reduce.matches) return;
        e.item.classList.remove('is-target');
        void e.item.offsetWidth;
        e.item.classList.add('is-target');
        setTimeout(function () { e.item.classList.remove('is-target'); }, 1400);
    }

    // Attend la fin du préchargeur (le moteur 3D bloque le défilement pendant le chargement).
    function whenReady(fn) {
        var body = document.body;
        var raf = window.requestAnimationFrame || function (cb) { return setTimeout(cb, 16); };
        if (!body.classList.contains('is-loading')) { raf(function () { raf(fn); }); return; }
        var done = false, obs = null;
        var finish = function () {
            if (done) return;
            done = true;
            if (obs) obs.disconnect();
            setTimeout(fn, 120);
        };
        if (window.MutationObserver) {
            obs = new MutationObserver(function () { if (!body.classList.contains('is-loading')) finish(); });
            obs.observe(body, { attributes: true, attributeFilter: ['class'] });
        }
        setTimeout(finish, 10000);
    }

    function fromHash(hash) {
        var m = HASH.exec(hash || '');
        return m ? entryOf(document.getElementById('faq-' + m[1])) : null;
    }

    // La question est-elle déjà bien placée à l'écran (sous l'en-tête, dans le haut de la fenêtre) ?
    function inView(el) {
        var header = document.querySelector('.main-header');
        var min = header ? header.getBoundingClientRect().bottom : 0;
        var top = el.getBoundingClientRect().top;
        return top >= min + 8 && top <= window.innerHeight * 0.55;
    }

    // Lien profond : ouvre la bonne question puis amène le visiteur dessus
    // (au chargement toujours, au clic seulement si elle n'est pas déjà sous les yeux).
    function goTo(e, animate, always) {
        openEntry(e, { instantOthers: true, instant: !animate });
        whenReady(function () {
            if (always || !inView(e.item)) {
                var Y = window.YAN;
                if (Y && typeof Y.scrollTo === 'function') Y.scrollTo(e.item);
                else e.item.scrollIntoView();
            }
            flash(e);
        });
    }

    root.addEventListener('click', function (ev) {
        var btn = ev.target.closest && ev.target.closest('.fq-btn');
        var e = btn && entryOf(btn);
        if (!e) return;
        if (isOpen(e)) {
            setOpen(e, false, false);
            setHash('');
        } else {
            openEntry(e, { keepInPlace: true });
            setHash('#' + e.item.id);
        }
    });

    // Flèches haut / bas, Début / Fin : passer d'une question à l'autre au clavier.
    root.addEventListener('keydown', function (ev) {
        var btn = ev.target.closest && ev.target.closest('.fq-btn');
        if (!btn) return;
        var i = entries.indexOf(entryOf(btn)), n = entries.length, next = -1;
        if (ev.key === 'ArrowDown') next = (i + 1) % n;
        else if (ev.key === 'ArrowUp') next = (i - 1 + n) % n;
        else if (ev.key === 'Home') next = 0;
        else if (ev.key === 'End') next = n - 1;
        if (next < 0) return;
        ev.preventDefault();
        entries[next].btn.focus();
    });

    // Recherche dans la page (Ctrl+F) sur une réponse repliée : on l'ouvre proprement.
    if (findable) {
        entries.forEach(function (e) {
            e.panel.addEventListener('beforematch', function () {
                if (!isOpen(e)) openEntry(e, { instant: true, instantOthers: true });
            });
        });
    }

    // Liens internes vers une question (#faq-3), où qu'ils soient dans la page.
    // Le focus passe sur la question ouverte (WCAG 2.4.3) : le lecteur d'écran l'annonce dépliée
    // et la touche Tab suivante entre dans la réponse.
    document.addEventListener('click', function (ev) {
        var a = ev.target.closest && ev.target.closest('a[href^="#faq-"]');
        var e = a && fromHash(a.getAttribute('href'));
        if (!e) return;
        ev.preventDefault();
        goTo(e, true);
        whenReady(function () {
            try { e.btn.focus({ preventScroll: true }); } catch (x) { e.btn.focus(); }
        });
        setHash('#' + e.item.id);
    });
    window.addEventListener('hashchange', function () {
        var e = fromHash(location.hash);
        if (e) goTo(e, true, true);
    });

    var initial = fromHash(location.hash);
    if (initial) goTo(initial, false, true);
})();
