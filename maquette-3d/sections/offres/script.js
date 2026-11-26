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
    var HASH = { '#offres-attirer': 'attirer', '#offres-connaitre': 'connaitre', '#offres-gerer': 'gerer', '#offres-temps': 'temps' };
    // Correspondance avec la question « priorité » du configurateur (#projet).
    var PRIORITE = { attirer: 'visible', connaitre: 'connaitre', gerer: 'gerer', temps: 'temps' };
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
