// Réalisations : filtres par secteur (compteurs, annonce vocale, transition douce), apparition des cartes,
// capture « vivante » sur écran tactile, témoignages rendus seulement s'ils existent, suivi des clics.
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
    var TESTIMONIALS = [];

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

    // 1. Apparition en cascade : chaque carte arrive quand elle entre à l'écran (une rangée à la fois sur
    //    ordinateur, une carte à la fois sur mobile). Sans JS ou en mouvement réduit : tout est visible d'emblée.
    var revealer = null;
    if (!reduced() && 'IntersectionObserver' in window) {
        root.classList.add('rz-wait');
        revealer = new IntersectionObserver(function (entries) {
            var n = 0;
            entries.forEach(function (e) {
                if (!e.isIntersecting) return;
                revealer.unobserve(e.target);
                e.target.style.setProperty('--rz-i', n++);
                e.target.classList.add('is-seen', 'is-entering');
            });
        }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
        items.forEach(function (it) { revealer.observe(it); });
    }
    function stopReveal() {
        if (revealer) { revealer.disconnect(); revealer = null; }
        root.classList.remove('rz-wait');
    }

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
        var n = 0;
        items.forEach(function (it) {
            var on = matches(it, filter);
            it.hidden = !on;
            it.classList.remove('is-entering');
            if (on) it.style.setProperty('--rz-i', n++);
        });
        stopReveal();   // après un choix de filtre, toutes les cartes retenues entrent ensemble
        if (!reduced()) {
            void grid.offsetWidth;   // relance l'animation d'entrée
            items.forEach(function (it) { if (!it.hidden) it.classList.add('is-entering'); });
        }
        return n;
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
        grid.style.height = '';
        grid.classList.remove('is-resizing');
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
            grid.classList.remove('is-switching');
            announce(filter, show(filter));
            return;
        }
        // Fondu de sortie, puis nouvelles cartes en cascade et hauteur de grille animée (la page ne saute pas).
        grid.classList.add('is-switching');
        switchTimer = setTimeout(function () {
            var from = grid.getBoundingClientRect().height;
            endResize();
            var n = show(filter);
            var to = grid.getBoundingClientRect().height;
            grid.classList.remove('is-switching');
            announce(filter, n);
            if (Math.abs(to - from) < 2) return;
            grid.classList.add('is-resizing');
            grid.style.height = from + 'px';
            void grid.offsetWidth;
            grid.style.height = to + 'px';
            sizeTimer = setTimeout(endResize, 420);
        }, 200);
    }

    if (filters && pills.length) {
        filters.hidden = false;   // sans JavaScript, les filtres restent cachés et les 8 projets visibles
        pills.forEach(function (pill) {
            pill.addEventListener('click', function () { select(pill.getAttribute('data-filter')); });
        });
    }

    // 3. Écran tactile (pas de survol) : la capture défile toute seule quand la carte passe au centre de l'écran.
    var canHover = window.matchMedia && window.matchMedia('(hover: hover)').matches;
    if (!canHover && !reduced() && 'IntersectionObserver' in window) {
        var live = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                var card = e.target.querySelector('.rz-card');
                if (card) card.classList.toggle('is-live', e.isIntersecting);
            });
        }, { rootMargin: '-35% 0px -35% 0px', threshold: 0 });
        items.forEach(function (it) { live.observe(it); });
    }

    // 4. Témoignages : rien n'apparaît tant que TESTIMONIALS est vide.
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

    // 5. Suivi : sites clients ouverts, appel « Lancer mon projet ».
    each(root.querySelectorAll('.rz-link'), function (link) {
        link.addEventListener('click', function () {
            var item = link.closest('.rz-item');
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
