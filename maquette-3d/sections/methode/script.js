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
