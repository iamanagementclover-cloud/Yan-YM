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
