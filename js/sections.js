/* Généré par patch_template.py depuis maquette-3d/sections/<nom>/script.js : ne pas éditer ici. */

/* ── offres ── */
// Offres : 3 portes en onglets accessibles (tablist / tab / tabpanel), flèches clavier,
// indicateur glissant, transition douce, ouverture par l'URL (#offres-attirer, #offres-gerer, #offres-temps).
(function () {
    'use strict';
    var root = document.getElementById('offres');
    if (!root) return;
    var tablist = root.querySelector('.of-tabs');
    var tabs = Array.prototype.slice.call(root.querySelectorAll('.of-tab[role="tab"]'));
    if (!tablist || !tabs.length) return;

    var YAN = window.YAN || {};
    var glider = tablist.querySelector('.of-glider');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var doors = tabs.map(function (t) { return t.getAttribute('data-door'); });
    var HASH = { '#offres-attirer': 'attirer', '#offres-connaitre': 'connaitre', '#offres-community': 'community', '#offres-gerer': 'gerer', '#offres-temps': 'temps' };
    // Correspondance avec la question « priorité » du configurateur (#projet).
    var PRIORITE = { attirer: 'visible', connaitre: 'connaitre', community: 'connaitre', gerer: 'gerer', temps: 'temps' };
    var selected = tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0] || tabs[0];
    var current = selected.getAttribute('data-door');

    function track(name, data) { if (typeof YAN.track === 'function') YAN.track(name, data); }
    function tabFor(door) { return tabs[doors.indexOf(door)] || null; }
    function panelOf(tab) { return document.getElementById(tab.getAttribute('aria-controls')); }

    // Indicateur glissant sous l'onglet actif.
    function placeGlider(instant) {
        var tab = tabFor(current);
        if (!glider || !tab) return;
        if (instant) tablist.classList.add('is-instant');
        tablist.style.setProperty('--of-gx', tab.offsetLeft + 'px');
        tablist.style.setProperty('--of-gw', tab.offsetWidth + 'px');
        tablist.classList.add('is-ready');
        if (instant) {
            void tablist.offsetWidth;
            tablist.classList.remove('is-instant');
        }
    }

    function select(door, opts) {
        opts = opts || {};
        var tab = tabFor(door);
        if (!tab) return;
        if (door !== current) {
            current = door;
            if (opts.instant) tablist.classList.add('is-instant');   // pas de fondu à l'ouverture par l'URL
            tabs.forEach(function (t) {
                var on = t === tab;
                t.setAttribute('aria-selected', on ? 'true' : 'false');
                t.setAttribute('tabindex', on ? '0' : '-1');
                var p = panelOf(t);
                if (p) p.hidden = !on;
            });
            root.setAttribute('data-door', door);
            var panel = panelOf(tab);
            if (panel && !reduce && !opts.instant) {
                panel.classList.remove('is-entering');
                void panel.offsetWidth;                       // relance l'animation d'entrée
                panel.classList.add('is-entering');
            }
            placeGlider(!!opts.instant);
            if (opts.track !== false) track('cta_click', { id: 'offres-' + door });
        }
        if (opts.focus) {
            try { tab.focus({ preventScroll: true }); } catch (e) { tab.focus(); }
        }
    }

    // Clic sur un onglet
    tabs.forEach(function (t) {
        t.addEventListener('click', function () { select(t.getAttribute('data-door')); });
    });

    // Clavier : flèches gauche / droite, Début, Fin (activation automatique)
    tablist.addEventListener('keydown', function (e) {
        var i = tabs.indexOf(document.activeElement);
        if (i < 0) return;
        var n = null;
        if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') n = 0;
        else if (e.key === 'End') n = tabs.length - 1;
        if (n === null) return;
        e.preventDefault();
        select(doors[n], { focus: true });
    });

    // Raccourcis « Autre priorité ? » en bas de panneau : on remonte aux onglets.
    root.addEventListener('click', function (e) {
        var sw = e.target.closest && e.target.closest('.of-switch');
        if (sw) {
            select(sw.getAttribute('data-door'), { focus: true });
            if (typeof YAN.scrollTo === 'function') YAN.scrollTo(tablist);
            return;
        }
        var go = e.target.closest && e.target.closest('.of-go');
        if (go) {
            var door = go.getAttribute('data-door') || current;
            track('cta_click', { id: 'offres-' + door + '-projet' });
            window.dispatchEvent(new CustomEvent('yan:offre', { detail: { door: door, priorite: PRIORITE[door] || '' } }));
            return;
        }
        var ext = e.target.closest && e.target.closest('[data-of-track]');
        if (ext) track('cta_click', { id: ext.getAttribute('data-of-track') });
    });

    // Ouverture par l'URL : #offres-attirer, #offres-gerer, #offres-temps
    function doorFromHash(hash) { return HASH[String(hash || '').toLowerCase()] || null; }
    var initial = doorFromHash(window.location.hash);
    if (initial) {
        select(initial, { track: false, instant: true });
        window.addEventListener('load', function () {
            setTimeout(function () { if (typeof YAN.scrollTo === 'function') YAN.scrollTo(root); }, 250);
        });
    }
    window.addEventListener('hashchange', function () {
        var door = doorFromHash(window.location.hash);
        if (!door) return;
        select(door, { track: false });
        if (typeof YAN.scrollTo === 'function') YAN.scrollTo(root);
    });
    // Liens internes vers une porte (même si l'URL contient déjà ce fragment).
    document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href^="#offres-"]');
        if (!a) return;
        var door = doorFromHash(a.getAttribute('href'));
        if (!door) return;
        e.preventDefault();
        select(door);
        if (typeof YAN.scrollTo === 'function') YAN.scrollTo(root);
    });

    // Position de l'indicateur : au chargement, puis à chaque changement de taille.
    placeGlider(true);
    if ('ResizeObserver' in window) new ResizeObserver(function () { placeGlider(true); }).observe(tablist);
    else window.addEventListener('resize', function () { placeGlider(true); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { placeGlider(true); });
})();

/* ── realisations ── */
// Réalisations : bandes de logos en sens opposés, carte dépliée au survol, filtres par secteur (compteurs,
// annonce vocale, transition douce), témoignages rendus seulement s'ils existent, suivi des clics.
(function () {
    'use strict';
    var root = document.getElementById('realisations');
    if (!root) return;
    var grid = root.querySelector('.rz-grid');
    if (!grid) return;

    /* Témoignages clients. VIDE tant que le propriétaire n'a pas recueilli de vraies citations :
       le bloc « Ce qu'ils en disent » reste alors masqué. Ne jamais inventer de citation.
       Une entrée par client, chemins d'images écrits EN ENTIER depuis la racine du site :
       {
           citation: "Texte exact, validé par écrit par le client, sans guillemets.",   // obligatoire
           nom: 'Prénom N.',                                                         // obligatoire, tel qu'autorisé par le client
           role: 'Gérante',                                                          // facultatif
           entreprise: "Hôtel Fleur d'Ylang",                                        // facultatif
           logo: './assets/realisations-fleur-dylang.png',                           // facultatif : logo (thème sombre, ou unique)
           logoClair: './assets/realisations-fleur-dylang-clair.png'                 // facultatif : variante lisible sur fond clair
       }
       Logos déjà disponibles : voir les <img> des cartes dans section.html (variantes rz-on-dark / rz-on-light). */
    var TESTIMONIALS = [
        /* Entrées préparées, À NE DÉCOMMENTER qu'après validation écrite du client.
           Brouillons et messages de demande : TEMOIGNAGES-BROUILLONS.md (racine du site).
           citation et nom restent vides tant que rien n'est validé : une entrée vide est ignorée.
        { citation: '', nom: '', role: '', entreprise: 'Maxi Market', logo: './assets/realisations-maxi-market.png' },
        { citation: '', nom: '', role: '', entreprise: "Hôtel Fleur d'Ylang", logo: './assets/realisations-fleur-dylang.png', logoClair: './assets/realisations-fleur-dylang-clair.png' },
        { citation: '', nom: '', role: '', entreprise: 'Nosy Mitsio', logo: './assets/realisations-nosy-mitsio.png' },
        { citation: '', nom: '', role: '', entreprise: 'VaoVao Hotel', logo: './assets/realisations-vaovao-hotel-sombre.png', logoClair: './assets/realisations-vaovao-hotel.png' },
        { citation: '', nom: '', role: '', entreprise: 'Akomba Kite', logo: './assets/realisations-akonba-kite.png', logoClair: './assets/realisations-akonba-kite-clair.png' },
        { citation: '', nom: '', role: '', entreprise: "Bat'Store", logo: './assets/realisations-bat-store.png' },
        { citation: '', nom: '', role: '', entreprise: 'Villa Telococo', logo: './assets/realisations-villa-telococo-sombre.png', logoClair: './assets/realisations-villa-telococo.png' },
        { citation: '', nom: '', role: '', entreprise: 'Immersion Evasion', logo: './assets/realisations-immersion-evasion.png' }
        */
    ];

    var YAN = window.YAN || {};
    function track(name, data) {
        if (typeof YAN.track === 'function') YAN.track(name, data);
    }
    var esc = typeof YAN.esc === 'function' ? YAN.esc : function (text) {
        return String(text == null ? '' : text).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    };
    var motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    function reduced() { return !!(motionQuery && motionQuery.matches); }
    function each(list, fn) { Array.prototype.forEach.call(list, fn); }

    var items = Array.prototype.slice.call(grid.querySelectorAll('.rz-item'));

    // 1. Bandes de logos : deux rangées de capsules qui défilent en sens opposés. Une capsule ne montre que le logo ;
    //    la carte complète (capture, secteur, texte, lien) se déplie au survol, au toucher ou au focus clavier.
    //    Les cartes restent écrites dans .rz-grid : sans JavaScript, la grille d'origine s'affiche. Ici elle sert
    //    de réserve, et chaque carte n'existe qu'une fois : elle est déplacée dans la capsule ouverte.
    var strip = (function () {
        var SPEED = 38;          // px par seconde
        var IDLE = 2500;         // reprise après un geste du visiteur (ms)
        var OPEN_DELAY = 110;    // survol bref en traversant les bandes : rien ne s'ouvre
        var CLOSE_DELAY = 140;
        var MIN_TWO_ROWS = 8;    // en dessous (choix d'un secteur) : une seule bande
        var nav = root.querySelector('.rz-nav');
        var playBtn = nav && nav.querySelector('.rz-play');
        var stage = document.createElement('div');
        stage.className = 'rz-bands';
        stage.id = 'rz-bands';
        grid.parentNode.insertBefore(stage, grid);
        grid.hidden = true;

        var bands = [], list = items, raf = 0, last = 0, width = 0, idleUntil = 0;
        var onScreen = false, userPaused = false, drag = null;
        var open = null, openTimer = 0, closeTimer = 0, muteFocus = false;

        function now() { return window.performance ? performance.now() : Date.now(); }
        function idle(ms) { idleUntil = now() + (ms || IDLE); }
        function text(item, sel) { var el = item.querySelector(sel); return el ? el.textContent.trim() : ''; }

        // ── Construction ──
        function makeCell(item, isCopy) {
            var cell = document.createElement('li');
            cell.className = 'rz-cell';
            cell.setAttribute('data-cat', item.getAttribute('data-cat'));
            cell.setAttribute('data-slug', item.getAttribute('data-slug'));
            var cap = document.createElement('button');
            cap.type = 'button';
            cap.className = 'rz-cap';
            cap.setAttribute('aria-expanded', 'false');
            cap.setAttribute('aria-label', text(item, '.rz-name') + ', ' + text(item, '.chip') + ' : voir le détail');
            var logo = item.querySelector('.rz-logo').cloneNode(true);
            each(logo.querySelectorAll('img'), function (img) {
                // Même surface visuelle pour tous : un logo carré est plus étroit qu'un logo tout en longueur.
                var ratio = (img.getAttribute('width') || 3) / (img.getAttribute('height') || 1);
                img.style.width = Math.min(68, 34 * Math.sqrt(ratio)).toFixed(1) + '%';
                img.loading = 'eager';
            });
            cap.appendChild(logo);
            cell.appendChild(cap);
            if (isCopy) {   // copies de la boucle : muettes pour les lecteurs d'écran et hors tabulation
                cell.setAttribute('aria-hidden', 'true');
                cap.tabIndex = -1;
            }
            cell.rzItem = item;
            cell.addEventListener('pointerenter', function (e) {
                if (e.pointerType !== 'mouse' || drag) return;
                clearTimeout(closeTimer);
                clearTimeout(openTimer);
                if (open !== cell) openTimer = setTimeout(function () { show(cell); }, OPEN_DELAY);
            });
            cell.addEventListener('pointerleave', function (e) {
                if (e.pointerType !== 'mouse') return;
                clearTimeout(openTimer);
                if (open === cell) { clearTimeout(closeTimer); closeTimer = setTimeout(hide, CLOSE_DELAY); }
            });
            cap.addEventListener('click', function () { clearTimeout(openTimer); show(cell); });
            cap.addEventListener('focus', function () {
                if (muteFocus || !cap.matches(':focus-visible')) return;
                bring(cell);
                show(cell);
            });
            cell.addEventListener('focusout', function (e) {
                if (open === cell && !cell.contains(e.relatedTarget) && !cell.matches(':hover')) hide();
            });
            return cell;
        }

        function makeBand(rowItems, dir) {
            var ul = document.createElement('ul');
            ul.className = 'rz-band';
            ul.setAttribute('role', 'list');
            var band = { el: ul, items: rowItems, dir: dir, pos: 0, loop: 0, vel: 0, nudge: 0, hover: false, copies: 0 };
            rowItems.forEach(function (it) { ul.appendChild(makeCell(it, false)); });
            stage.appendChild(ul);
            ul.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') band.hover = true; });
            ul.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') band.hover = false; });
            ul.addEventListener('dragstart', function (e) { e.preventDefault(); });
            ul.addEventListener('pointerdown', function (e) {
                if (!band.loop || e.button !== 0 || (e.target.closest && e.target.closest('.rz-card'))) return;
                band.nudge = 0;
                drag = { band: band, x: e.clientX, from: band.pos, moved: false, lastX: e.clientX, lastT: now(), v: 0 };
            });
            ul.addEventListener('wheel', function (e) {
                if (!band.loop || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
                e.preventDefault();
                hide();
                idle();
                place(band, band.pos + e.deltaX);
            }, { passive: false });
            return band;
        }

        function build() {
            hide(true);
            stage.textContent = '';
            var two = list.length >= MIN_TWO_ROWS;
            bands = two
                ? [makeBand(list.filter(function (_, i) { return i % 2 === 0; }), 1),
                   makeBand(list.filter(function (_, i) { return i % 2 === 1; }), -1)]
                : [makeBand(list, 1)];
            measure();
        }

        // Longueur d'un tour, et assez de copies pour remplir l'écran. Une bande seule trop courte reste centrée.
        function measure() {
            width = stage.clientWidth;
            bands.forEach(function (band) {
                var first = band.el.firstElementChild;
                if (!first) return;
                var gap = parseFloat(getComputedStyle(band.el).columnGap) || 0;
                band.step = first.offsetWidth + gap;
                var loop = band.items.length * band.step;
                var still = bands.length === 1 && loop - gap <= width;
                var copies = still ? 0 : Math.ceil(width / loop);
                while (band.copies < copies) {
                    band.items.forEach(function (it) { band.el.appendChild(makeCell(it, true)); });
                    band.copies++;
                }
                while (band.copies > copies) {
                    band.items.forEach(function () {
                        if (open === band.el.lastElementChild) hide(true);
                        band.el.removeChild(band.el.lastElementChild);
                    });
                    band.copies--;
                }
                band.loop = still ? 0 : loop;
                band.el.classList.toggle('is-static', still);
                place(band, still ? 0 : band.pos);
            });
            if (nav) nav.hidden = !bands.some(function (b) { return b.loop; });
        }

        function place(band, p) {
            if (band.loop) p = ((p % band.loop) + band.loop) % band.loop;
            band.pos = p;
            band.el.style.transform = band.loop ? 'translate3d(' + (-p).toFixed(2) + 'px,0,0)' : '';
        }
        // Focus clavier : amène la capsule (toujours une originale) dans l'écran.
        function bring(cell) {
            var band = bandOf(cell);
            if (!band || !band.loop) return;
            var i = Array.prototype.indexOf.call(band.el.children, cell);
            band.nudge = 0;
            place(band, Math.max(0, i * band.step - (width - cell.offsetWidth) / 2));
        }
        function bandOf(cell) {
            return bands.filter(function (b) { return b.el === cell.parentNode; })[0];
        }

        // ── Carte dépliée ──
        function show(cell) {
            clearTimeout(closeTimer);
            if (open === cell || !cell.isConnected) return;
            hide();
            var band = bandOf(cell);
            var card = cell.rzItem.rzCard || (cell.rzItem.rzCard = cell.rzItem.querySelector('.rz-card'));
            clearTimeout(card.rzBack);
            card.classList.remove('is-open', 'is-live');
            cell.appendChild(card);
            open = cell;
            if (band) { band.vel = 0; band.nudge = 0; }

            // La carte part de la capsule, reste dans l'écran et recouvre toujours la capsule.
            var box = cell.getBoundingClientRect();
            var w = card.offsetWidth, h = card.offsetHeight, edge = 16, header = 76;
            var left = Math.max(edge, Math.min(window.innerWidth - edge - w, box.left + (box.width - w) / 2));
            var up = bands.length > 1 && band === bands[1];
            var top = up ? box.height - h : 0;
            top = Math.min(top, window.innerHeight - 12 - h - box.top);
            top = Math.max(top, header - box.top);
            top = Math.max(Math.min(box.height - h, 0), Math.min(0, top));
            var dx = left - box.left;
            var s = card.style;
            s.left = dx.toFixed(1) + 'px';
            s.top = top.toFixed(1) + 'px';
            s.setProperty('--rz-ct', Math.max(0, -top).toFixed(1) + 'px');
            s.setProperty('--rz-cb', Math.max(0, h + top - box.height).toFixed(1) + 'px');
            s.setProperty('--rz-cl', Math.max(0, -dx).toFixed(1) + 'px');
            s.setProperty('--rz-cr', Math.max(0, w + dx - box.width).toFixed(1) + 'px');
            void card.offsetWidth;   // fixe le point de départ avant la transition
            card.classList.add('is-open', 'is-live');
            cell.classList.add('is-open');
            if (band) band.el.classList.add('is-front');
            cell.firstElementChild.setAttribute('aria-expanded', 'true');
        }
        function hide(now_) {
            clearTimeout(openTimer);
            clearTimeout(closeTimer);
            if (!open) return;
            var cell = open, card = cell.rzItem.rzCard;
            open = null;
            cell.classList.remove('is-open');
            if (cell.parentNode) cell.parentNode.classList.remove('is-front');
            cell.firstElementChild.setAttribute('aria-expanded', 'false');
            card.classList.remove('is-open', 'is-live');
            function back() { cell.rzItem.appendChild(card); }
            if (now_ === true) back();
            else card.rzBack = setTimeout(back, 260);
        }
        document.addEventListener('pointerdown', function (e) { if (open && !open.contains(e.target)) hide(); });
        document.addEventListener('keydown', function (e) {
            if (e.key !== 'Escape' || !open) return;
            var cell = open;
            if (cell.contains(document.activeElement)) {
                muteFocus = true;
                cell.firstElementChild.focus({ preventScroll: true });
                muteFocus = false;
            }
            hide();
        });

        // ── Mouvement ──
        function tick(t) {
            raf = 0;
            if (!onScreen) return;
            raf = requestAnimationFrame(tick);
            var dt = Math.min(64, t - (last || t)) / 1000;
            last = t;
            var go = !reduced() && !userPaused && !open && !drag && now() >= idleUntil;
            bands.forEach(function (band) {
                if (!band.loop || (drag && drag.band === band)) return;
                var target = go && !band.hover ? band.dir * SPEED : 0;
                band.vel += (target - band.vel) * (1 - Math.exp(-dt * 5));   // ralentit et repart en douceur
                if (Math.abs(band.vel) < 0.5 && !target) band.vel = 0;
                var move = band.vel * dt;
                if (band.nudge) {
                    var n = Math.abs(band.nudge) < 0.5 ? band.nudge : band.nudge * (1 - Math.exp(-dt * 9));
                    move += n; band.nudge -= n;
                }
                if (move) place(band, band.pos + move);
            });
        }
        function start() { if (!raf && onScreen) { last = 0; raf = requestAnimationFrame(tick); } }

        // Glisser à la souris ou au doigt. Un glisser n'ouvre pas de carte.
        window.addEventListener('pointermove', function (e) {
            if (!drag) return;
            var dx = e.clientX - drag.x;
            if (!drag.moved) {
                if (Math.abs(dx) < 6) return;
                drag.moved = true;
                hide();
                stage.classList.add('is-dragging');
            }
            var t = now();
            if (t > drag.lastT) drag.v = (drag.lastX - e.clientX) / (t - drag.lastT) * 1000;
            drag.lastX = e.clientX; drag.lastT = t;
            place(drag.band, drag.from - dx);
        });
        function endDrag() {
            if (!drag) return;
            if (drag.moved) {
                var block = function (ev) { ev.preventDefault(); ev.stopPropagation(); };
                stage.addEventListener('click', block, true);
                setTimeout(function () { stage.removeEventListener('click', block, true); }, 0);
                if (!reduced() && now() - drag.lastT < 80) drag.band.vel = Math.max(-1400, Math.min(1400, drag.v));
                idle(1500);
            }
            stage.classList.remove('is-dragging');
            drag = null;
        }
        window.addEventListener('pointerup', endDrag);
        window.addEventListener('pointercancel', endDrag);

        // Flèches : chaque bande avance (ou recule) d'une capsule dans son propre sens. Bouton pause / lecture.
        if (nav) {
            each(nav.querySelectorAll('button'), function (btn) { btn.setAttribute('aria-controls', 'rz-bands'); });
            each(nav.querySelectorAll('[data-rz-step]'), function (btn) {
                btn.addEventListener('click', function () {
                    var dir = Number(btn.getAttribute('data-rz-step')) || 1;
                    hide();
                    idle(3500);
                    bands.forEach(function (band) {
                        if (!band.loop) return;
                        if (reduced()) place(band, band.pos + dir * band.dir * band.step);
                        else band.nudge += dir * band.dir * band.step;
                    });
                    start();
                });
            });
        }
        if (playBtn) playBtn.addEventListener('click', function () {
            userPaused = !userPaused;
            playBtn.setAttribute('aria-pressed', userPaused ? 'true' : 'false');
            playBtn.setAttribute('aria-label', userPaused ? 'Relancer le défilement' : 'Mettre le défilement en pause');
            if (!userPaused) idleUntil = 0;
        });
        if (reduced() && playBtn) playBtn.hidden = true;   // rien ne défile seul : pas de bouton pause

        build();
        if ('IntersectionObserver' in window) {
            if (!reduced()) stage.classList.add('is-waiting');
            new IntersectionObserver(function (entries) {
                onScreen = entries[entries.length - 1].isIntersecting;
                if (onScreen) { stage.classList.remove('is-waiting'); start(); }
                else hide();
            }, { threshold: 0 }).observe(stage);
        } else { onScreen = true; start(); }
        var onResize = function () {
            if (stage.clientWidth === width) return;   // hauteur seule (filtres) : rien à recalculer
            hide(true);
            measure();
        };
        if ('ResizeObserver' in window) new ResizeObserver(onResize).observe(stage);
        else window.addEventListener('resize', onResize);
        document.addEventListener('visibilitychange', function () { last = 0; });

        return {
            stage: stage,
            render: function (next) { list = next; build(); }
        };
    })();
    var stage = strip.stage;

    // 2. Filtres : « Montrez-moi des projets comme le mien ».
    var filters = root.querySelector('.rz-filters');
    var pills = filters ? Array.prototype.slice.call(filters.querySelectorAll('.rz-pill')) : [];
    var status = document.getElementById('rz-status');
    var current = 'tous';
    var switchTimer = 0, sizeTimer = 0;

    function matches(item, filter) { return filter === 'tous' || item.getAttribute('data-cat') === filter; }
    function countFor(filter) { return items.filter(function (it) { return matches(it, filter); }).length; }
    function projects(n) { return n + (n > 1 ? ' projets' : ' projet'); }
    function pillFor(filter) {
        for (var i = 0; i < pills.length; i++) if (pills[i].getAttribute('data-filter') === filter) return pills[i];
        return null;
    }

    // Compteurs calculés depuis la grille : ils restent justes si un projet est ajouté ou retiré.
    pills.forEach(function (pill) {
        var filter = pill.getAttribute('data-filter');
        var n = countFor(filter);
        var count = pill.querySelector('.rz-count');
        var spoken = pill.querySelector('.rz-count-sr');
        if (count) count.textContent = n;
        if (spoken) spoken.textContent = ', ' + projects(n);
        if (filter !== 'tous' && !n) pill.hidden = true;
    });

    function show(filter) {
        strip.render(items.filter(function (it) { return matches(it, filter); }));
        return countFor(filter);
    }

    function announce(filter, n) {
        if (!status) return;
        var pill = pillFor(filter);
        var label = pill ? pill.getAttribute('data-label') || '' : '';
        status.textContent = filter === 'tous'
            ? projects(n) + ', ' + label + '.'
            : projects(n) + ' ' + label + '.';
    }

    // Titre propre à un filtre (data-title, lignes séparées par « | ») ; sinon le titre d'origine.
    var title = document.getElementById('rz-title');
    var titleDefault = title ? title.innerHTML : '';
    var titleTimer = 0;
    function titleFor(filter) {
        var pill = pillFor(filter);
        var t = pill ? pill.getAttribute('data-title') : '';
        if (!t) return titleDefault;
        var tmp = document.createElement('div');
        t.split('|').forEach(function (line, i) {
            if (i) tmp.appendChild(document.createElement('br'));
            tmp.appendChild(document.createTextNode(line.trim()));
        });
        return tmp.innerHTML;
    }
    function setTitle(filter) {
        if (!title) return;
        var html = titleFor(filter);
        clearTimeout(titleTimer);
        if (title.innerHTML === html) { title.classList.remove('is-swapping'); return; }
        if (reduced()) { title.innerHTML = html; return; }
        title.classList.add('is-swapping');
        titleTimer = setTimeout(function () {
            title.innerHTML = html;
            title.classList.remove('is-swapping');
        }, 200);
    }

    function endResize() {
        clearTimeout(sizeTimer);
        stage.style.height = '';
        stage.classList.remove('is-resizing');
    }

    function select(filter) {
        if (filter === current) return;
        current = filter;
        pills.forEach(function (p) {
            p.setAttribute('aria-pressed', p.getAttribute('data-filter') === filter ? 'true' : 'false');
        });
        track('filter_change', { filter: filter });
        setTitle(filter);
        clearTimeout(switchTimer);

        if (reduced()) {
            endResize();
            stage.classList.remove('is-switching');
            announce(filter, show(filter));
            return;
        }
        // Fondu de sortie, puis nouvelles bandes et hauteur animée (la page ne saute pas).
        stage.classList.add('is-switching');
        switchTimer = setTimeout(function () {
            var from = stage.getBoundingClientRect().height;
            endResize();
            var n = show(filter);
            var to = stage.getBoundingClientRect().height;
            stage.classList.remove('is-switching');
            announce(filter, n);
            if (Math.abs(to - from) < 2) return;
            stage.classList.add('is-resizing');
            stage.style.height = from + 'px';
            void stage.offsetWidth;
            stage.style.height = to + 'px';
            sizeTimer = setTimeout(endResize, 420);
        }, 200);
    }

    if (filters && pills.length) {
        filters.hidden = false;   // sans JavaScript, les filtres restent cachés et les 8 projets visibles
        pills.forEach(function (pill) {
            pill.addEventListener('click', function () { select(pill.getAttribute('data-filter')); });
        });
    }

    // 3. Témoignages : rien n'apparaît tant que TESTIMONIALS est vide.
    var quotes = root.querySelector('.rz-quotes');
    var quoteList = quotes && quotes.querySelector('.rz-quotes-list');
    var valid = TESTIMONIALS.filter(function (t) {
        return t && String(t.citation || '').trim() && String(t.nom || '').trim();
    });
    if (quotes && quoteList && valid.length) {
        quoteList.innerHTML = valid.map(function (t) {
            var logo = '';
            if (t.logo && t.logoClair) {
                logo = '<span class="rz-quote-logo"><img class="rz-on-dark" src="' + esc(t.logo) + '" alt="" loading="lazy" decoding="async">' +
                    '<img class="rz-on-light" src="' + esc(t.logoClair) + '" alt="" loading="lazy" decoding="async"></span>';
            } else if (t.logo || t.logoClair) {
                logo = '<span class="rz-quote-logo"><img src="' + esc(t.logo || t.logoClair) + '" alt="" loading="lazy" decoding="async"></span>';
            }
            var role = [t.role, t.entreprise].filter(function (v) { return v && String(v).trim(); }).map(esc).join(', ');
            return '<li><figure class="rz-quote">' +
                '<blockquote><p>' + esc(String(t.citation).trim()) + '</p></blockquote>' +
                '<figcaption>' + logo +
                '<span class="rz-quote-who"><span class="rz-quote-name">' + esc(String(t.nom).trim()) + '</span>' +
                (role ? '<span class="rz-quote-role">' + role + '</span>' : '') +
                '</span></figcaption></figure></li>';
        }).join('');
        quotes.hidden = false;
    }

    // 4. Suivi : sites clients ouverts, appel « Lancer mon projet ».
    each(root.querySelectorAll('.rz-link'), function (link) {
        link.addEventListener('click', function () {
            var item = link.closest('[data-slug]');
            track('cta_click', { id: 'realisations_site_' + (item ? item.getAttribute('data-slug') : '') });
        });
    });
    //    Le secteur filtré passe au configurateur (#projet) : il coche l'activité et ouvre la question 2.
    //    Ce gestionnaire, posé sur le bouton, s'exécute avant celui du configurateur (posé sur document).
    //    Jamais quand le visiteur a déjà répondu là-bas : son parcours en cours n'est pas effacé.
    var ACTIVITE = { hotellerie: 'hotel', tourisme: 'tourisme', commerce: 'commerce' };
    var cta = root.querySelector('[data-rz-cta]');
    if (cta) cta.addEventListener('click', function () {
        var quiz = document.getElementById('cf-app');
        var answered = !quiz || quiz.classList.contains('is-done') || !!quiz.querySelector('.cf-card[aria-checked="true"]');
        var activite = Object.prototype.hasOwnProperty.call(ACTIVITE, current) ? ACTIVITE[current] : '';
        if (activite && !answered) cta.setAttribute('data-cf-activite', activite);
        else cta.removeAttribute('data-cf-activite');
        track('cta_click', { id: 'realisations_lancer_projet' });
    });
})();

/* ── calculateur ── */
// Calculateur « Combien de temps l'IA peut vous rendre ? » : curseurs, puces de tâches,
// compteurs qui roulent, lien WhatsApp pré-rempli avec les chiffres, suivi calc_change (1 s).
(function () {
    'use strict';
    var root = document.getElementById('calculateur');
    if (!root) return;

    var YAN = window.YAN || {};
    var hoursEl = root.querySelector('#calc-hours');
    var shareEl = root.querySelector('#calc-share');
    var costEl = root.querySelector('#calc-cost');
    var card = root.querySelector('#calc-result');
    if (!hoursEl || !shareEl || !costEl || !card) return;

    var chips = Array.prototype.slice.call(root.querySelectorAll('.calc-chip input'));
    var curEls = Array.prototype.slice.call(root.querySelectorAll('input[name="calc-cur"]'));
    var waEl = root.querySelector('#calc-wa');
    var summaryEl = root.querySelector('#calc-summary');
    var barEl = root.querySelector('.calc-bar-fill');

    var NBSP = ' ';
    var CUR = {
        EUR: { sym: '€', sr: 'en euros par heure', def: 20, step: 5, min: 1, max: 1000 },
        USD: { sym: '$', sr: 'en dollars par heure', def: 20, step: 5, min: 1, max: 1000 },
        MGA: { sym: 'Ar', sr: 'en ariary par heure', def: 25000, step: 5000, min: 1000, max: 1000000 }
    };
    var costs = { EUR: CUR.EUR.def, USD: CUR.USD.def, MGA: CUR.MGA.def };
    var cur = 'EUR';

    var nf0 = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
    var nf1 = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 });
    var nf2 = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });
    var motion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    function reduced() { return Boolean(motion && motion.matches); }

    function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }
    // Moins de 10 : une décimale (0,9 h), sinon un entier (17 h). « ref » fige le format pendant l'animation.
    function num(v, ref) { return (ref === undefined ? v : ref) < 10 ? nf1.format(v) : nf0.format(v); }
    function money(v) { return nf0.format(v) + NBSP + CUR[cur].sym; }
    function plural(v, one, many) { return v < 2 ? one : many; }
    function round1(v) { return Math.round(v * 10) / 10; }
    function parseNum(text) {
        var v = parseFloat(String(text).replace(/[\s  ]/g, '').replace(',', '.'));
        return isFinite(v) ? v : NaN;
    }
    function q(sel) { return root.querySelector('[data-calc="' + sel + '"]'); }
    function setText(sel, text) { var el = q(sel); if (el && el.textContent !== text) el.textContent = text; }

    // ── Compteurs qui roulent ────────────────────────────────────────────
    function Counter(el, format) {
        this.el = el;
        this.format = format;
        this.value = 0;
        this.raf = 0;
    }
    Counter.prototype.to = function (target, instant) {
        var self = this;
        if (self.raf) cancelAnimationFrame(self.raf);
        self.raf = 0;
        if (instant || reduced() || Math.abs(target - self.value) < 1e-6) {
            self.value = target;
            self.el.textContent = self.format(target, target);
            return;
        }
        var from = self.value, start = 0, dur = 700;
        function step(now) {
            if (!start) start = now;
            var t = Math.min(1, (now - start) / dur);
            var eased = 1 - Math.pow(1 - t, 3);
            self.value = from + (target - from) * eased;
            self.el.textContent = self.format(self.value, target);
            self.raf = t < 1 ? requestAnimationFrame(step) : 0;
        }
        self.raf = requestAnimationFrame(step);
    };

    var counters = {};
    [
        ['month', function (v, t) { return num(v, t); }],
        ['vmonth', function (v) { return money(v); }],
        ['vyear', function (v) { return money(v); }],
        ['days', function (v, t) { return num(v, t); }]
    ].forEach(function (def) {
        var el = q(def[0]);
        if (el) counters[def[0]] = new Counter(el, def[1]);
    });

    // ── Calcul : h/sem × part × 52 / 12 ─────────────────────────────────
    function compute() {
        var h = +hoursEl.value;
        var pct = +shareEl.value;
        var cost = costs[cur];
        var weekly = h * pct / 100;
        var year = weekly * 52;
        var month = year / 12;
        return { h: h, pct: pct, cost: cost, weekly: weekly, month: month, vMonth: month * cost, vYear: year * cost, days: year / 7 };
    }

    function checkedTasks() {
        return chips.filter(function (c) { return c.checked; }).map(function (c) { return c.value; });
    }

    function waMessage(r) {
        var tasks = checkedTasks();
        return "Bonjour YAN AGENCY, j'ai fait le calcul sur votre site\u00a0: environ " + num(r.h) + ' h par semaine de tâches répétitives' +
            (tasks.length ? ' (' + tasks.join(', ') + ')' : '') + ', dont ' + r.pct + ' % automatisables. Cela représente environ ' +
            num(r.month) + ' h par mois, soit environ ' + money(r.vMonth) + " par mois. J'aimerais automatiser ces tâches\u00a0: par où commencer\u00a0?";
    }

    function waHref(text) {
        if (typeof YAN.waLink === 'function') return YAN.waLink(text);
        return 'https://wa.me/261321926659?text=' + encodeURIComponent(text);
    }

    function summary(r) {
        return 'Estimation\u00a0: environ ' + num(r.month) + ' ' + plural(round1(r.month), 'heure', 'heures') + ' par mois rendues à votre métier, soit environ ' +
            money(r.vMonth) + ' par mois, ' + money(r.vYear) + ' par an et ' + num(r.days) + ' ' + plural(round1(r.days), 'jour', 'jours') + ' de travail par an.';
    }

    function paintRange(el) {
        var min = +el.min, max = +el.max;
        el.style.setProperty('--calc-p', ((+el.value - min) / (max - min)).toFixed(4));
    }

    // mode : 'init' (sans animation, annonce immédiate), 'user' (animé, annonce différée),
    // 'reveal' (animé à l'entrée à l'écran, sans nouvelle annonce).
    var summaryTimer = 0;
    function render(mode) {
        var r = compute();
        var instant = mode === 'init';

        // Curseurs : remplissage et texte lu par les lecteurs d'écran
        paintRange(hoursEl);
        paintRange(shareEl);
        hoursEl.setAttribute('aria-valuetext', num(r.h) + ' ' + plural(r.h, 'heure', 'heures') + ' par semaine');
        shareEl.setAttribute('aria-valuetext', r.pct + ' % automatisable');
        setText('hours-val', num(r.h));
        setText('share-val', String(r.pct));

        // Carte de résultat
        var targets = { month: r.month, vmonth: r.vMonth, vyear: r.vYear, days: r.days };
        Object.keys(counters).forEach(function (key) { counters[key].to(targets[key], instant); });
        setText('days-unit', plural(round1(r.days), 'jour', 'jours'));
        setText('weekly', num(r.weekly));
        setText('hours', num(r.h));
        setText('mini', num(r.month));
        setText('unit', CUR[cur].sym + '/h');
        setText('unit-sr', CUR[cur].sr);
        setText('formula', num(r.h) + NBSP + 'h × ' + r.pct + NBSP + '% × 52 semaines ÷ 12 mois ≈ ' + num(r.month) + NBSP + 'h');
        if (barEl) barEl.style.width = r.pct + '%';

        if (waEl) waEl.href = waHref(waMessage(r));

        // Annonce polie, une fois les réglages posés
        if (summaryEl && mode !== 'reveal') {
            clearTimeout(summaryTimer);
            if (instant) summaryEl.textContent = summary(r);
            else summaryTimer = setTimeout(function () { summaryEl.textContent = summary(compute()); }, 800);
        }
        return r;
    }

    // ── Suivi d'analyse : calc_change, 1 s après le dernier réglage ──────
    var trackTimer = 0;
    function scheduleTrack() {
        clearTimeout(trackTimer);
        trackTimer = setTimeout(function () {
            if (typeof YAN.track !== 'function') return;
            var r = compute();
            YAN.track('calc_change', {
                hours: r.h, share: r.pct, cost: r.cost, currency: cur,
                tasks: checkedTasks().join(','), month_hours: round1(r.month)
            });
        }, 1000);
    }

    // Halo bref sur la carte quand un réglage est validé
    function pulse() {
        if (reduced()) return;
        card.classList.remove('calc-pulse');
        void card.offsetWidth;   // relance l'animation
        card.classList.add('calc-pulse');
    }
    card.addEventListener('animationend', function (e) {
        if (e.target === card) card.classList.remove('calc-pulse');
    });

    function userChange(withPulse) {
        render('user');
        scheduleTrack();
        if (withPulse) pulse();
    }

    // ── Heures et puces de tâches ───────────────────────────────────────
    // Les puces ajoutent ou retirent leurs heures ; un réglage manuel du curseur est conservé
    // comme un écart, pour que cocher puis décocher revienne exactement au point de départ.
    function chipSum() {
        return chips.reduce(function (sum, c) { return sum + (c.checked ? +c.getAttribute('data-h') || 0 : 0); }, 0);
    }
    var offset = +hoursEl.value - chipSum();

    chips.forEach(function (chip) {
        chip.addEventListener('change', function () {
            hoursEl.value = String(clamp(chipSum() + offset, +hoursEl.min, +hoursEl.max));
            userChange(true);
        });
    });
    hoursEl.addEventListener('input', function () { offset = +hoursEl.value - chipSum(); userChange(false); });
    hoursEl.addEventListener('change', pulse);
    shareEl.addEventListener('input', function () { userChange(false); });
    shareEl.addEventListener('change', pulse);

    // ── Coût horaire et devise ──────────────────────────────────────────
    function showCost() { costEl.value = nf2.format(costs[cur]); }

    costEl.addEventListener('input', function () {
        var v = parseNum(costEl.value);
        if (!(v > 0)) return;              // saisie en cours ou vide : on garde la dernière valeur valide
        costs[cur] = Math.min(v, CUR[cur].max);
        userChange(false);
    });
    costEl.addEventListener('change', function () {
        var v = parseNum(costEl.value);
        if (v > 0) costs[cur] = clamp(v, CUR[cur].min, CUR[cur].max);
        showCost();
        userChange(true);
    });
    costEl.addEventListener('focus', function () {
        try { costEl.select(); } catch (e) { /* sélection impossible : sans effet */ }
    });

    function stepCost(dir) {
        var c = CUR[cur], v = costs[cur];
        var next = dir > 0 ? Math.floor(v / c.step) * c.step + c.step : Math.ceil(v / c.step) * c.step - c.step;
        costs[cur] = clamp(next, c.min, c.max);
        showCost();
        userChange(true);
    }
    Array.prototype.forEach.call(root.querySelectorAll('.calc-step-btn'), function (btn) {
        btn.addEventListener('click', function () { stepCost(+btn.getAttribute('data-dir')); });
    });
    costEl.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault();
            stepCost(e.key === 'ArrowUp' ? 1 : -1);
        } else if (e.key === 'Enter') {
            e.preventDefault();
            costEl.blur();
        }
    });

    function setCurrency(code, fromUser) {
        if (!CUR[code]) return;
        cur = code;
        curEls.forEach(function (radio) { radio.checked = radio.value === code; });
        showCost();
        if (fromUser) userChange(true);
        else render('init');
    }
    curEls.forEach(function (radio) {
        radio.addEventListener('change', function () { if (radio.checked) setCurrency(radio.value, true); });
    });

    // ── Actions ─────────────────────────────────────────────────────────
    root.addEventListener('click', function (e) {
        var t = e.target.closest && e.target.closest('.calc-wa, .calc-jarvis, .calc-more, .calc-mini');
        if (!t) return;
        if (t.classList.contains('calc-mini')) {
            // Le défilement est assuré par [data-go] ; on amène aussi le focus sur la carte.
            setTimeout(function () { try { card.focus({ preventScroll: true }); } catch (err) { card.focus(); } }, 450);
            return;
        }
        if (typeof YAN.track !== 'function') return;
        var id = t.classList.contains('calc-wa') ? 'calc_whatsapp' : t.classList.contains('calc-jarvis') ? 'calc_jarvis' : 'calc_automatisation';
        YAN.track('cta_click', { id: id });
    });

    // Curseur personnalisé du moteur : sur les curseurs et les puces, le réticule « cliquable »
    // plutôt que le curseur texte (écouteur sur window : il passe après celui du moteur).
    window.addEventListener('mouseover', function (e) {
        var t = e.target;
        if (!(t instanceof Element) || !root.contains(t) || !t.closest('.calc-range, .calc-chip, .calc-seg label')) return;
        document.body.classList.remove('cursor-text');
        document.body.classList.add('cursor-hover');
    });

    // ── Repli sur téléphone (moins de 768 px) ───────────────────────────
    // Par défaut : en-tête, résultat compact et « Faire mon estimation » ; les réglages se déplient
    // à la demande. Les classes n'ont d'effet que sous 768 px (voir style.css).
    var panel = root.querySelector('#calc-panel');
    var toggle = root.querySelector('.calc-toggle');
    var narrow = window.matchMedia ? window.matchMedia('(max-width: 767.98px)') : null;

    function setFolded(folded, move) {
        root.classList.toggle('calc-folded', folded);
        toggle.setAttribute('aria-expanded', folded ? 'false' : 'true');
        toggle.textContent = folded ? 'Faire mon estimation' : 'Replier les réglages';
        if (!move || !(narrow && narrow.matches)) return;
        if (folded) {
            // Les réglages disparaissent au-dessus : on ramène le résultat compact sous l'en-tête, d'un coup,
            // une fois la nouvelle mise en page posée (après l'ajustement d'ancrage de défilement du navigateur).
            requestAnimationFrame(function () {
                requestAnimationFrame(function () {
                    var rect = card.getBoundingClientRect();
                    if (rect.top >= 0 && rect.bottom <= window.innerHeight) return;
                    var header = document.querySelector('.main-header');
                    var offset = header ? header.getBoundingClientRect().height + 12 : 70;
                    window.scrollTo(0, Math.max(0, rect.top + window.pageYOffset - offset));
                });
            });
            return;
        }
        // Les réglages apparaissent au-dessus du résultat : on y amène la vue et le focus.
        if (typeof YAN.scrollTo === 'function') YAN.scrollTo(panel);
        var first = chips[0];
        if (first) { try { first.focus({ preventScroll: true }); } catch (err) { /* focus impossible : sans effet */ } }
    }

    if (panel && toggle) {
        root.classList.add('calc-foldable');
        setFolded(true, false);
        toggle.addEventListener('click', function () {
            var open = toggle.getAttribute('aria-expanded') !== 'true';
            setFolded(!open, true);
            if (open && typeof YAN.track === 'function') YAN.track('cta_click', { id: 'calc_open' });
        });
        // Un lien vers le calculateur (« Estimer le temps gagné » des offres) ouvre directement les réglages.
        document.addEventListener('click', function (e) {
            if (e.target.closest && e.target.closest('a[href="#calculateur"]')) setFolded(false, false);
        });
        if (location.hash === '#calculateur') setFolded(false, false);
    }

    // ── Démarrage ───────────────────────────────────────────────────────
    // Devise locale pour les visiteurs à Madagascar (fuseau horaire du navigateur, rien n'est envoyé).
    var tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
    cur = tz === 'Indian/Antananarivo' ? 'MGA' : 'EUR';
    curEls.forEach(function (radio) { radio.checked = radio.value === cur; });
    showCost();
    render('init');

    // Les compteurs de la carte partent de zéro et roulent quand le grand chiffre entre à l'écran.
    // On observe ce chiffre (petit) plutôt que la carte (plus haute que l'écran sur mobile).
    var heroEl = root.querySelector('.calc-hero') || card;
    if ('IntersectionObserver' in window && !reduced()) {
        Object.keys(counters).forEach(function (key) { counters[key].to(0, true); });
        var io = new IntersectionObserver(function (entries) {
            if (!entries.some(function (en) { return en.isIntersecting; })) return;
            io.disconnect();
            render('reveal');
        }, { threshold: 0.6 });
        io.observe(heroEl);
    }
})();

/* ── methode ── */
/* Méthode : frise « étape par étape ». La ligne se remplit au défilement, l'étape atteinte s'illumine,
   le compteur Étape 1 sur 5 suit la lecture. Mouvement réduit : tout reste visible et figé. */
(function () {
    'use strict';
    var root = document.getElementById('methode');
    if (!root) return;
    var track = root.querySelector('.mt-track');
    var rail = root.querySelector('.mt-rail');
    var fill = root.querySelector('.mt-rail-fill');
    var head = root.querySelector('.mt-rail-head');
    var items = root.querySelectorAll('.mt-step');
    if (!track || !rail || !fill || !items.length) return;

    var TOTAL = 5;
    var READ = 0.55;                 // ligne de lecture : 55 % de la hauteur de la fenêtre
    var numEl = root.querySelector('[data-mt-num]');
    var nameEl = root.querySelector('[data-mt-name]');
    var liveEl = root.querySelector('[data-mt-live]');
    var ticks = root.querySelectorAll('.mt-days i');
    var initial = {
        num: numEl ? numEl.textContent : '1',
        name: nameEl ? nameEl.textContent : '',
        live: liveEl ? liveEl.textContent : ''
    };

    var steps = Array.prototype.map.call(items, function (li) {
        var start = parseInt(li.getAttribute('data-start'), 10) || TOTAL;
        return {
            li: li,
            dot: li.querySelector('.mt-dot') || li,
            start: start,
            end: parseInt(li.getAttribute('data-end'), 10) || start,
            after: li.hasAttribute('data-after'),
            name: li.getAttribute('data-name') || '',
            y: 0
        };
    });
    var launch = 0;                  // première étape « en ligne » (étape 5)
    steps.forEach(function (s, i) { if (!launch && s.start >= TOTAL && !s.after) launch = i; });

    var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    var on = false, raf = 0, railTop = 0, railH = 1;
    var state = {};

    function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
    function each(list, fn) { Array.prototype.forEach.call(list, fn); }

    // Positions des pastilles dans la frise (recalculées au redimensionnement uniquement).
    function measure() {
        var top = track.getBoundingClientRect().top;
        steps.forEach(function (s) {
            var r = s.dot.getBoundingClientRect();
            s.y = r.top + r.height / 2 - top;
        });
        railTop = steps[0].y;
        railH = Math.max(1, steps[steps.length - 1].y - railTop);
        rail.style.top = railTop + 'px';
        rail.style.bottom = 'auto';
        rail.style.height = railH + 'px';
        var split = launch ? (steps[launch].y - railTop) / railH : 1;
        rail.style.setProperty('--mt-split', (clamp(split, 0, 1) * 100).toFixed(2) + '%');
        state.p = -1;                // force le redessin de la ligne
    }

    function setFill(p) {
        var clip = 'inset(0 0 ' + ((1 - p) * 100).toFixed(2) + '% 0)';
        fill.style.webkitClipPath = clip;
        fill.style.clipPath = clip;
        if (head) head.style.transform = 'translate3d(0,' + (p * railH).toFixed(1) + 'px,0)';
        rail.classList.toggle('is-live', p > 0);
    }

    function setDay(day, reached, idx) {
        var bump = numEl && state.day && day !== state.day;
        state.day = day;
        if (numEl) {
            numEl.textContent = String(day);
            if (bump) {
                numEl.classList.remove('is-bump');
                void numEl.offsetWidth;          // relance l'animation à chaque nouveau jour
                numEl.classList.add('is-bump');
            }
        }
        each(ticks, function (t, k) {
            t.classList.toggle('is-on', reached && k + 1 <= day);
            t.classList.toggle('is-now', reached && k + 1 === day && !steps[idx].after);
        });
    }

    function setStep(idx) {
        state.idx = idx;
        steps.forEach(function (s, i) {
            s.li.classList.toggle('is-done', i < idx);
            s.li.classList.toggle('is-current', i === idx);
        });
        if (nameEl) nameEl.textContent = steps[Math.max(idx, 0)].name;
        var live = idx >= launch;
        root.classList.toggle('mt-launched', live);
        if (liveEl) liveEl.textContent = live ? 'En ligne' : 'En préparation';
    }

    function update() {
        raf = 0;
        if (!on) return;
        var vh = window.innerHeight || document.documentElement.clientHeight;
        var top = track.getBoundingClientRect().top;
        var y = vh * READ - top;                  // ligne de lecture, dans le repère de la frise

        var p = clamp((y - railTop) / railH, 0, 1);
        if (Math.abs(p - state.p) > 0.0004) { state.p = p; setFill(p); }

        var idx = -1;
        for (var i = 0; i < steps.length; i++) {
            if (y >= steps[i].y - 1) idx = i;
            if (!steps[i].shown && top + steps[i].y < vh * 0.94) {
                steps[i].shown = true;
                steps[i].li.classList.add('is-in');
            }
        }

        // Jour affiché : il avance aussi à l'intérieur d'une étape longue (J4 à J12).
        var day = 1;
        if (idx >= 0) {
            var s = steps[idx];
            day = s.start;
            if (!s.after && s.end > s.start && idx + 1 < steps.length) {
                var f = clamp((y - s.y) / Math.max(1, steps[idx + 1].y - s.y), 0, 0.999);
                day = s.start + Math.floor(f * (s.end - s.start + 1));
            }
        }
        if (idx !== state.idx) setStep(idx);
        if (day !== state.day || idx !== state.reachedIdx) {
            state.reachedIdx = idx;
            setDay(day, idx >= 0, Math.max(idx, 0));
        }
    }

    function schedule() { if (on && !raf) raf = window.requestAnimationFrame(update); }
    // La géométrie de la ligne (de la première à la dernière pastille) sert aussi en mode statique.
    function remeasure() { measure(); schedule(); }

    // Mode statique (sans animation) : on rend la frise telle que le HTML la décrit,
    // ligne entièrement remplie, arrêtée sur la dernière pastille.
    function stop() {
        on = false;
        if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
        root.classList.remove('mt-js', 'mt-reveal', 'mt-launched');
        rail.classList.remove('is-live');
        fill.removeAttribute('style');
        if (head) head.removeAttribute('style');
        steps.forEach(function (s) { s.shown = false; s.li.classList.remove('is-done', 'is-current', 'is-in'); });
        each(ticks, function (t) { t.classList.remove('is-on', 'is-now'); });
        if (numEl) { numEl.textContent = initial.num; numEl.classList.remove('is-bump'); }
        if (nameEl) nameEl.textContent = initial.name;
        if (liveEl) liveEl.textContent = initial.live;
        state = {};
        measure();
    }

    function start() {
        on = true;
        state = { idx: -2, day: 0, p: -1, reachedIdx: -2 };
        root.classList.add('mt-js');
        measure();
        update();                                 // état initial avant de masquer quoi que ce soit
        root.classList.add('mt-reveal');
    }

    function sync() { if (reduce && reduce.matches) stop(); else if (!on) start(); }

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', remeasure);
    window.addEventListener('load', remeasure);
    if (window.ResizeObserver) new window.ResizeObserver(remeasure).observe(track);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure);
    if (reduce) {
        if (reduce.addEventListener) reduce.addEventListener('change', sync);
        else if (reduce.addListener) reduce.addListener(sync);
    }
    sync();

    var cta = root.querySelector('.mt-cta');
    if (cta) cta.addEventListener('click', function () {
        var Y = window.YAN;
        if (Y && typeof Y.track === 'function') Y.track('cta_click', { id: 'methode-projet' });
    });
})();

/* ── apropos ── */
// À propos : apparition au défilement, portrait en relief au survol, vidéo lancée au clic (avec le son).
(function () {
    'use strict';
    var root = document.getElementById('apropos');
    if (!root) return;

    var YAN = window.YAN || {};
    function track(name, data) {
        if (typeof YAN.track === 'function') YAN.track(name, data);
    }
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 1. Apparition en cascade. Sans IntersectionObserver ou avec mouvement réduit, tout reste visible.
    var reveals = root.querySelectorAll('.ap-reveal');
    if (!reduce && 'IntersectionObserver' in window) {
        root.classList.add('ap-js');
        Array.prototype.forEach.call(root.querySelectorAll('.ap-values .ap-reveal'), function (el, i) {
            el.style.setProperty('--ap-d', (i * 90) + 'ms');
        });
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-in');
                io.unobserve(entry.target);
            });
        }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
        Array.prototype.forEach.call(reveals, function (el) { io.observe(el); });
    }

    // 2. Portrait : léger relief qui suit la souris (souris uniquement, jamais en mouvement réduit).
    var frame = root.querySelector('[data-ap-tilt]');
    var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (frame && finePointer && !reduce) {
        var raf = 0;
        var last = null;
        var apply = function () {
            raf = 0;
            if (!last) return;
            var r = frame.getBoundingClientRect();
            var x = Math.min(Math.max((last.clientX - r.left) / r.width, 0), 1);
            var y = Math.min(Math.max((last.clientY - r.top) / r.height, 0), 1);
            frame.style.setProperty('--ap-ry', ((x - 0.5) * 10).toFixed(2) + 'deg');
            frame.style.setProperty('--ap-rx', ((0.5 - y) * 8).toFixed(2) + 'deg');
            frame.style.setProperty('--ap-mx', (x * 100).toFixed(1) + '%');
            frame.style.setProperty('--ap-my', (y * 100).toFixed(1) + '%');
        };
        frame.addEventListener('pointerenter', function () { frame.classList.add('is-tilting'); });
        frame.addEventListener('pointermove', function (e) {
            last = e;
            if (!raf) raf = window.requestAnimationFrame(apply);
        });
        frame.addEventListener('pointerleave', function () {
            last = null;
            frame.classList.remove('is-tilting');
            frame.style.setProperty('--ap-rx', '0deg');
            frame.style.setProperty('--ap-ry', '0deg');
        });
    }

    // 3. Vidéo : pas de lecture automatique, gros bouton, lecture avec le son au clic.
    var video = document.getElementById('apVideo');
    var play = document.getElementById('apPlay');
    if (video && play) {
        var counted = false;
        var setLabel = function (text) {
            var label = play.querySelector('.ap-play-text');
            if (label) label.textContent = text;
            // Le nom accessible commence par le texte visible (« Lancer la vidéo » ou « Revoir la vidéo »).
            play.setAttribute('aria-label', text + ' YAN AGENCY en images, 16 secondes, avec le son');
        };
        var showOverlay = function () {
            video.removeAttribute('controls');
            play.hidden = false;
        };
        var start = function () {
            play.hidden = true;
            video.muted = false;
            video.setAttribute('controls', '');
            var p = video.play();
            if (p && typeof p.catch === 'function') {
                p.catch(function () {
                    // Lecture refusée par le navigateur : les contrôles natifs restent disponibles.
                    video.setAttribute('controls', '');
                });
            }
            try { video.focus({ preventScroll: true }); } catch (err) { /* ancien navigateur */ }
        };

        showOverlay();
        play.addEventListener('click', start);
        video.addEventListener('play', function () {
            play.hidden = true;
            if (!counted) {
                counted = true;
                track('video_play');
            }
        });
        video.addEventListener('ended', function () {
            // La vidéo perd ses contrôles : si elle avait le focus, on le rend au bouton de lecture.
            var had = document.activeElement === video;
            try {
                if (document.fullscreenElement === video && document.exitFullscreen) {
                    var exit = document.exitFullscreen();
                    if (exit && typeof exit.catch === 'function') exit.catch(function () {});
                } else if (video.webkitDisplayingFullscreen && video.webkitExitFullscreen) {
                    video.webkitExitFullscreen();
                }
            } catch (err) { /* plein écran déjà quitté */ }
            video.load(); // revient à l'affiche
            setLabel('Revoir la vidéo');
            showOverlay();
            if (had) {
                try { play.focus({ preventScroll: true }); } catch (err) { play.focus(); }
            }
        });
        // Vidéo hors écran : on la met en pause pour ne pas parler dans le vide.
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    // Jamais en plein écran : certains navigateurs mobiles y signalent la vidéo comme « hors écran ».
                    var full = document.fullscreenElement === video || video.webkitDisplayingFullscreen;
                    if (!entry.isIntersecting && !video.paused && !full) video.pause();
                });
            }, { threshold: 0.15 }).observe(video);
        }
    }

    // 4. Appel final vers le configurateur.
    var cta = root.querySelector('.ap-cta');
    if (cta) cta.addEventListener('click', function () { track('cta_click', { id: 'apropos-projet' }); });
})();

/* ── configurateur ── */
/* Configurateur « Votre projet en 3 clics » (#projet) : trois questions, une recommandation selon la
   matrice activité x priorité, puis envoi WhatsApp pré-rempli ou brief transmis au formulaire de contact
   (événement yan:brief). Liens externes possibles : data-cf-activite="hotel" / data-cf-priorite="vendre". */
(function () {
    'use strict';
    var root = document.getElementById('projet');
    var app = document.getElementById('cf-app');
    if (!root || !app) return;

    var Y = window.YAN || {};
    var motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    function reduced() { return !!(motionQuery && motionQuery.matches); }
    function track(name, data) { if (typeof Y.track === 'function') Y.track(name, data || {}); }
    function esc(s) {
        if (typeof Y.esc === 'function') return Y.esc(s);
        return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
    }
    function waLink(text) {
        return typeof Y.waLink === 'function' ? Y.waLink(text) : 'https://wa.me/261321926659?text=' + encodeURIComponent(text);
    }
    function scrollToEl(el) {
        if (!el) return;
        if (typeof Y.scrollTo === 'function') Y.scrollTo(el);
        else el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
    }
    function byId(id) { return document.getElementById(id); }
    function toArray(list) { return Array.prototype.slice.call(list); }

    var stage = byId('cf-stage');
    var steps = [byId('cf-step-1'), byId('cf-step-2'), byId('cf-step-3')];
    var thinking = byId('cf-thinking');
    var result = byId('cf-result');
    if (!stage || !result || !thinking || steps.indexOf(null) !== -1) return;

    var back = byId('cf-back');
    var bar = byId('cf-bar');
    var segs = bar ? toArray(bar.querySelectorAll('.cf-seg')) : [];
    var countN = byId('cf-count-n');
    var live = byId('cf-live');
    var resTitle = byId('cf-res-title');
    var whyEl = byId('cf-why');
    var solsEl = byId('cf-sols');
    var alsoEl = byId('cf-also');
    var caseEl = byId('cf-case');
    var recapEl = byId('cf-recap');
    var tipEl = byId('cf-tip');
    var waBtn = byId('cf-wa');
    var writeBtn = byId('cf-write');
    var restartBtn = byId('cf-restart');

    var KEYS = ['activite', 'priorite', 'echeance'];
    var NAMES = { activite: 'Activité', priorite: 'Priorité', echeance: 'Échéance' };
    var groups = steps.map(function (s) { return toArray(s.querySelectorAll('.cf-card')); });

    // ------------------------------------------------------------------------------------------------
    // Données : fiches (titres repris de YAN.solutions quand elles existent), icônes, projets, matrice.
    // ------------------------------------------------------------------------------------------------
    var SOL_FALLBACK = {
        'site-web-madagascar': { cat: 'Site web', title: 'Site vitrine' },
        'site-hotel': { cat: 'Site web', title: 'Site hôtelier' },
        'boutique-en-ligne': { cat: 'Site web', title: 'Boutique en ligne' },
        'lemon': { cat: 'Logiciel hôtelier', title: 'Lemon' },
        'orbit': { cat: 'Caisse et gestion', title: 'Orbit' },
        'mahay-ia': { cat: 'Formation', title: 'Mahay IA' },
        'jarvis': { cat: 'Employé IA', title: 'Jarvis' },
        'automatisation': { cat: 'Sur mesure', title: 'Automatisation IA' }
    };
    function solMeta(slug) {
        var list = Y.solutions || [];
        for (var i = 0; i < list.length; i++) {
            if (list[i].slug === slug) return { cat: list[i].cat, title: list[i].title };
        }
        return SOL_FALLBACK[slug] || { cat: '', title: slug };
    }

    var ICON = {
        'site-web-madagascar': '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M3 9h18M6.5 6.8h.01M9 6.8h.01"/>',
        'site-hotel': '<path d="M3 19v-7.5A2.5 2.5 0 0 1 5.5 9h13a2.5 2.5 0 0 1 2.5 2.5V19"/><path d="M3 15h18M3 19v1.5M21 19v1.5"/><path d="M6.5 9V7.5A1.5 1.5 0 0 1 8 6h2.5A1.5 1.5 0 0 1 12 7.5V9"/>',
        'boutique-en-ligne': '<path d="M5 8h14l-1.2 12.5H6.2L5 8z"/><path d="M9 10.5V6.5a3 3 0 0 1 6 0v4"/>',
        'lemon': '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M9 15.5l2 2 4-4"/>',
        'orbit': '<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(-25 12 12)"/>',
        'mahay-ia': '<path d="M2 9.5l10-5 10 5-10 5-10-5z"/><path d="M6 11.5v4.5c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5M22 9.5v5.5"/>',
        'jarvis': '<path d="M12 3.5l1.9 5.1L19 10.5l-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9L12 3.5z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z"/>',
        'automatisation': '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6H14a3 3 0 0 1 3 3v6.5M6 8.5V15a3 3 0 0 0 3 3h6.5"/>'
    };
    function icon(slug) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICON[slug] || ICON['site-web-madagascar']) + '</svg>'; }

    // Projets réels présentés en preuve (chemins d'images écrits en entier, cf. BRIEF §3).
    var CASES = {
        'villa-telococo': { name: 'Villa Telococo', img: './assets/shots/villa-telococo.jpg', w: 900, h: 522, href: 'https://villatelococo.com', desc: "Villa, appartement et bungalow à Nosy Be\u00a0: un site qui donne envie de réserver." },
        'fleur-dylang': { name: "Hôtel Fleur d'Ylang", img: './assets/shots/fleur-dylang.jpg', w: 900, h: 518, href: 'https://www.hotelfleurdylang-nosybe.com/home', desc: "Un boutique-hôtel mis en valeur par un site à son image." },
        'nosy-mitsio': { name: 'Nosy Mitsio', img: './assets/shots/nosy-mitsio.jpg', w: 900, h: 522, href: 'https://www.nosymitsio.com', desc: "Excursions et séjours premium dans un archipel, racontés pour faire rêver." },
        'akonba-kite': { name: 'Akomba Kite', img: './assets/shots/akonba-kite.jpg', w: 900, h: 521, href: 'https://www.kitesurfnosybe.com/fr', desc: "École de kitesurf\u00a0: cours, location et réservation en ligne." },
        'maxi-market': { name: 'Maxi Market', img: './assets/shots/maxi-market.jpg', w: 900, h: 523, href: 'https://maximarket.mg/fr', desc: "Courses en ligne, commandées sur le site ou par WhatsApp." },
        'bat-store': { name: "Bat'Store", img: './assets/shots/bat-store.jpg', w: 900, h: 519, href: 'https://bat-store.com', desc: "Une quincaillerie en ligne, avec un catalogue facile à parcourir." }
    };

    // Matrice activité x priorité. sols : fiches recommandées (1 ou 2), names : libellé adapté,
    // also : alternative à envisager, ref : projet réel du même secteur (aucun pour la formation :
    // un site client n'y prouverait rien). Les phrases « pourquoi » ne reprennent pas le texte des fiches.
    var FORMER = "Votre équipe apprend à utiliser l'IA dans son travail quotidien, en français et sans jargon, avec des usages concrets.";
    var MATRIX = {
        hotel: {
            visible: { sols: ['site-hotel'], ref: 'fleur-dylang', why: "Avant de réserver, un voyageur veut voir vos chambres et s'y projeter. Un site hôtelier soigné le rassure dès le premier regard et l'amène directement jusqu'à vous." },
            vendre: { sols: ['site-hotel', 'lemon'], ref: 'villa-telococo', why: "Pour réserver en direct chez vous, le voyageur a besoin d'un site qui donne envie et de disponibilités toujours justes. Le site attire la demande, Lemon tient votre planning à jour\u00a0: les deux travaillent ensemble." },
            gerer: { sols: ['lemon'], ref: 'villa-telococo', why: "Arrivées, départs, restaurant et facturation au même endroit\u00a0: votre équipe travaille plus sereinement et vous voyez l'état de votre établissement d'un coup d'œil." },
            temps: { sols: ['automatisation'], also: 'jarvis', ref: 'fleur-dylang', why: "Questions de voyageurs, confirmations, ressaisies entre vos outils\u00a0: ces tâches reviennent chaque jour. Une automatisation sur mesure s'en charge, et votre équipe se consacre à l'accueil." },
            former: { sols: ['mahay-ia'], why: FORMER }
        },
        restaurant: {
            visible: { sols: ['site-web-madagascar'], why: "Avant de choisir une table, vos clients regardent votre carte et vos photos sur leur téléphone. Un site vitrine rapide et appétissant leur donne envie de venir chez vous." },
            vendre: { sols: ['boutique-en-ligne'], names: { 'boutique-en-ligne': 'Commande en ligne' }, also: 'orbit', why: "Vos clients commandent depuis leur téléphone, sur le site ou par WhatsApp, même pendant le coup de feu. Votre carte devient un menu clair à parcourir, et vous gardez la main sur chaque commande." },
            gerer: { sols: ['orbit'], why: "Vous encaissez vite pendant le service, vous savez ce qui se vend le mieux et vous anticipez vos achats au lieu de les subir." },
            temps: { sols: ['automatisation'], also: 'jarvis', why: "Réponses aux messages, relances, saisie des factures\u00a0: une automatisation sur mesure prend en charge les tâches répétitives pendant que vous gérez le service." },
            former: { sols: ['mahay-ia'], why: FORMER }
        },
        commerce: {
            visible: { sols: ['site-web-madagascar'], also: 'boutique-en-ligne', ref: 'bat-store', why: "Vos clients vous cherchent d'abord sur leur téléphone. Un site vitrine rapide présente votre boutique, vos produits et le moyen de vous joindre en un geste." },
            vendre: { sols: ['boutique-en-ligne'], also: 'orbit', ref: 'maxi-market', why: "Vos clients achètent quand ça les arrange, même le soir et le dimanche. Ils parcourent vos rayons depuis leur téléphone et commandent en ligne ou par WhatsApp." },
            gerer: { sols: ['orbit'], ref: 'bat-store', why: "Vous encaissez vite au comptoir, votre stock suit chaque vente et vous voyez venir les ruptures avant vos clients." },
            temps: { sols: ['automatisation'], also: 'jarvis', ref: 'maxi-market', why: "Relances, alertes de stock, documents à produire\u00a0: une automatisation sur mesure vous libère de la ressaisie et des oublis." },
            former: { sols: ['mahay-ia'], why: FORMER }
        },
        tourisme: {
            visible: { sols: ['site-web-madagascar'], ref: 'nosy-mitsio', why: "Vos visiteurs rêvent avant de réserver. Un site vitrine qui raconte vos excursions en images inspire confiance et donne envie de partir avec vous." },
            vendre: { sols: ['site-web-madagascar'], names: { 'site-web-madagascar': 'Site avec réservation en ligne' }, ref: 'akonba-kite', why: "Vos clients organisent leurs activités depuis leur téléphone. Un site pensé pour la réservation en ligne transforme leur envie en réservation, à toute heure." },
            gerer: { sols: ['orbit'], ref: 'nosy-mitsio', why: "Encaissements, clients, comptabilité\u00a0: votre gestion est centralisée et vous suivez votre activité au jour le jour, sans tableur." },
            temps: { sols: ['automatisation'], also: 'jarvis', ref: 'akonba-kite', why: "Confirmations, rappels, réponses aux questions fréquentes\u00a0: une automatisation sur mesure gère ces messages répétitifs à votre place." },
            former: { sols: ['mahay-ia'], why: FORMER }
        },
        services: {
            visible: { sols: ['site-web-madagascar'], why: "Vos prospects vérifient qui vous êtes avant de vous appeler. Un site vitrine clair présente votre expertise et les invite à vous contacter." },
            vendre: { sols: ['boutique-en-ligne'], why: "Vos prestations présentées comme un catalogue clair, une commande en ligne ou par WhatsApp\u00a0: vos clients passent à l'action même quand vous êtes occupé." },
            gerer: { sols: ['orbit'], why: "Factures, clients, trésorerie\u00a0: votre gestion reste à jour, et un assistant IA répond à vos questions sur vos chiffres." },
            temps: { sols: ['jarvis'], also: 'automatisation', why: "Vos e-mails triés, vos clients relancés, l'administratif qui avance pendant que vous travaillez. Rien ne part sans votre accord." },
            former: { sols: ['mahay-ia'], why: "Vous apprenez à utiliser l'IA dans votre métier, en français et sans prérequis technique, avec des outils concrets." }
        },
        autre: {
            visible: { sols: ['site-web-madagascar'], why: "Quelle que soit votre activité, un site vitrine soigné et rapide sur mobile est la base pour être trouvé et inspirer confiance." },
            vendre: { sols: ['boutique-en-ligne'], why: "Vous vendez à toute heure, avec une commande sur le site ou par WhatsApp, et chaque vente arrive au même endroit." },
            gerer: { sols: ['orbit'], why: "Caisse, stock, comptabilité et relation client réunis, avec un assistant IA pour répondre à vos questions de gestion." },
            temps: { sols: ['automatisation'], also: 'jarvis', why: "Vos tâches répétitives sont prises en charge par une automatisation sur mesure, adaptée à votre façon de travailler." },
            former: { sols: ['mahay-ia'], why: FORMER }
        }
    };

    // Priorité « Me faire connaître » : même recommandation pour toutes les activités.
    var CONNAITRE = { sols: ['reseaux-sociaux', 'publicite'], also: 'emailing', why: "Vos clients passent chaque jour du temps sur leur téléphone. Des pages animées avec régularité et des annonces bien ciblées vous rendent visible auprès des bonnes personnes, et les e-mails font revenir ceux qui vous connaissent déjà." };
    Object.keys(MATRIX).forEach(function (k) { MATRIX[k].connaitre = CONNAITRE; });

    var TIPS = {
        asap: "Vous êtes prêt\u00a0: votre demande est rédigée, il ne reste qu'à l'envoyer.",
        mois: "Bon timing\u00a0: un premier échange maintenant vous laisse le temps de préparer le projet sereinement.",
        veille: 'Vous comparez les options\u00a0? Posez-nous vos questions, ou parcourez d\'abord les <a href="#faq" data-go>questions fréquentes</a>.'
    };

    // ------------------------------------------------------------------------------------------------
    // État
    // ------------------------------------------------------------------------------------------------
    var state = { current: 1, answers: {}, labels: {}, started: false, editing: false, busy: false, carryFocus: false, last: null, hint: null };
    var timers = [];
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function clearLater() { timers.forEach(clearTimeout); timers = []; state.busy = false; }

    function isComplete() { return KEYS.every(function (k) { return !!state.answers[k]; }); }
    function firstMissing() {
        for (var i = 0; i < KEYS.length; i++) if (!state.answers[KEYS[i]]) return i + 1;
        return 0;
    }
    function panelOf(target) {
        if (target === 'result') return result;
        if (target === 'thinking') return thinking;
        return steps[target - 1];
    }

    // Tabulation : un seul arrêt par groupe (la carte cochée, sinon la première).
    function setTabStop(cards, index) {
        cards.forEach(function (c, k) { c.tabIndex = k === index ? 0 : -1; });
    }
    function checkedIndex(cards) {
        for (var i = 0; i < cards.length; i++) if (cards[i].getAttribute('aria-checked') === 'true') return i;
        return -1;
    }

    // Barre de progression, compteur, bouton retour.
    function paintChrome() {
        var done = state.current === 'result' || state.current === 'thinking';
        var n = done ? 3 : state.current;
        if (countN) countN.textContent = String(n);
        app.classList.toggle('is-done', done);
        segs.forEach(function (s, i) {
            var answered = !!state.answers[KEYS[i]];
            var here = !done && i === n - 1;
            s.classList.toggle('is-done', done || (answered && !here));
            s.classList.toggle('is-current', here);
        });
        if (bar) {
            var count = KEYS.filter(function (k) { return !!state.answers[k]; }).length;
            bar.setAttribute('aria-valuenow', String(done ? 3 : count));
            bar.setAttribute('aria-valuetext', done ? 'Questionnaire terminé' : 'Question ' + n + ' sur 3');
        }
        if (back) back.disabled = state.current === 1 || state.current === 'thinking';
    }

    function say(text) {
        if (!live) return;
        live.textContent = '';
        later(function () { live.textContent = text; }, 60);
    }

    function keepInView() {
        var header = document.querySelector('.main-header');
        var limit = (header ? header.getBoundingClientRect().height : 60) + 4;
        var top = app.getBoundingClientRect().top;
        if (top < limit || top > window.innerHeight * 0.75) scrollToEl(app);
    }

    function focusPanel(target) {
        var el;
        if (typeof target === 'number') {
            var cards = groups[target - 1];
            var idx = checkedIndex(cards);
            el = cards[idx < 0 ? 0 : idx];
        } else if (target === 'result') {
            el = resTitle;
        }
        if (!el) return;
        try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
    }

    // Passage d'un panneau à l'autre, avec glissement dans le sens de la navigation.
    function go(target, dir, instant) {
        var from = panelOf(state.current);
        var to = panelOf(target);
        var hadFocus = app.contains(document.activeElement) || (state.current === 'thinking' && state.carryFocus);
        if (target === 'thinking') state.carryFocus = hadFocus;
        if (target === 2 && state.hint && !state.answers.priorite) applyHint();
        state.current = target;
        stage.setAttribute('data-dir', dir || 'next');
        paintChrome();

        function show() {
            to.hidden = false;
            if (target === 'thinking') return;
            if (typeof target === 'number') say('Question ' + target + ' sur 3');
            keepInView();
            if (hadFocus) focusPanel(target);
        }
        if (from === to) { show(); return; }
        if (instant || reduced() || !from || from.hidden) {
            if (from) { from.hidden = true; from.classList.remove('is-out'); }
            show();
            return;
        }
        state.busy = true;
        from.classList.add('is-out');
        later(function () {
            from.classList.remove('is-out');
            from.hidden = true;
            state.busy = false;
            show();
        }, 200);
    }

    // Enregistre une réponse (sans avancer).
    function mark(n, card) {
        var cards = groups[n - 1];
        var key = KEYS[n - 1];
        cards.forEach(function (c) {
            var on = c === card;
            c.setAttribute('aria-checked', on ? 'true' : 'false');
            c.classList.toggle('is-checked', on);
        });
        setTabStop(cards, cards.indexOf(card));
        state.answers[key] = card.getAttribute('data-value');
        state.labels[key] = card.getAttribute('data-label');
    }

    // Priorité suggérée par le bouton cliqué ailleurs (porte des offres) : la carte est
    // pré-cochée à l'arrivée sur la question 2, le visiteur confirme ou en choisit une autre.
    function applyHint() {
        var cards = groups[1];
        var card = cards.filter(function (c) { return c.getAttribute('data-value') === state.hint; })[0];
        state.hint = null;
        if (!card) return;
        cards.forEach(function (c) {
            var on = c === card;
            c.setAttribute('aria-checked', on ? 'true' : 'false');
            c.classList.toggle('is-checked', on);
        });
        setTabStop(cards, cards.indexOf(card));
    }

    function choose(n, card) {
        if (state.busy || state.current !== n) return;
        mark(n, card);
        if (!state.started) { state.started = true; track('quiz_start', {}); }
        track('quiz_step', { step: n, answer: state.answers[KEYS[n - 1]] });
        paintChrome();
        state.busy = true;
        later(function () {
            state.busy = false;
            if (isComplete() && (n === 3 || state.editing)) finish();
            else go(n + 1, 'next');
        }, reduced() ? 80 : 340);
    }

    // ------------------------------------------------------------------------------------------------
    // Résultat
    // ------------------------------------------------------------------------------------------------
    function compute() {
        var byActivity = MATRIX[state.answers.activite] || MATRIX.autre;
        var cell = byActivity[state.answers.priorite] || byActivity.visible;
        var items = cell.sols.map(function (slug) {
            var m = solMeta(slug);
            return { slug: slug, cat: m.cat, title: (cell.names && cell.names[slug]) || m.title };
        });
        return {
            slugs: cell.sols.slice(),
            items: items,
            title: items.map(function (t) { return t.title; }).join(' + '),
            why: cell.why,
            also: cell.also ? { slug: cell.also, title: solMeta(cell.also).title } : null,
            ref: cell.ref ? CASES[cell.ref] : null,
            // Un site recommandé : le projet cité est comparable. Un logiciel ou une automatisation :
            // on cite seulement un site réalisé dans le même secteur, sans laisser croire qu'il l'utilise.
            refKicker: SITES.indexOf(cell.sols[0]) !== -1 ? 'Un projet proche du vôtre, déjà en ligne' : 'Un site que nous avons réalisé dans votre secteur',
            tip: TIPS[state.answers.echeance] || ''
        };
    }
    var SITES = ['site-web-madagascar', 'site-hotel', 'boutique-en-ligne'];

    function summary(r) {
        return [
            'Activité\u00a0: ' + state.labels.activite,
            'Priorité\u00a0: ' + state.labels.priorite,
            'Échéance\u00a0: ' + state.labels.echeance,
            'Solution recommandée\u00a0: ' + r.title
        ].join('\n');
    }

    var ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    var PENCIL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z"/></svg>';

    function render(r) {
        resTitle.innerHTML = r.items.map(function (t) {
            return '<span class="cf-res-name">' + esc(t.title) + '</span>';
        }).join('<span class="cf-plus"><span aria-hidden="true">+</span><span class="cf-sr"> et </span></span>');

        whyEl.textContent = r.why;

        solsEl.innerHTML = r.items.map(function (t, i) {
            return '<li class="cf-sol cf-rv" style="--d:' + (2 + i) + '">' +
                '<span class="cf-sol-ico">' + icon(t.slug) + '</span>' +
                '<span class="cf-sol-txt"><span class="cf-sol-cat">' + esc(t.cat) + '</span><span class="cf-sol-name">' + esc(t.title) + '</span></span>' +
                '<button type="button" class="cf-sol-btn" data-sol="' + esc(t.slug) + '"><span class="cf-sol-btn-txt">Voir la fiche</span><span class="cf-sr"> ' + esc(t.title) + '</span>' + ARROW + '</button>' +
                '</li>';
        }).join('');

        if (r.also) {
            alsoEl.innerHTML = '<span>À envisager aussi\u00a0:</span> <button type="button" class="cf-also-btn" data-sol="' + esc(r.also.slug) + '">' + esc(r.also.title) + '<span class="cf-sr">, voir la fiche</span></button>';
            alsoEl.hidden = false;
        } else {
            alsoEl.innerHTML = '';
            alsoEl.hidden = true;
        }

        if (r.ref) {
            caseEl.innerHTML =
                '<div class="cf-case-shot"><img src="' + r.ref.img + '" alt="Aperçu du site ' + esc(r.ref.name) + '" width="' + r.ref.w + '" height="' + r.ref.h + '" loading="lazy" decoding="async"></div>' +
                '<div class="cf-case-body">' +
                '<p class="cf-case-kicker">' + esc(r.refKicker) + '</p>' +
                '<p class="cf-case-name">' + esc(r.ref.name) + '</p>' +
                '<p class="cf-case-desc">' + esc(r.ref.desc) + '</p>' +
                '<p class="cf-case-links"><a class="yx-link" href="' + r.ref.href + '" target="_blank" rel="noopener">Voir le site <span aria-hidden="true">&#8599;</span><span class="cf-sr"> ' + esc(r.ref.name) + ' (nouvel onglet)</span></a>' +
                '<a class="yx-link cf-case-more" href="#realisations" data-go>Toutes nos réalisations</a></p>' +
                '</div>';
            caseEl.hidden = false;
        } else {
            caseEl.innerHTML = '';
            caseEl.hidden = true;
        }

        recapEl.innerHTML = KEYS.map(function (k, i) {
            return '<li><button type="button" class="cf-recap-btn" data-step="' + (i + 1) + '" aria-label="Modifier\u00a0: ' + esc(NAMES[k]) + ', ' + esc(state.labels[k]) + '">' +
                '<span class="cf-recap-k">' + esc(NAMES[k]) + '</span><span class="cf-recap-v">' + esc(state.labels[k]) + '</span>' + PENCIL + '</button></li>';
        }).join('');

        tipEl.innerHTML = r.tip;
        tipEl.hidden = !r.tip;

        if (waBtn) {
            waBtn.href = waLink("Bonjour YAN AGENCY, j'ai répondu au configurateur de votre site.\n\n" + summary(r) + '\n\nPouvons-nous en parler\u00a0?');
        }
    }

    function celebrate() {
        if (reduced()) return;
        app.classList.remove('is-celebrate');
        void app.offsetWidth;
        app.classList.add('is-celebrate');
        later(function () { app.classList.remove('is-celebrate'); }, 1600);
    }

    function finish() {
        state.editing = false;
        var r = compute();
        state.last = r;
        render(r);
        function reveal() {
            go('result', 'next');
            say('Votre recommandation\u00a0: ' + r.title + '. ' + r.why);
            celebrate();
            track('quiz_complete', { solution: r.slugs.join('+') });
        }
        if (reduced()) { reveal(); return; }
        go('thinking', 'next');
        state.busy = true;
        later(function () { state.busy = false; reveal(); }, 820);
    }

    // ------------------------------------------------------------------------------------------------
    // Événements
    // ------------------------------------------------------------------------------------------------
    groups.forEach(function (cards, gi) {
        cards.forEach(function (card, i) {
            card.addEventListener('click', function () { choose(gi + 1, card); });
            card.addEventListener('keydown', function (e) {
                var n = cards.length, j = -1;
                if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % n;
                else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + n) % n;
                else if (e.key === 'Home') j = 0;
                else if (e.key === 'End') j = n - 1;
                if (j < 0) return;
                e.preventDefault();
                setTabStop(cards, j);
                cards[j].focus();
            });
        });
    });

    // Raccourcis clavier : la lettre affichée sur la carte la sélectionne.
    app.addEventListener('keydown', function (e) {
        if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
        if (typeof state.current !== 'number') return;
        var t = e.target;
        if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
        var k = (e.key || '').toLowerCase();
        if (!/^[a-f]$/.test(k)) return;
        var card = steps[state.current - 1].querySelector('.cf-card[data-letter="' + k + '"]');
        if (!card) return;
        e.preventDefault();
        try { card.focus({ preventScroll: true }); } catch (err) { card.focus(); }
        choose(state.current, card);
    });

    if (back) {
        back.addEventListener('click', function () {
            if (state.busy) return;
            state.editing = false;
            if (state.current === 'result') go(3, 'prev');
            else if (typeof state.current === 'number' && state.current > 1) go(state.current - 1, 'prev');
        });
    }

    recapEl.addEventListener('click', function (e) {
        var btn = e.target.closest && e.target.closest('[data-step]');
        if (!btn || state.busy) return;
        state.editing = true;
        go(parseInt(btn.getAttribute('data-step'), 10), 'prev');
    });

    function reset() {
        clearLater();
        state.answers = {};
        state.labels = {};
        state.started = false;
        state.editing = false;
        state.hint = null;
        groups.forEach(function (cards) {
            cards.forEach(function (c) { c.setAttribute('aria-checked', 'false'); c.classList.remove('is-checked'); });
            setTabStop(cards, 0);
        });
    }

    if (restartBtn) {
        restartBtn.addEventListener('click', function () {
            if (state.busy) return;
            reset();
            track('cta_click', { id: 'quiz_restart' });
            go(1, 'prev');
        });
    }

    if (writeBtn) {
        writeBtn.addEventListener('click', function () {
            var r = state.last || compute();
            var resume = summary(r);
            var detail = {
                activite: state.labels.activite, priorite: state.labels.priorite, echeance: state.labels.echeance,
                solution: r.title, resume: resume,
                codes: { activite: state.answers.activite, priorite: state.answers.priorite, echeance: state.answers.echeance },
                slugs: r.slugs.slice()
            };
            try { window.dispatchEvent(new CustomEvent('yan:brief', { detail: detail })); } catch (e) { /* navigateur ancien */ }
            track('cta_click', { id: 'quiz_write' });

            var form = byId('contact-form');
            var area = form && form.querySelector('textarea[name="project"]');
            if (area && !area.value.trim()) {
                area.value = resume + '\n\nPrécisions\u00a0: ';
                try { area.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) { /* sans effet */ }
            }
            var target = byId('contact');
            if (form && window.innerWidth <= 1000) target = form;   // formulaire sous l'intro sur mobile
            if (target) scrollToEl(target);
            if (area) {
                setTimeout(function () {
                    try { area.focus({ preventScroll: true }); } catch (e) { area.focus(); }
                    var end = area.value.length;
                    try { area.setSelectionRange(end, end); } catch (e) { /* sans effet */ }
                }, reduced() ? 60 : 800);
            }
        });
    }

    // Indice doux depuis les offres : <a href="#projet" data-door="gerer">. Appliqué seulement si le
    // visiteur n'a encore rien répondu, pour ne jamais effacer un parcours en cours.
    var DOOR = { attirer: 'visible', connaitre: 'connaitre', community: 'connaitre', gerer: 'gerer', temps: 'temps' };
    document.addEventListener('click', function (e) {
        var link = e.target.closest && e.target.closest('a[href="#projet"][data-door]');
        if (!link || root.contains(link) || link.hasAttribute('data-cf-priorite')) return;
        var value = DOOR[link.getAttribute('data-door')];
        if (value && !state.started && state.current === 1) state.hint = value;
    });

    // Pré-sélection explicite depuis un autre bloc du site : <a href="#projet" data-go data-cf-activite="hotel">.
    document.addEventListener('click', function (e) {
        var link = e.target.closest && e.target.closest('[data-cf-activite], [data-cf-priorite]');
        if (!link || root.contains(link)) return;
        var wanted = [link.getAttribute('data-cf-activite'), link.getAttribute('data-cf-priorite')];
        var hits = 0;
        wanted.forEach(function (value, gi) {
            if (!value) return;
            var card = groups[gi].filter(function (c) { return c.getAttribute('data-value') === value; })[0];
            if (!card) return;
            if (!hits) reset();
            mark(gi + 1, card);
            hits++;
        });
        if (!hits) return;
        state.started = true;
        track('quiz_start', { from: 'lien' });
        go(firstMissing() || 3, 'next', true);
    });

    // Entrée des cartes quand le configurateur arrive à l'écran.
    app.classList.add('cf-js');
    if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) { app.classList.add('is-seen'); io.disconnect(); }
            });
        }, { threshold: 0.15 });
        io.observe(app);
    } else {
        app.classList.add('is-seen');
    }

    paintChrome();
})();

/* ── faq ── */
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

/* ── chapters ── */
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

/* ── contact ── */
/* Contact (#contact) : validation en ligne, envoi sur WhatsApp ou par e-mail avec un message structuré,
   confirmation dans la carte, préremplissage depuis le configurateur (événement yan:brief),
   modale Confidentialité (overlay.html). Le submit d'origine du moteur est neutralisé dans patch.py. */
(function () {
    'use strict';
    var form = document.getElementById('contact-form');
    if (!form) return;

    var Y = window.YAN || {};
    var EMAIL = form.getAttribute('data-email') || 'yanagency-nosybe@proton.me';
    var PHONE = '261321926659';
    var MAX = 1500;
    var motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    function reduced() { return !!(motionQuery && motionQuery.matches); }
    function byId(id) { return document.getElementById(id); }
    function each(list, fn) { Array.prototype.forEach.call(list, fn); }
    function track(name, data) { if (typeof Y.track === 'function') Y.track(name, data || {}); }
    function waLink(text) {
        return typeof Y.waLink === 'function' ? Y.waLink(text) : 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text);
    }
    function clean(value) { return String(value || '').replace(/\s+/g, ' ').trim(); }
    function focusEl(el) {
        if (!el) return;
        try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
    }
    function scrollIntoViewIfNeeded(el) {
        if (!el) return;
        var rect = el.getBoundingClientRect();
        if (rect.top >= 70 && rect.top < window.innerHeight * 0.6) return;
        if (typeof Y.scrollTo === 'function') Y.scrollTo(el);
        else el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
    }

    var bodyEl = byId('ct-body');
    var doneEl = byId('ct-done');
    var statusEl = byId('ct-status');
    var actions = byId('ct-actions');
    var meter = form.querySelector('.ct-meter');
    var meterBar = byId('ct-meter-bar');
    var meterTxt = byId('ct-meter-txt');
    var countEl = byId('ct-count');
    var prefillEl = byId('ct-prefill');
    if (!bodyEl || !doneEl) return;

    // ── Champs et règles ────────────────────────────────────────────────
    var FIELDS = [
        { key: 'name', id: 'ct-name', label: 'Nom', required: true, check: function (v) {
            if (!v) return 'Indiquez votre nom, pour savoir à qui nous répondons.';
            if (v.length < 2) return 'Votre nom semble incomplet.';
            return '';
        } },
        // E-mail obligatoire seulement pour l'envoi par e-mail : sur WhatsApp, nous répondons au numéro
        // d'où part le message. Rempli, il doit être valide quel que soit le canal.
        { key: 'email', id: 'ct-email', label: 'E-mail', required: false, check: function (v, channel) {
            if (!v) return channel === 'email' ? 'Indiquez votre e-mail\u00a0: nous vous répondons à cette adresse.' : '';
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Cet e-mail semble incomplet. Exemple\u00a0: vous@exemple.com';
            return '';
        } },
        { key: 'phone', id: 'ct-phone', label: 'Téléphone WhatsApp', required: false, check: function (v) {
            if (!v) return '';
            var digits = v.replace(/\D/g, '');
            if (!/^\+?[\d\s().\-]+$/.test(v) || digits.length < 8 || digits.length > 15) {
                return "Ce numéro semble incomplet. Indiquez-le avec l'indicatif, par exemple +261 34 00 000 00.";
            }
            return '';
        } },
        { key: 'company', id: 'ct-company', label: 'Entreprise', required: false, check: function () { return ''; } },
        { key: 'project', id: 'ct-msg', label: 'Votre projet', required: true, check: function (v) {
            if (!v) return 'Décrivez votre projet en quelques mots.';
            if (v.replace(/\s/g, '').length < 10) return 'Ajoutez quelques mots\u00a0: votre activité et ce que vous souhaitez obtenir.';
            return '';
        } }
    ];
    FIELDS.forEach(function (f) {
        f.input = byId(f.id);
        f.wrap = f.input && f.input.closest('.ct-field');
        f.error = f.input && byId(f.id + '-err');
        f.touched = false;
    });
    FIELDS = FIELDS.filter(function (f) { return f.input; });
    function fieldOf(input) { return FIELDS.filter(function (f) { return f.input === input; })[0]; }
    function valueOf(f) { return f.key === 'project' ? String(f.input.value || '').trim() : clean(f.input.value); }

    var tried = '';           // canal du dernier envoi tenté (règle de l'e-mail)

    function setState(f, show) {
        var msg = f.check(valueOf(f), tried);
        var filled = valueOf(f) !== '';
        if (f.wrap) f.wrap.classList.toggle('is-valid', !msg && filled);
        if (show) {
            if (f.error) f.error.textContent = msg;
            if (f.wrap) f.wrap.classList.toggle('is-invalid', !!msg);
            if (msg) f.input.setAttribute('aria-invalid', 'true'); else f.input.removeAttribute('aria-invalid');
        }
        return msg;
    }

    function updateMeter() {
        // Nom et projet suffisent pour WhatsApp ; l'e-mail compte dès qu'il est saisi ou demandé.
        var required = FIELDS.filter(function (f) {
            return f.required || (f.key === 'email' && (valueOf(f) !== '' || tried === 'email'));
        });
        var ok = required.filter(function (f) { return !f.check(valueOf(f), tried); }).length;
        var left = required.length - ok;
        if (meterBar) meterBar.style.setProperty('--ct-p', String(required.length ? ok / required.length : 0));
        if (meterTxt) {
            meterTxt.textContent = !ok ? required.length + ' champs requis'
                : left ? 'Encore ' + left + (left > 1 ? ' champs' : ' champ') : 'Prêt à envoyer';
        }
        if (meter) meter.classList.toggle('is-ready', !left);
    }

    function updateCount() {
        var area = byId('ct-msg');
        if (!countEl || !area) return;
        var n = area.value.length;
        countEl.textContent = n + ' / ' + MAX;
        countEl.classList.toggle('is-near', n > MAX * 0.9);
    }

    FIELDS.forEach(function (f) {
        f.input.addEventListener('input', function () {
            // Erreur affichée : on la retire dès que la saisie devient correcte.
            setState(f, f.touched || (f.wrap && f.wrap.classList.contains('is-invalid')));
            updateMeter();
            if (f.key === 'project') updateCount();
        });
        f.input.addEventListener('blur', function () {
            if (valueOf(f) !== '' || f.touched) { f.touched = true; setState(f, true); }
        });
    });

    function announce(text) {
        if (!statusEl) return;
        statusEl.textContent = '';
        setTimeout(function () { statusEl.textContent = text; }, 60);
    }

    // ── Données du formulaire et messages ───────────────────────────────
    function checkedLabels(name) {
        var out = [];
        each(form.querySelectorAll('input[name="' + name + '"]:checked'), function (input) {
            out.push(input.getAttribute('data-label') || input.value);
        });
        return out;
    }
    function collect() {
        var data = {};
        FIELDS.forEach(function (f) { data[f.key] = valueOf(f); });
        data.project = data.project.slice(0, MAX);
        data.needs = checkedLabels('besoin');
        data.timing = checkedLabels('echeance')[0] || '';
        data.first = data.name.split(' ')[0] || '';
        return data;
    }
    function lines(data, bold) {
        var b = function (t) { return bold ? '*' + t + '*' : t; };
        var out = [];
        out.push(b('Nom') + '\u00a0: ' + data.name);
        if (data.company) out.push(b('Entreprise') + '\u00a0: ' + data.company);
        if (data.email) out.push(b('E-mail') + '\u00a0: ' + data.email);
        if (data.phone) out.push(b('WhatsApp') + '\u00a0: ' + data.phone);
        if (data.needs.length) out.push(b('Besoin') + '\u00a0: ' + data.needs.join(', '));
        if (data.timing) out.push(b('Échéance') + '\u00a0: ' + data.timing);
        return out;
    }
    function waText(data) {
        return ['Bonjour YAN AGENCY, voici ma demande de projet.', '']
            .concat(lines(data, true))
            .concat(['', '*Mon projet*', data.project])
            .join('\n');
    }
    function mailSubject(data) {
        return 'Demande de projet\u00a0: ' + data.name + (data.company ? ' (' + data.company + ')' : '');
    }
    function mailBody(data) {
        return ['Bonjour YAN AGENCY,', '', 'Voici ma demande de projet.', '']
            .concat(lines(data, false))
            .concat(['', 'Mon projet\u00a0:', data.project, '', 'Bien à vous,', data.name])
            .join('\n');
    }
    function mailto(data) {
        return 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(mailSubject(data)) + '&body=' + encodeURIComponent(mailBody(data));
    }

    // ── Envoi ────────────────────────────────────────────────────────────
    var last = null;          // dernier envoi : { channel, url, copy }
    var pressed = '';         // canal du bouton cliqué (repli si event.submitter manque)

    function open(channel, url) {
        if (channel === 'whatsapp') {
            var win = null;
            try { win = window.open(url, '_blank', 'noopener'); } catch (e) { win = null; }
            // Avec noopener, window.open renvoie null même quand l'onglet s'ouvre : le lien de secours
            // de la confirmation couvre le cas d'un blocage.
            return win;
        }
        window.location.href = url;
        return null;
    }

    function send(channel) {
        var data = collect();
        var url = channel === 'whatsapp' ? waLink(waText(data)) : mailto(data);
        last = {
            channel: channel, url: url,
            copy: channel === 'whatsapp' ? waText(data).replace(/\*/g, '') : 'À\u00a0: ' + EMAIL + '\nObjet\u00a0: ' + mailSubject(data) + '\n\n' + mailBody(data)
        };
        open(channel, url);
        track('form_submit', { channel: channel });
        showDone(channel, data);
    }

    form.addEventListener('click', function (e) {
        var btn = e.target.closest && e.target.closest('button[type="submit"][data-channel]');
        if (btn) pressed = btn.getAttribute('data-channel');
    });

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!doneEl.hidden) return;
        var channel = (e.submitter && e.submitter.getAttribute('data-channel')) || pressed || 'whatsapp';
        pressed = '';
        channel = channel === 'email' ? 'email' : 'whatsapp';
        tried = channel;
        var invalid = [];
        FIELDS.forEach(function (f) {
            f.touched = true;
            if (setState(f, true)) invalid.push(f);
        });
        updateMeter();
        if (invalid.length) {
            focusEl(invalid[0].input);
            scrollIntoViewIfNeeded(invalid[0].wrap || invalid[0].input);
            announce(invalid.length === 1
                ? 'Un champ est à corriger\u00a0: ' + invalid[0].label + '.'
                : invalid.length + ' champs sont à corriger, à commencer par\u00a0: ' + invalid[0].label + '.');
            if (actions && !reduced()) {
                actions.classList.remove('is-shake');
                void actions.offsetWidth;
                actions.classList.add('is-shake');
            }
            return;
        }
        send(channel);
    });
    if (actions) actions.addEventListener('animationend', function () { actions.classList.remove('is-shake'); });

    // ── Confirmation ─────────────────────────────────────────────────────
    var doneName = byId('ct-done-name');
    var doneStep = byId('ct-done-step');
    var doneRecap = byId('ct-done-recap');
    var doneQ = byId('ct-done-q');
    var doneOpen = byId('ct-done-open');
    var doneCopy = byId('ct-done-copy');
    var doneMailto = byId('ct-done-mailto');
    var doneAlt = byId('ct-done-alt');
    var doneAltTxt = byId('ct-done-alt-txt');
    var COPY_LABEL = doneCopy ? doneCopy.textContent : 'Copier mon message';

    function showDone(channel, data) {
        var wa = channel === 'whatsapp';
        if (doneName) doneName.textContent = data.first ? ', ' + data.first : '';
        if (doneStep) {
            doneStep.textContent = wa
                ? 'Dernière étape\u00a0: appuyez sur Envoyer dans WhatsApp, votre message est déjà rédigé.'
                : 'Dernière étape\u00a0: envoyez le message préparé dans votre messagerie.';
        }
        if (doneRecap) {
            var recap = [];
            if (data.needs.length) recap.push('Besoin\u00a0: ' + data.needs.join(', '));
            if (data.timing) recap.push('Échéance\u00a0: ' + data.timing);
            doneRecap.textContent = recap.join(' · ');
            doneRecap.hidden = !recap.length;
        }
        if (doneQ) doneQ.textContent = wa ? "WhatsApp ne s'est pas ouvert\u00a0?" : "Votre messagerie ne s'est pas ouverte\u00a0?";
        if (doneOpen) {
            doneOpen.href = last.url;
            doneOpen.textContent = wa ? 'Ouvrir WhatsApp' : 'Ouvrir la messagerie';
            if (wa) { doneOpen.target = '_blank'; doneOpen.rel = 'noopener'; }
            else { doneOpen.removeAttribute('target'); doneOpen.removeAttribute('rel'); }
        }
        if (doneMailto) doneMailto.hidden = wa;
        if (doneCopy) doneCopy.textContent = COPY_LABEL;
        if (doneAlt) doneAlt.setAttribute('data-alt', wa ? 'email' : 'whatsapp');
        if (doneAltTxt) doneAltTxt.textContent = wa ? 'Envoyer plutôt par e-mail' : 'Envoyer plutôt sur WhatsApp';

        bodyEl.hidden = true;
        doneEl.hidden = false;
        form.classList.add('is-done');
        scrollIntoViewIfNeeded(form);
        focusEl(doneEl);
        announce('Plus qu\'une étape' + (data.first ? ', ' + data.first : '') + '. ' + (doneStep ? doneStep.textContent : ''));
    }

    function showForm(focusTarget) {
        doneEl.hidden = true;
        bodyEl.hidden = false;
        form.classList.remove('is-done');
        if (focusTarget) focusEl(focusTarget);
    }

    function copyText(text, done) {
        function fallback() {
            var area = document.createElement('textarea');
            area.value = text;
            area.setAttribute('readonly', '');
            area.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;';
            document.body.appendChild(area);
            area.select();
            var ok = false;
            try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
            document.body.removeChild(area);
            done(ok);
        }
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(text).then(function () { done(true); }, fallback);
        } else {
            fallback();
        }
    }

    doneEl.addEventListener('click', function (e) {
        var t = e.target.closest ? e.target : null;
        if (!t) return;
        if (t.closest('[data-ct-edit]')) {
            track('cta_click', { id: 'contact-edit' });
            showForm(byId('ct-msg'));
            return;
        }
        if (t.closest('[data-ct-alt]')) {
            var channel = doneAlt && doneAlt.getAttribute('data-alt') === 'whatsapp' ? 'whatsapp' : 'email';
            send(channel);
            return;
        }
        if (t.closest('[data-ct-copy]') && last) {
            copyText(last.copy, function (ok) {
                if (doneCopy) doneCopy.textContent = ok ? 'Message copié' : COPY_LABEL;
                announce(ok ? 'Votre message est copié.' : 'La copie a échoué\u00a0: sélectionnez le texte du formulaire.');
                track('cta_click', { id: 'contact-copy' });
                if (ok) setTimeout(function () { if (doneCopy) doneCopy.textContent = COPY_LABEL; }, 2600);
            });
        }
    });

    // ── Préremplissage depuis le configurateur (yan:brief) ───────────────
    var SLUG_NEED = {
        'site-web-madagascar': 'site', 'site-hotel': 'site', 'boutique-en-ligne': 'boutique',
        'lemon': 'logiciel', 'orbit': 'logiciel', 'jarvis': 'ia', 'automatisation': 'ia', 'mahay-ia': 'formation',
        'reseaux-sociaux': 'marketing', 'publicite': 'marketing', 'emailing': 'marketing',
        'community-management': 'marketing', 'plateformes-ota': 'marketing'
    };
    var PRIORITY_NEED = { visible: 'site', vendre: 'boutique', connaitre: 'marketing', gerer: 'logiciel', temps: 'ia', former: 'formation' };
    var TIMING_CODES = ['asap', 'mois', 'veille'];
    function guessNeed(text) {
        var t = String(text || '').toLowerCase();
        if (/réserv|reserv|vend|boutique|commande/.test(t)) return 'boutique';
        if (/gér|ger\b|gestion|caisse|stock|factur/.test(t)) return 'logiciel';
        if (/réseau|reseau|publicit|marketing|newsletter|connaître|connaitre|community|booking|airbnb|tripadvisor/.test(t)) return 'marketing';
        if (/form/.test(t)) return 'formation';
        if (/\bia\b|automat|temps/.test(t)) return 'ia';
        if (/site|trouv|visib|confiance/.test(t)) return 'site';
        return '';
    }
    function guessTiming(text) {
        var t = String(text || '').toLowerCase();
        if (/possible|vite|urgent/.test(t)) return 'asap';
        if (/mois/.test(t)) return 'mois';
        if (/renseign/.test(t)) return 'veille';
        return '';
    }
    var lastAuto = '';        // dernier résumé écrit dans le message par le configurateur
    var autoNeeds = [];       // cases « besoin » cochées par le dernier brief
    var autoTiming = null;    // pastille « échéance » choisie par le dernier brief
    var card = form;
    var pulseTimer = 0;
    function pulse() {
        card.classList.remove('is-pulse');
        void card.offsetWidth;
        card.classList.add('is-pulse');
        clearTimeout(pulseTimer);
        pulseTimer = setTimeout(function () { card.classList.remove('is-pulse'); }, reduced() ? 2600 : 4400);
    }

    window.addEventListener('yan:brief', function (e) {
        var d = (e && e.detail) || {};
        var codes = d.codes || {};
        var needs = {};
        (d.slugs || []).forEach(function (slug) { if (SLUG_NEED[slug]) needs[SLUG_NEED[slug]] = true; });
        if (PRIORITY_NEED[codes.priorite]) needs[PRIORITY_NEED[codes.priorite]] = true;
        if (Array.isArray(d.besoins)) d.besoins.forEach(function (v) { needs[v] = true; });
        if (!Object.keys(needs).length) {
            var guess = guessNeed(d.priorite) || guessNeed(d.solution);
            if (guess) needs[guess] = true;
        }
        // Questionnaire refait : on retire ce que le brief précédent avait coché (pas les choix du visiteur).
        autoNeeds.forEach(function (box) { box.checked = false; });
        autoNeeds = [];
        Object.keys(needs).forEach(function (value) {
            var box = form.querySelector('input[name="besoin"][value="' + value + '"]');
            if (box && !box.checked) { box.checked = true; autoNeeds.push(box); }
        });
        var timing = TIMING_CODES.indexOf(codes.echeance) !== -1 ? codes.echeance : guessTiming(d.echeance);
        var radio = timing && form.querySelector('input[name="echeance"][value="' + timing + '"]');
        if (radio) radio.checked = true;
        else if (autoTiming && autoTiming.checked) autoTiming.checked = false;
        autoTiming = radio || null;

        var area = byId('ct-msg');
        if (area) {
            // L'échéance est déjà portée par sa pastille : le message ne la répète pas.
            var resume = [
                d.activite ? 'Activité\u00a0: ' + d.activite : '',
                d.priorite ? 'Priorité\u00a0: ' + d.priorite : '',
                d.solution ? 'Solution recommandée\u00a0: ' + d.solution : ''
            ].filter(Boolean).join('\n') || String(d.resume || '');
            // Le résumé précédent est remplacé ; le texte écrit après « Précisions : » est conservé.
            // Un message rédigé ou retouché par le visiteur n'est jamais écrasé.
            var cur = area.value;
            var own = !!lastAuto && cur.indexOf(lastAuto) === 0;
            if (!cur.trim() || own) {
                var tail = own ? cur.slice(lastAuto.length) : '';
                var head = resume ? (resume + '\n\nPrécisions\u00a0: ').slice(0, MAX) : '';
                area.value = (head + tail).slice(0, MAX);
                lastAuto = head;
            }
        }
        if (!doneEl.hidden) showForm(null);
        if (prefillEl) prefillEl.hidden = false;
        FIELDS.forEach(function (f) { setState(f, f.touched); });
        updateMeter();
        updateCount();
        pulse();
    });

    // ── Suivi des liens directs (e-mail, liens du pied de page) ──────────
    document.addEventListener('click', function (e) {
        var t = e.target.closest ? e.target : null;
        if (!t) return;
        var tracked = t.closest('#contact [data-ct-track]');
        if (tracked) track('cta_click', { id: tracked.getAttribute('data-ct-track') });
        var navLink = t.closest('.ct-footer a[data-go]');
        if (navLink) track('nav_click', { target: (navLink.getAttribute('href') || '').replace('#', ''), from: 'footer' });
    });

    // ── Modale Confidentialité ───────────────────────────────────────────
    var modal = byId('ctPrivacy');
    var modalCard = modal && modal.querySelector('.ct-modal-card');
    var lastFocus = null;
    function focusables() {
        return Array.prototype.filter.call(modalCard.querySelectorAll('a[href], button:not([disabled])'), function (el) {
            return el.getClientRects().length > 0;
        });
    }
    function openPrivacy() {
        if (!modal || !modal.hidden) return;
        lastFocus = document.activeElement;
        modal.hidden = false;
        modalCard.scrollTop = 0;
        focusEl(modalCard);
        track('cta_click', { id: 'contact-privacy' });
    }
    function closePrivacy() {
        if (!modal || modal.hidden) return;
        modal.hidden = true;
        if (lastFocus && document.contains(lastFocus)) focusEl(lastFocus);
        lastFocus = null;
    }
    if (modal && modalCard) {
        document.addEventListener('click', function (e) {
            var t = e.target.closest ? e.target : null;
            if (!t) return;
            if (t.closest('[data-ct-privacy]')) { e.preventDefault(); openPrivacy(); return; }
            if (t.closest('[data-ct-close]') && modal.contains(t)) closePrivacy();
        });
        document.addEventListener('keydown', function (e) {
            if (modal.hidden) return;
            if (e.key === 'Escape' || e.key === 'Esc') { e.preventDefault(); closePrivacy(); return; }
            if (e.key !== 'Tab') return;
            var items = focusables();
            if (!items.length) return;
            var first = items[0], lastItem = items[items.length - 1];
            if (e.shiftKey && (document.activeElement === first || document.activeElement === modalCard)) { e.preventDefault(); lastItem.focus(); }
            else if (!e.shiftKey && document.activeElement === lastItem) { e.preventDefault(); first.focus(); }
        });
    }

    // Année du pied de page : celle de la construction ({{YEAR}}), remplacée par l'année en cours.
    var yearEl = byId('ct-year');
    var nowYear = new Date().getFullYear();
    if (yearEl && nowYear > (parseInt(yearEl.textContent, 10) || 0)) yearEl.textContent = String(nowYear);

    // État initial (champs préremplis par le navigateur au rechargement).
    FIELDS.forEach(function (f) { if (valueOf(f)) { f.touched = true; setState(f, true); } });
    updateMeter();
    updateCount();
})();

/* ── header ── */
// En-tête et navigation (préfixe hd-) : menu ☰ en tiroir, lien de la section visible,
// barre d'action mobile, mesures d'analyse. Le défilement doux des liens [data-go] est assuré par yan.js.
(function () {
    'use strict';
    var header = document.querySelector('.main-header');
    if (!header) return;

    var root = document.documentElement;
    var YAN = window.YAN || {};
    var track = function (name, data) { if (typeof YAN.track === 'function') YAN.track(name, data); };
    var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };
    var reduced = function () { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; };
    var focusOn = function (el) { if (!el) return; try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } };

    var NAV_IDS = ['offres', 'realisations', 'methode', 'apropos', 'faq'];
    var burger = header.querySelector('.hd-burger');
    var menu = document.getElementById('hdMenu');
    var panel = menu && menu.querySelector('.hd-menu-panel');
    var bar = document.getElementById('hdBar');

    // La barre du bas remplace le bouton WhatsApp flottant sur mobile (voir style.css).
    root.classList.add('hd-ready');

    // Liens dont la section n'existe pas (encore) : masqués plutôt que morts.
    each(document.querySelectorAll('.hd-link, .hd-menu-link'), function (link) {
        var href = link.getAttribute('href') || '';
        if (href.charAt(0) !== '#' || document.getElementById(href.slice(1))) return;
        var item = link.closest('li');
        (item && menu && menu.contains(item) ? item : link).hidden = true;
    });
    if (!document.getElementById('projet')) {
        each(document.querySelectorAll('[data-hd-cta]'), function (cta) { cta.setAttribute('href', '#contact'); });
    }

    // ── Mesures ───────────────────────────────────────────────────────────
    document.addEventListener('click', function (e) {
        if (!e.target.closest) return;
        var cta = e.target.closest('[data-hd-cta]');
        if (cta) { track('cta_click', { id: cta.getAttribute('data-hd-cta') }); return; }
        var link = e.target.closest('.hd-link, .hd-menu-link');
        if (link) { track('nav_click', { target: (link.getAttribute('href') || '').replace('#', '') }); return; }
        if (e.target.closest('.main-header .contact-btn')) track('nav_click', { target: 'contact' });
    });

    // ── Lien de la section visible ────────────────────────────────────────
    var navLinks = document.querySelectorAll('.hd-link, .hd-menu-link');
    var current = null;
    function setActive(id) {
        if (id === current) return;
        current = id;
        each(navLinks, function (link) {
            var on = id !== null && link.getAttribute('href') === '#' + id;
            link.classList.toggle('is-active', on);
            if (on) link.setAttribute('aria-current', 'true');
            else link.removeAttribute('aria-current');
        });
    }
    // Une bande fine vers 40 % de l'écran : la section qui la traverse est la section lue.
    // Les sections hors menu (calculateur, configurateur, contact) l'observent aussi pour éteindre le menu.
    var watched = Array.prototype.slice.call(document.querySelectorAll('#yx > section[id]'));
    var contact = document.getElementById('contact');
    if (contact) watched.push(contact);
    if ('IntersectionObserver' in window && watched.length) {
        var inBand = {};
        var spy = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) { inBand[en.target.id] = en.isIntersecting; });
            var found = null;
            watched.forEach(function (sec) { if (inBand[sec.id]) found = sec.id; });
            setActive(found && NAV_IDS.indexOf(found) !== -1 ? found : null);
        }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });
        watched.forEach(function (sec) { spy.observe(sec); });
    }

    // ── Menu ☰ ────────────────────────────────────────────────────────────
    var isOpen = false, token = 0, lastFocus = null;
    function focusables() {
        return Array.prototype.filter.call(
            panel.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'),
            function (el) { return !el.hidden && el.getClientRects().length > 0; }
        );
    }
    function setBurger(open) {
        if (!burger) return;
        burger.setAttribute('aria-expanded', open ? 'true' : 'false');
        burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    }
    function openMenu() {
        if (isOpen || !menu || !panel) return;
        isOpen = true;
        token += 1;
        lastFocus = document.activeElement;
        menu.hidden = false;
        void menu.offsetWidth;                       // le tiroir part bien de sa position fermée
        menu.classList.add('is-open');
        root.classList.add('hd-menu-open');          // défilement de la page bloqué
        setBurger(true);
        focusOn(panel.querySelector('.hd-close') || focusables()[0]);
        updateBar();
    }
    function closeMenu(restoreFocus) {
        if (!isOpen) return;
        isOpen = false;
        var mine = (token += 1);
        menu.classList.remove('is-open');
        root.classList.remove('hd-menu-open');       // débloqué tout de suite : le lien cliqué peut défiler
        setBurger(false);
        var finish = function () {
            panel.removeEventListener('transitionend', onEnd);
            if (mine === token) menu.hidden = true;
        };
        var onEnd = function (e) { if (e.target === panel) finish(); };
        if (reduced()) finish();
        else { panel.addEventListener('transitionend', onEnd); setTimeout(finish, 480); }
        if (restoreFocus !== false) {
            var back = burger && burger.getClientRects().length ? burger : lastFocus;
            if (back && back !== document.body) focusOn(back);
        }
        updateBar();
    }

    if (burger && menu && panel) {
        burger.addEventListener('click', function () { if (isOpen) closeMenu(); else openMenu(); });
        // Écouté sur le menu : passe avant yan.js (document), donc la page est débloquée avant le défilement.
        menu.addEventListener('click', function (e) {
            if (!e.target.closest) return;
            if (e.target.closest('[data-hd-close]')) { closeMenu(); return; }
            if (e.target.closest('a')) closeMenu();
        });
        document.addEventListener('keydown', function (e) {
            if (!isOpen) return;
            if (e.key === 'Escape' || e.key === 'Esc') { e.preventDefault(); closeMenu(); return; }
            if (e.key !== 'Tab') return;
            var items = focusables();
            if (!items.length) return;
            var first = items[0], last = items[items.length - 1];
            if (e.shiftKey && (document.activeElement === first || !panel.contains(document.activeElement))) {
                e.preventDefault(); focusOn(last);
            } else if (!e.shiftKey && (document.activeElement === last || !panel.contains(document.activeElement))) {
                e.preventDefault(); focusOn(first);
            }
        });
        document.addEventListener('focusin', function (e) {
            if (isOpen && !panel.contains(e.target)) focusOn(focusables()[0]);
        });
        // Fenêtre élargie au-delà du point de bascule : le menu n'a plus lieu d'être.
        if (window.matchMedia) {
            var wide = window.matchMedia('(min-width: 981px)');
            var onWide = function () { if (wide.matches) closeMenu(false); };
            if (wide.addEventListener) wide.addEventListener('change', onWide);
            else if (wide.addListener) wide.addListener(onWide);
        }
    }

    // ── Barre d'action mobile ─────────────────────────────────────────────
    // Visible après l'écran d'accueil ; cachée quand le configurateur ou le contact est à l'écran,
    // pendant la saisie (clavier ouvert), pendant le chargement et quand le menu est ouvert.
    var blockers = {}, typing = false, ticking = false;
    function updateBar() {
        if (!bar) return;
        var blocked = Object.keys(blockers).some(function (k) { return blockers[k]; });
        var show = window.scrollY > window.innerHeight * 0.6 && !blocked && !typing && !isOpen
            && !document.body.classList.contains('is-loading');
        bar.classList.toggle('is-visible', show);
    }
    if (bar) {
        if ('IntersectionObserver' in window) {
            var guard = new IntersectionObserver(function (entries) {
                entries.forEach(function (en) { blockers[en.target.id] = en.isIntersecting; });
                updateBar();
            }, { rootMargin: '-20% 0px -20% 0px', threshold: 0 });   // « à l'écran » = dans la zone centrale
            ['projet', 'contact'].forEach(function (id) {
                var el = document.getElementById(id);
                if (el) guard.observe(el);
            });
        }
        window.addEventListener('scroll', function () {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(function () { ticking = false; updateBar(); });
        }, { passive: true });
        window.addEventListener('resize', updateBar);
        window.addEventListener('load', updateBar);
        var isField = function (el) {
            return el && el.matches && el.matches('input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]), textarea, select, [contenteditable="true"]');
        };
        document.addEventListener('focusin', function (e) { if (isField(e.target)) { typing = true; updateBar(); } });
        document.addEventListener('focusout', function (e) { if (isField(e.target)) { typing = false; updateBar(); } });
        if ('MutationObserver' in window) {
            new MutationObserver(updateBar).observe(document.body, { attributes: true, attributeFilter: ['class'] });
        }
        updateBar();
    }
})();
