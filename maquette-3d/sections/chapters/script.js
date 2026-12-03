// Chapitres 3D de l'accueil (préfixe ch-) : « Faites défiler », « Passer l'intro », suivi des boutons,
// portes du chapitre 3 vers les onglets de #offres, et affichage de secours des textes si le moteur 3D
// tarde (téléphone lent) ou ne démarre pas (WebGL indisponible).
(function () {
    'use strict';

    var stage = document.querySelector('.scroll-stage');
    var first = document.getElementById('slide-1');
    if (!stage || !first) return;

    var YAN = window.YAN || {};
    var body = document.body;
    var dock = document.getElementById('chDock');
    var skip = document.getElementById('chSkip');
    var canvas = document.getElementById('webgl');
    var slides = [1, 2, 3, 4].map(function (i) { return document.getElementById('slide-' + i); });
    // Mêmes fenêtres que le moteur (app.js) : servent à l'affichage de secours et à la navigation entre chapitres.
    var WINDOWS = [[-0.10, 0.19], [0.24, 0.46], [0.52, 0.74], [0.79, 1.05]];
    var SLIDE_TARGETS = [0, 0.35, 0.63, 0.90];
    var SKIP_UNTIL = 0.77;   // au chapitre 4, les offres arrivent : « Passer l'intro » s'efface

    function track(id) { if (typeof YAN.track === 'function') YAN.track('cta_click', { id: id }); }
    function stageMax() { return Math.max(1, stage.offsetHeight - window.innerHeight); }
    function loading() { return body.classList.contains('is-loading'); }
    function scrollTop() { return window.pageYOffset || document.documentElement.scrollTop || 0; }
    function goTo(target) {
        if (typeof YAN.scrollTo === 'function') YAN.scrollTo(target);
        else target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    function focusSoft(el) {
        if (!el) return;
        if (!el.hasAttribute('tabindex') && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) el.setAttribute('tabindex', '-1');
        try { el.focus({ preventScroll: true }); } catch (err) { el.focus(); }
    }
    // Appelle fn quand le défilement doux est terminé (plus d'événement scroll pendant 180 ms).
    function afterScroll(fn) {
        var done = false, idle = 0;
        function finish() {
            if (done) return;
            done = true;
            clearTimeout(idle);
            window.removeEventListener('scroll', onScroll);
            fn();
        }
        function onScroll() { clearTimeout(idle); idle = setTimeout(finish, 180); }
        window.addEventListener('scroll', onScroll, { passive: true });
        idle = setTimeout(finish, 450);
        setTimeout(finish, 3000);
    }

    // ── Moteur 3D en route ? Le moteur dimensionne le canvas dès que WebGL est prêt. ─────────
    function engineRunning() { return !!(canvas && canvas.style.width); }
    var fallback = false, armed = false;
    function fallbackSlides(fraction, y) {
        if (engineRunning()) { fallback = false; return; }   // le moteur a démarré : il reprend la main
        var past = y > stageMax() + window.innerHeight * 0.02;
        slides.forEach(function (slide, i) {
            if (slide) slide.classList.toggle('active', !past && fraction >= WINDOWS[i][0] && fraction <= WINDOWS[i][1]);
        });
    }

    // ── Dock bas d'écran : « Faites défiler » (premier écran) + « Passer l'intro » (scène) ───
    var bar = document.getElementById('hdBar');   // barre d'action mobile de l'en-tête, si présente
    var scrolled = scrollTop() > 8, ticking = false;
    function update() {
        ticking = false;
        var y = scrollTop();
        var fraction = y / stageMax();
        if (y > 8) scrolled = true;
        if (!armed && !loading()) {
            armed = true;
            // Préchargeur fermé : si le moteur n'a toujours pas démarré, les textes s'affichent sans lui.
            setTimeout(function () { if (!engineRunning()) { fallback = true; request(); } }, 400);
        }
        if (dock) {
            var on = !loading() && fraction < SKIP_UNTIL;
            dock.classList.toggle('is-on', on);
            dock.classList.toggle('is-top', on && !scrolled);
            dock.classList.toggle('is-raised', !!(bar && bar.classList.contains('is-visible')));
        }
        if (fallback) fallbackSlides(fraction, y);
    }
    function request() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(update);
    }
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    if ('MutationObserver' in window) {
        new MutationObserver(request).observe(body, { attributes: true, attributeFilter: ['class'] });
        if (bar) new MutationObserver(request).observe(bar, { attributes: true, attributeFilter: ['class'] });
    }
    update();

    if (skip) {
        skip.addEventListener('click', function (e) {
            var target = document.getElementById('offres');
            if (!target) return;   // pas de section offres : l'ancre native suffit
            e.preventDefault();
            track('passer-intro');
            goTo(target);
            // Clavier (detail 0) : le focus suit, sans faire sauter le défilement doux.
            if (e.detail === 0) afterScroll(function () { focusSoft(target.querySelector('h2') || target); });
        });
    }

    // ── Boutons et lien des chapitres (le défilement doux est géré par data-go dans yan.js) ──
    Array.prototype.forEach.call(document.querySelectorAll('.slide [data-ch-cta]'), function (link) {
        link.addEventListener('click', function () { track(link.getAttribute('data-ch-cta')); });
    });
    // ── Passerelles entre chapitres (Slide 1 -> 2 -> 3 -> 4) ────────────────────────────────
    Array.prototype.forEach.call(document.querySelectorAll('.slide [data-slide-go]'), function (btn) {
        btn.addEventListener('click', function (e) {
            var idx = parseInt(btn.getAttribute('data-slide-go'), 10);
            if (!(idx >= 0 && idx < SLIDE_TARGETS.length)) return;
            e.preventDefault();
            window.scrollTo({ top: Math.round(SLIDE_TARGETS[idx] * stageMax()), behavior: 'smooth' });
            if (e.detail === 0) afterScroll(function () { focusSoft(slides[idx]); });
        });
    });

    // ── Chapitre 3 : chaque porte ouvre l'onglet correspondant de #offres ────────────────────
    Array.prototype.forEach.call(document.querySelectorAll('.ch-door, .ch-svc'), function (door) {
        door.addEventListener('click', function (e) {
            var key = door.getAttribute('data-ch-door') || '';
            track('chapitre-' + key);
            var tab = document.getElementById('of-tab-' + key);
            if (!tab) return;
            if (tab.getAttribute('aria-selected') !== 'true') {
                // L'onglet change avant l'arrivée, sans que son éventuel focus ne fasse sauter la page.
                var nativeFocus = tab.focus;
                tab.focus = function () { try { nativeFocus.call(tab, { preventScroll: true }); } catch (err) { /* ignoré */ } };
                try { tab.click(); } finally { delete tab.focus; }
            }
            if (e.detail === 0) afterScroll(function () { focusSoft(tab); });
        });
    });

    // ── Clavier : la scène est fixe, Tab ne fait pas défiler la page. Un élément d'un chapitre ──
    // inactif qui reçoit le focus amène ce chapitre à l'écran : le moteur l'active, le focus se voit.
    slides.forEach(function (slide, i) {
        if (!slide) return;
        slide.addEventListener('focusin', function () {
            if (slide.classList.contains('active') || loading()) return;
            var w = WINDOWS[i];
            window.scrollTo(0, Math.round(Math.max(0, (w[0] + w[1]) / 2) * stageMax()));
            request();
        });
    });
})();

// Petit écran : une fois la scène 3D passée, l'objet en verre se retrouve derrière le texte des
// sections. On l'atténue, puis on le rend au contact (le moteur y joue son dernier chapitre).
(function () {
    'use strict';
    var stage = document.querySelector('.scroll-stage');
    var canvas = document.getElementById('webgl');
    var contact = document.getElementById('contact');
    if (!stage || !canvas || !window.matchMedia) return;
    var narrow = window.matchMedia('(max-width: 900px), (max-aspect-ratio: 4/5)');
    var ticking = false;
    function update() {
        ticking = false;
        var vh = window.innerHeight;
        var past = stage.getBoundingClientRect().bottom < vh * 0.4;
        var inContact = !!contact && contact.getBoundingClientRect().top < vh * 0.6;
        document.body.classList.toggle('ch-dim', narrow.matches && past && !inContact);
    }
    window.addEventListener('scroll', function () {
        if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
})();
