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
