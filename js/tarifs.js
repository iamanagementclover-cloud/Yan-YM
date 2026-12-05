// Page Tarifs : intro du héros, apparitions en cascade, compteurs de prix, relief des cartes,
// navigation des prestations (pastille glissante + suivi du défilement). Thème et menu : page.js.
(function () {
    'use strict';
    var root = document.documentElement;
    var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    // 1. Intro du héros (la classe tf-anim est posée dans <head> pour éviter tout flash).
    requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('tf-ready'); }); });

    // 2. Compteurs : de 0 à la valeur, en ralentissant. Le HTML contient déjà la valeur finale.
    var fmt = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); };
    function countUp(el) {
        if (el.dataset.done) return;
        el.dataset.done = '1';
        var end = parseFloat(el.getAttribute('data-count'));
        if (!end || reduce) return;
        var dur = 1400, t0 = null;
        var step = function (t) {
            if (t0 === null) t0 = t;
            var p = Math.min((t - t0) / dur, 1);
            var e = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
            el.textContent = fmt(Math.round(end * e / 1000) * 1000);
            if (p < 1) requestAnimationFrame(step);
            else el.textContent = fmt(end);
        };
        requestAnimationFrame(step);   // pas de remise à 0 avant la 1re frame : sans frame, la valeur finale reste affichée
    }

    // 3. Apparitions en cascade (délai selon la place dans le parent [data-stagger]).
    var reveals = document.querySelectorAll('.tf-reveal');
    if (!reduce && 'IntersectionObserver' in window) {
        root.classList.add('tf-js');
        each(document.querySelectorAll('[data-stagger]'), function (parent) {
            var gap = parseInt(parent.getAttribute('data-stagger'), 10) || 90;
            each(parent.children, function (el, i) { el.style.setProperty('--d', (i * gap) + 'ms'); });
        });
        each(document.querySelectorAll('.tf-pack'), function (pack) {
            each(pack.querySelectorAll('.tf-feat'), function (f, i) { f.style.setProperty('--fd', (350 + i * 70) + 'ms'); });
        });
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                var el = entry.target;
                el.classList.add('is-in');
                each(el.querySelectorAll('.tf-num[data-count]'), countUp);
                io.unobserve(el);
            });
        }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
        each(reveals, function (el) { io.observe(el); });
        // Compteurs hors des blocs animés (héros)
        each(document.querySelectorAll('.tf-hero .tf-num[data-count]'), function (el) {
            setTimeout(function () { countUp(el); }, 600);
        });
    } else {
        root.classList.add('tf-noreveal');
        each(reveals, function (el) { el.classList.add('is-in'); });
    }

    // 4. Relief 3D + reflet qui suit la souris (packs), reflet seul (cartes).
    if (finePointer && !reduce) {
        each(document.querySelectorAll('[data-tilt]'), function (card) {
            card.addEventListener('pointerenter', function () { card.classList.add('is-tilting'); });
            card.addEventListener('pointermove', function (e) {
                var r = card.getBoundingClientRect();
                var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
                card.style.setProperty('--ry', ((x - 0.5) * 7).toFixed(2) + 'deg');
                card.style.setProperty('--rx', ((0.5 - y) * 5).toFixed(2) + 'deg');
                card.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
                card.style.setProperty('--my', (y * 100).toFixed(1) + '%');
            });
            card.addEventListener('pointerleave', function () {
                card.classList.remove('is-tilting');
                card.style.setProperty('--rx', '0deg');
                card.style.setProperty('--ry', '0deg');
            });
        });
        each(document.querySelectorAll('[data-glow]'), function (card) {
            card.addEventListener('pointermove', function (e) {
                var r = card.getBoundingClientRect();
                card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
                card.style.setProperty('--my', (e.clientY - r.top) + 'px');
            });
        });
        // Éventail du héros : léger parallaxe
        var hero = document.querySelector('.tf-hero');
        var stage = document.querySelector('.tf-fan-stage');
        if (hero && stage) {
            hero.addEventListener('pointermove', function (e) {
                var r = hero.getBoundingClientRect();
                stage.style.setProperty('--px', (((e.clientX - r.left) / r.width) - 0.5).toFixed(3));
                stage.style.setProperty('--py', (((e.clientY - r.top) / r.height) - 0.5).toFixed(3));
            });
            hero.addEventListener('pointerleave', function () {
                stage.style.setProperty('--px', '0');
                stage.style.setProperty('--py', '0');
            });
        }
    }

    // 5. Navigation des prestations : pastille glissante, suivi du défilement, défilement doux.
    var nav = document.querySelector('.tf-cats');
    var ind = nav && nav.querySelector('.tf-cats-ind');
    var links = nav ? nav.querySelectorAll('.tf-cat') : [];
    var current = null;
    function moveInd(link) {
        if (!ind || !link) return;
        ind.style.width = link.offsetWidth + 'px';
        ind.style.transform = 'translateX(' + link.offsetLeft + 'px)';
        ind.style.opacity = '1';
    }
    function setActive(id) {
        if (id === current) return;
        current = id;
        each(links, function (a) {
            var on = a.getAttribute('href') === '#' + id;
            a.classList.toggle('is-active', on);
            if (on) {
                a.setAttribute('aria-current', 'true');
                moveInd(a);
                var nl = nav.scrollLeft, w = nav.clientWidth;
                if (a.offsetLeft < nl || a.offsetLeft + a.offsetWidth > nl + w) {
                    nav.scrollTo({ left: a.offsetLeft - 20, behavior: reduce ? 'auto' : 'smooth' });
                }
            } else {
                a.removeAttribute('aria-current');
            }
        });
    }
    if (nav && links.length) {
        each(links, function (a) {
            a.addEventListener('click', function (e) {
                var target = document.querySelector(a.getAttribute('href'));
                if (!target) return;
                e.preventDefault();
                setActive(target.id);
                target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
                history.replaceState(null, '', a.getAttribute('href'));
            });
        });
        var groups = document.querySelectorAll('.tf-group');
        // Catégorie active = la dernière dont le haut a passé 45 % de la hauteur de l'écran.
        var ticking = false;
        var spy = function () {
            ticking = false;
            var line = window.innerHeight * 0.45, id = groups[0] && groups[0].id;
            each(groups, function (g) { if (g.getBoundingClientRect().top <= line) id = g.id; });
            setActive(id);
        };
        window.addEventListener('scroll', function () {
            if (!ticking) { ticking = true; requestAnimationFrame(spy); }
        }, { passive: true });
        spy();
        window.addEventListener('resize', function () {
            var a = nav.querySelector('.tf-cat.is-active');
            if (a) moveInd(a);
        });
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(function () { var a = nav.querySelector('.tf-cat.is-active'); if (a) moveInd(a); });
        }
    }

    // 6. Calculateur de rentabilité : gain = nuits × prix × commission / 100 ; net = gain − prix du pack.
    var roi = document.getElementById('rentabilite');
    if (roi) {
        var inNuits = document.getElementById('roi-nuits');
        var inPrix = document.getElementById('roi-prix');
        var inCom = document.getElementById('roi-commission');
        var outGain = document.getElementById('roi-gain');
        var outNet = document.getElementById('roi-net');
        var verdict = document.getElementById('roi-verdict');
        var packPrice = parseFloat(roi.getAttribute('data-pack-price'));
        if (!isFinite(packPrice)) packPrice = 550000;
        var nf = window.Intl && Intl.NumberFormat ? new Intl.NumberFormat('fr-FR') : null;
        var ar = function (x) {
            var n = Math.round(x);
            // M\u00eame format que le HTML : espaces ins\u00e9cables (Intl fr-FR renvoie U+202F, ramen\u00e9 \u00e0 U+00A0)
            return (nf ? nf.format(n) : fmt(n)).replace(/[\s\u202f\u00a0]/g, '\u00a0') + '\u00a0Ar';
        };
        var num = function (el) {   // vide, invalide ou négatif → 0
            var v = el ? parseFloat(String(el.value).replace(',', '.')) : 0;
            return isFinite(v) && v > 0 ? v : 0;
        };
        if (verdict && !verdict.hasAttribute('aria-live')) verdict.setAttribute('aria-live', 'polite');

        // Animation légère des chiffres (désactivée si mouvement réduit)
        var tween = function (el, to) {
            if (!el) return;
            var from = typeof el._roiVal === 'number' ? el._roiVal : to;
            el._roiVal = to;
            if (el._roiRaf) cancelAnimationFrame(el._roiRaf);
            if (reduce || from === to) { el.textContent = ar(to); return; }
            var dur = 320, t0 = null;
            var step = function (t) {
                if (t0 === null) t0 = t;
                var p = Math.min((t - t0) / dur, 1);
                var e = 1 - Math.pow(1 - p, 3);
                el.textContent = ar(from + (to - from) * e);
                if (p < 1) el._roiRaf = requestAnimationFrame(step);
                else { el._roiRaf = null; el.textContent = ar(to); }
            };
            el._roiRaf = requestAnimationFrame(step);
        };

        var compute = function () {
            var gain = num(inNuits) * num(inPrix) * num(inCom) / 100;
            var net = gain - packPrice;
            tween(outGain, gain);
            tween(outNet, net);
            roi.classList.toggle('is-negative', net < 0);
            if (verdict) {
                verdict.textContent = net >= 0
                    ? 'Le pack Pro est remboursé, et il vous reste ' + ar(net) + ' par mois.'
                    : 'Il vous manque ' + ar(Math.abs(net)) + ' par mois pour rembourser le pack : quelques réservations directes de plus suffisent.';
            }
        };
        each([inNuits, inPrix, inCom], function (el) {
            if (!el) return;
            el.addEventListener('input', compute);
            el.addEventListener('change', compute);
        });
        // Entrée dans un champ : pas d'envoi de formulaire ni de rechargement
        var roiForm = inNuits && inNuits.form;
        if (roiForm) roiForm.addEventListener('submit', function (e) { e.preventDefault(); compute(); });
        compute();
    }

    /* 7. Bandeau d'urgence : message adapté à la haute saison
       Mois (1 = janvier) et texte réglables dans le HTML :
       data-mois-haute-saison et data-texte-haute-saison sur .tf-urgency-saison */
    var saison = document.querySelector('.tf-urgency-saison');
    if (saison) {
        var mois = (saison.getAttribute('data-mois-haute-saison') || '')
            .split(',').map(function (m) { return parseInt(m, 10); });
        var texteHaute = saison.getAttribute('data-texte-haute-saison');
        var moisCourant = new Date().getMonth() + 1;
        if (texteHaute && mois.indexOf(moisCourant) !== -1) {
            saison.textContent = texteHaute.replace(/ ([:;!?])/g, ' $1');
            var bandeau = saison.closest('.tf-urgency');
            if (bandeau) bandeau.classList.add('is-haute-saison');
        }
    }
})();
