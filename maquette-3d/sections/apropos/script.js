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
