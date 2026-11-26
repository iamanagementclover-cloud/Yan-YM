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
    var DOOR = { attirer: 'visible', connaitre: 'connaitre', gerer: 'gerer', temps: 'temps' };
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
