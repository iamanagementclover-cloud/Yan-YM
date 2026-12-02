// Pages intérieures (À propos…) : sans scène 3D. Thème, menu mobile, apparitions, portrait, vidéo.
(function () {
    'use strict';
    var root = document.documentElement;
    var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 1. Thème clair / sombre (même clé que l'accueil : le choix suit le visiteur de page en page).
    var themeBtn = document.getElementById('themeToggle');
    function syncThemeBtn() {
        if (!themeBtn) return;
        var dark = root.getAttribute('data-theme') === 'dark';
        themeBtn.setAttribute('aria-pressed', dark ? 'true' : 'false');
        themeBtn.setAttribute('aria-label', dark ? 'Passer au thème clair' : 'Passer au thème sombre');
    }
    if (themeBtn) {
        syncThemeBtn();
        var animTimer = 0;
        themeBtn.addEventListener('click', function () {
            var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            root.classList.add('theme-anim');
            clearTimeout(animTimer);
            animTimer = setTimeout(function () { root.classList.remove('theme-anim'); }, 600);
            root.setAttribute('data-theme', next);
            try { localStorage.setItem('yan-theme-or', next); } catch (e) {}
            syncThemeBtn();
        });
    }

    // 2. En-tête : fond dès que la page défile.
    var top = document.querySelector('.pg-top');
    if (top) {
        var onScroll = function () { top.classList.toggle('is-scrolled', window.scrollY > 8); };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
    }

    // 3. Menu mobile (tiroir), Échap pour fermer, focus gardé dans le panneau.
    var burger = document.querySelector('.hd-burger');
    var menu = document.getElementById('hdMenu');
    var panel = menu && menu.querySelector('.hd-menu-panel');
    if (burger && menu && panel) {
        var isOpen = false;
        var open = function () {
            isOpen = true;
            menu.hidden = false;
            void menu.offsetWidth;
            menu.classList.add('is-open');
            root.classList.add('hd-menu-open');
            burger.setAttribute('aria-expanded', 'true');
            burger.setAttribute('aria-label', 'Fermer le menu');
            var close = panel.querySelector('.hd-close');
            if (close) close.focus();
        };
        var close = function () {
            if (!isOpen) return;
            isOpen = false;
            menu.classList.remove('is-open');
            root.classList.remove('hd-menu-open');
            burger.setAttribute('aria-expanded', 'false');
            burger.setAttribute('aria-label', 'Ouvrir le menu');
            setTimeout(function () { if (!isOpen) menu.hidden = true; }, reduce ? 0 : 480);
            burger.focus();
        };
        burger.addEventListener('click', function () { if (isOpen) close(); else open(); });
        menu.addEventListener('click', function (e) {
            if (e.target.closest('[data-hd-close]') || e.target.closest('a')) close();
        });
        document.addEventListener('keydown', function (e) {
            if (!isOpen) return;
            if (e.key === 'Escape') { e.preventDefault(); close(); return; }
            if (e.key !== 'Tab') return;
            var items = Array.prototype.filter.call(panel.querySelectorAll('a[href], button'),
                function (el) { return el.getClientRects().length > 0; });
            if (!items.length) return;
            var first = items[0], last = items[items.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        });
    }

    // 4. Apparition au défilement. Sans IntersectionObserver ou en mouvement réduit : tout reste visible.
    var reveals = document.querySelectorAll('.pg-reveal, .ap-reveal');
    if (!reduce && 'IntersectionObserver' in window) {
        root.classList.add('pg-js');
        var ap = document.getElementById('apropos');
        if (ap) ap.classList.add('ap-js');
        each(document.querySelectorAll('.pg-stats .pg-reveal, .pg-do .pg-reveal, .ap-values .ap-reveal'), function (el) {
            var i = Array.prototype.indexOf.call(el.parentNode.children, el);
            el.style.setProperty('--ap-d', (i * 80) + 'ms');
            el.style.setProperty('--pg-d', (i * 80) + 'ms');
        });
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-in');
                io.unobserve(entry.target);
            });
        }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
        each(reveals, function (el) { io.observe(el); });
    }

    // 5. Portrait : léger relief qui suit la souris.
    var frame = document.querySelector('[data-ap-tilt]');
    var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (frame && finePointer && !reduce) {
        frame.addEventListener('pointerenter', function () { frame.classList.add('is-tilting'); });
        frame.addEventListener('pointermove', function (e) {
            var r = frame.getBoundingClientRect();
            var x = Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1);
            var y = Math.min(Math.max((e.clientY - r.top) / r.height, 0), 1);
            frame.style.setProperty('--ap-ry', ((x - 0.5) * 10).toFixed(2) + 'deg');
            frame.style.setProperty('--ap-rx', ((0.5 - y) * 8).toFixed(2) + 'deg');
            frame.style.setProperty('--ap-mx', (x * 100).toFixed(1) + '%');
            frame.style.setProperty('--ap-my', (y * 100).toFixed(1) + '%');
        });
        frame.addEventListener('pointerleave', function () {
            frame.classList.remove('is-tilting');
            frame.style.setProperty('--ap-rx', '0deg');
            frame.style.setProperty('--ap-ry', '0deg');
        });
    }

    // 6. Vidéo : gros bouton, lecture avec le son au clic, jamais automatique.
    var video = document.getElementById('apVideo');
    var play = document.getElementById('apPlay');
    if (video && play) {
        video.removeAttribute('controls');
        play.hidden = false;
        play.addEventListener('click', function () {
            play.hidden = true;
            video.muted = false;
            video.setAttribute('controls', '');
            var p = video.play();
            if (p && typeof p.catch === 'function') p.catch(function () {});
        });
        video.addEventListener('ended', function () {
            video.removeAttribute('controls');
            var label = play.querySelector('.ap-play-text');
            if (label) label.textContent = 'Revoir la vidéo';
            play.hidden = false;
        });
    }

    // 7. Année du pied de page.
    var year = document.getElementById('ct-year');
    if (year) year.textContent = String(new Date().getFullYear());
})();
