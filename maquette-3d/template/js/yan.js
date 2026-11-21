// YAN AGENCY — comportements des sections ajoutées : bandeaux, solutions, vidéo, navigation.
(function () {
    'use strict';
    var WA = 'https://wa.me/261321926659?text=' + encodeURIComponent("Bonjour YAN AGENCY, je souhaite discuter d'un projet.");
    var L = './assets/yan/logos/';

    var SOLUTIONS = [
        {
            slug: 'site-web-madagascar', cat: 'Site web', title: 'Site vitrine',
            summary: "Un site sur mesure, rapide sur tous les écrans, conçu pour transformer chaque visite en demande de contact.",
            lead: "Votre site est souvent le premier contact avec vos clients. Nous le concevons pour charger vite quelle que soit la connexion, se lire sans effort sur mobile et mener à une action claire : appeler, écrire ou commander.",
            features: [
                { h: 'Design réellement sur mesure', p: "Identité, couleurs et structure sont construites pour votre activité, sans thème générique." },
                { h: "Conçu pour le mobile d'abord", p: "La majorité de vos visiteurs arrivent depuis leur téléphone : chaque page est conçue et testée sur mobile en priorité." },
                { h: 'Livré en 2 semaines maximum', p: "Du cahier des charges à la mise en ligne, dans un calendrier tenu et sans mauvaise surprise." },
                { h: 'Référencement inclus', p: "Structure propre, titres et descriptions optimisés pour être trouvé sur Google dès le lancement." }
            ],
            cases: [
                { name: 'Akomba Kite', img: L + 'akonba-kite.png', href: 'https://www.kitesurfnosybe.com/fr' },
                { name: 'Tany 3D', img: L + 'tany3d.png', href: 'https://tany3d.web.app' }
            ]
        },
        {
            slug: 'site-hotel', cat: 'Site web', title: 'Site hôtelier',
            summary: "Des chambres mises en valeur et un parcours pensé pour mener le visiteur jusqu'à la réservation.",
            lead: "Vos futurs clients comparent plusieurs établissements en quelques minutes. La qualité des visuels, la clarté de l'offre et la simplicité du contact font la différence entre une réservation et un onglet fermé.",
            features: [
                { h: 'Chambres mises en valeur', p: "Galeries et descriptions conçues pour donner envie de réserver, pas seulement pour montrer." },
                { h: 'Réservation sans friction', p: "Contact direct par WhatsApp ou formulaire, évolutif vers un moteur de réservation complet avec Lemon." },
                { h: 'Bilingue dès le lancement', p: "Clientèle locale et internationale : votre site existe en français et en anglais dès le premier jour." }
            ],
            cases: [
                { name: "Hôtel Fleur d'Ylang", img: L + 'fleur-dylang.png', href: 'https://www.hotelfleurdylang-nosybe.com/home' },
                { name: 'VaoVao Hotel', img: L + 'vaovao-hotel.png', href: 'https://www.vaovaohotel.com' },
                { name: 'Villa Telococo', img: L + 'villa-telococo.png', href: 'https://villatelococo.com' }
            ],
            crossSell: { text: 'Découvrir Lemon', slug: 'lemon' }
        },
        {
            slug: 'boutique-en-ligne', cat: 'Site web', title: 'Boutique en ligne',
            summary: "Catalogue structuré, commande en quelques clics et suivi centralisé de chaque vente.",
            lead: "Vendre en ligne, c'est composer avec plusieurs canaux de commande, une logistique de livraison et un catalogue qui évolue vite. Votre boutique s'adapte à votre fonctionnement plutôt que d'imposer un modèle standard.",
            features: [
                { h: 'Commande en ligne ou par WhatsApp', p: "Le client choisit son canal, le suivi des commandes reste centralisé." },
                { h: 'Catalogue large et structuré', p: "Des centaines de références classées par catégorie, simples à mettre à jour." },
                { h: 'Délais de livraison affichés', p: "La confiance se gagne avant l'achat : le client sait exactement à quoi s'attendre." }
            ],
            cases: [
                { name: 'Maxi Market', img: L + 'maxi-market.png', href: 'https://maximarket.mg/fr' },
                { name: "Bat'Store", img: L + 'bat-store.png', href: 'https://bat-store.com' }
            ],
            crossSell: { text: 'Découvrir Orbit', slug: 'orbit' }
        },
        {
            slug: 'lemon', cat: 'Logiciel hôtelier', title: 'Lemon',
            summary: "PMS et caisse réunis : réservations, chambres, restaurant et facturation dans une seule application.",
            lead: "Fini le tableur pour les réservations, le carnet pour le ménage et l'application séparée pour la caisse du restaurant. Lemon centralise tout l'hôtel dans une seule application, disponible sur iOS, Android, Web et Windows.",
            features: [
                { h: 'Réservations & disponibilités', p: "Calendrier en temps réel, devis multi-chambres en PDF, réservations de groupe." },
                { h: 'Synchronisation Booking.com & Expedia', p: "Créations, modifications et annulations synchronisées automatiquement toutes les 10 minutes via Channex." },
                { h: 'Facturation & comptabilité', p: "Numérotation automatique, rapports journaliers, mensuels et annuels, suivi de trésorerie." },
                { h: 'Messagerie unifiée', p: "WhatsApp, Gmail, Booking, Airbnb et TripAdvisor réunis dans une seule boîte, liée à chaque réservation." },
                { h: 'Assistante IA « Yara »', p: "Répond sur les chambres, ajoute des charges et gère check-in et check-out en langage naturel." },
                { h: 'Module restaurant intégré', p: "Caisse, plan de salle, paiements multiples et rapports du jour, reliés à la même comptabilité." }
            ],
            ctaLabel: 'Voir le site Lemon', ctaHref: 'https://lemon-hotel-site.web.app'
        },
        {
            slug: 'orbit', cat: 'Caisse & gestion', title: 'Orbit',
            summary: "Encaissement, stock, comptabilité, RH et relation client, pilotés par l'intelligence artificielle.",
            lead: "Conçu pour les commerces et les PME : une caisse rapide au comptoir, une vision claire du stock et de la trésorerie, et une IA qui répond à vos questions au lieu de vous faire fouiller des rapports.",
            features: [
                { h: 'Une caisse pensée pour la vitesse', p: "Produits favoris, sélection client, stock décrémenté automatiquement, tickets numérotés sans doublon." },
                { h: 'Stock & alertes intelligentes', p: "Seuils minimum par produit et alerte IA quotidienne avant la rupture." },
                { h: 'Comptabilité & trésorerie', p: "Rapprochement bancaire, prévisionnel, échéances fournisseurs et relances automatiques." },
                { h: 'Scan de factures par IA', p: "Une photo de facture devient une écriture comptable, rapprochée du catalogue." },
                { h: 'Assistant IA vocal', p: "Chiffre d'affaires, dépenses ou stock : posez la question à l'oral ou à l'écrit." },
                { h: 'Clients & fournisseurs', p: "Historique complet et segmentation automatique : VIP, fidèle, nouveau, inactif." }
            ],
            ctaLabel: 'Voir le site Orbit', ctaHref: 'https://orbit-ia-site.web.app'
        },
        {
            slug: 'mahay-ia', cat: 'Formation', title: 'Mahay IA',
            summary: "123 leçons pour intégrer l'IA à votre quotidien professionnel, sans prérequis technique.",
            lead: "123 leçons réparties en 15 modules, en français et sans jargon technique, pour les indépendants, coachs et salariés qui veulent des outils concrets plutôt qu'un cours théorique.",
            features: [
                { h: '123 leçons, 15 modules', p: "ChatGPT et prompt engineering, Leonardo AI, ElevenLabs, Suno, n8n, Vibe Coding et un module complet sur Claude Code." },
                { h: 'Accessible aux débutants', p: "Un langage clair, pensé pour celles et ceux qui découvrent l'IA." },
                { h: 'Accès à vie', p: "Un paiement unique, sans abonnement." },
                { h: 'Plateforme dédiée', p: "Espace membre, navigation par module et suivi de progression." }
            ],
            ctaLabel: 'Voir Mahay IA', ctaHref: 'https://mahay-ia--mahay-ia.us-central1.hosted.app'
        },
        {
            slug: 'jarvis', cat: 'Assistant IA', title: 'Jarvis',
            summary: "Un collaborateur IA qui traite vos e-mails, relance vos clients et gère l'administratif en continu.",
            lead: "Jarvis n'attend pas qu'on lui parle : il agit en autonomie sur les tâches répétitives pendant que vous vous concentrez sur votre métier. Connecté à vos outils, doté d'une mémoire complète de votre activité, il est propulsé par Claude (Anthropic).",
            features: [
                { h: 'Traitement des e-mails', p: "Tri, réponses et gestion des prospects directement dans votre boîte de réception." },
                { h: 'Relances automatiques', p: "Devis, factures, clients à recontacter : Jarvis relance sans qu'on le lui demande." },
                { h: 'Connecté à vos outils', p: "Gmail, Drive, CRM, WhatsApp : il agit directement, au-delà de simples réponses." },
                { h: 'Mémoire persistante', p: "Il conserve le contexte de votre activité d'une conversation à l'autre." },
                { h: 'Validation avant envoi', p: "Toute action visible de l'extérieur passe par votre confirmation : vous gardez le contrôle." },
                { h: 'Instance dédiée', p: "Chaque client dispose de sa propre configuration et de ses propres données, jamais mutualisées." }
            ],
            ctaLabel: 'Voir le site Jarvis', ctaHref: 'https://jarvis-ios.web.app'
        },
        {
            slug: 'automatisation', cat: 'Sur mesure', title: 'Automatisation IA',
            summary: "Vos processus répétitifs automatisés : moins de saisie, moins d'erreurs, plus de temps pour l'essentiel.",
            lead: "Relances clients, scan de factures, réponses automatiques, synchronisation entre outils : les briques qui font tourner Lemon et Orbit s'adaptent à votre propre organisation, même sans logiciel complet.",
            features: [
                { h: 'Assistants IA sur mesure', p: "Un assistant qui répond en langage naturel à partir de vos propres données." },
                { h: 'Vos outils enfin connectés', p: "WhatsApp, Gmail, tableurs, plateformes de réservation : fini la ressaisie." },
                { h: 'Des automatisations concrètes', p: "Relances de paiement, alertes de stock, génération de documents : des gains mesurables." }
            ]
        }
    ];

    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

    // Bandeaux : on double chaque série pour une boucle sans couture.
    document.querySelectorAll('.mq-track').forEach(function (track) {
        var set = track.querySelector('.mq-set');
        if (!set) return;
        var copy = set.cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');
        copy.querySelectorAll('a, button').forEach(function (el) { el.setAttribute('tabindex', '-1'); });
        track.appendChild(copy);
    });

    // Bandeaux de cartes : défilement automatique en JS, et défilables à la main
    // (glisser à la souris, swipe au doigt, molette horizontale / trackpad).
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelectorAll('.mq-cards').forEach(function (mq) {
        var track = mq.querySelector('.mq-track');
        var set = track && track.querySelector('.mq-set');
        if (!set) return;
        var dur = parseFloat(track.style.getPropertyValue('--mq-dur')) || 40;
        var dir = mq.classList.contains('mq-reverse') ? -1 : 1;
        var pos = 0, hover = false, drag = null, moved = false, holdUntil = 0, last = 0;

        function width() { return set.offsetWidth; }
        function wrap() {
            var w = width();
            if (!w) return;
            if (pos >= w) pos -= w;
            if (pos <= 0) pos += w;
        }
        function apply() { mq.scrollLeft = pos; }

        // Reprise synchronisée quand l'utilisateur fait défiler lui-même (swipe, trackpad).
        mq.addEventListener('scroll', function () {
            if (Math.abs(mq.scrollLeft - pos) > 1.5) {
                pos = mq.scrollLeft;
                holdUntil = performance.now() + 2500;
                var before = pos;
                wrap();
                if (pos !== before) apply();
            }
        }, { passive: true });

        mq.addEventListener('mouseenter', function () { hover = true; });
        mq.addEventListener('mouseleave', function () { hover = false; });

        // Glisser à la souris (le tactile utilise le défilement natif).
        mq.addEventListener('pointerdown', function (e) {
            if (e.pointerType !== 'mouse' || e.button !== 0) return;
            drag = { x: e.clientX, start: pos };
            moved = false;
        });
        window.addEventListener('pointermove', function (e) {
            if (!drag) return;
            var dx = e.clientX - drag.x;
            if (!moved && Math.abs(dx) > 4) { moved = true; mq.classList.add('is-dragging'); }
            if (moved) { pos = drag.start - dx; wrap(); if (pos < drag.start - width() / 2) drag.start -= width(); else if (pos > drag.start + width() / 2) drag.start += width(); apply(); }
        });
        window.addEventListener('pointerup', function () {
            if (!drag) return;
            drag = null;
            mq.classList.remove('is-dragging');
            holdUntil = performance.now() + 1500;
        });
        // Un glisser ne doit pas ouvrir le lien de la carte.
        mq.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
        mq.addEventListener('dragstart', function (e) { e.preventDefault(); });
        mq.addEventListener('touchstart', function () { holdUntil = performance.now() + 2500; }, { passive: true });

        // Assez de copies pour boucler même sur grand écran (bandeau court).
        var copy0 = track.querySelectorAll('.mq-set')[1];
        for (var i = 0; copy0 && i < 4 && track.scrollWidth < width() * 2 + mq.clientWidth; i++) track.appendChild(copy0.cloneNode(true));
        pos = width(); apply();
        function tick(now) {
            var dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
            last = now;
            if (!reduceMotion && !hover && !drag && now > holdUntil && width()) {
                pos += dir * width() / dur * dt;
                wrap();
                apply();
            }
            requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
    });

    // Grille des solutions
    var grid = document.getElementById('solGrid');
    if (grid) {
        grid.innerHTML = SOLUTIONS.map(function (s) {
            return '<button type="button" class="sol" data-sol="' + s.slug + '"><span class="sol-cat">' + esc(s.cat) + '</span>' +
                '<h3>' + esc(s.title) + '</h3><p>' + esc(s.summary) + '</p><span class="go">Voir le détail &#8599;</span></button>';
        }).join('');
    }

    // Modale
    var modal = document.getElementById('solModal');
    var lastFocus = null;
    function openSolution(slug) {
        var s = SOLUTIONS.find(function (x) { return x.slug === slug; });
        if (!s || !modal) return;
        document.getElementById('smCat').textContent = s.cat;
        document.getElementById('smTitle').textContent = s.title;
        document.getElementById('smLead').textContent = s.lead;
        document.getElementById('smFeats').innerHTML = s.features.map(function (f) {
            return '<div><h4>' + esc(f.h) + '</h4><p>' + esc(f.p) + '</p></div>';
        }).join('');
        var cases = (s.cases || []).map(function (c) {
            return '<a class="sm-case" href="' + c.href + '" target="_blank" rel="noopener"><img src="' + c.img + '" alt="">' + esc(c.name) + ' &#8599;</a>';
        }).join('');
        if (s.crossSell) cases += '<button type="button" class="sm-case cross" data-sol="' + s.crossSell.slug + '">' + esc(s.crossSell.text) + ' &#8594;</button>';
        document.getElementById('smCases').innerHTML = cases;
        var primary = s.ctaHref
            ? '<a class="yx-btn yx-btn-ghost" href="' + s.ctaHref + '" target="_blank" rel="noopener">' + esc(s.ctaLabel) + ' &#8599;</a>'
            : '';
        document.getElementById('smCta').innerHTML =
            '<a class="yx-btn yx-btn-wa" href="' + WA + '" target="_blank" rel="noopener">Parler de mon projet</a>' + primary;
        lastFocus = document.activeElement;
        modal.hidden = false;
        modal.querySelector('.sol-modal-card').scrollTop = 0;
        modal.querySelector('.sol-modal-close').focus();
    }
    function closeSolution() {
        if (!modal || modal.hidden) return;
        modal.hidden = true;
        if (lastFocus) lastFocus.focus();
    }
    document.addEventListener('click', function (e) {
        var trigger = e.target.closest('[data-sol]');
        if (trigger) { e.preventDefault(); openSolution(trigger.dataset.sol); return; }
        if (e.target.closest('[data-close]')) closeSolution();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSolution(); });

    // Liens d'ancre vers les sections ajoutées : défilement doux, sans que le moteur ne les intercepte.
    document.querySelectorAll('.nav-x, [data-go]').forEach(function (link) {
        link.addEventListener('click', function (e) {
            var target = document.querySelector(link.getAttribute('href'));
            if (!target) return;
            e.preventDefault();
            window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 70, behavior: 'smooth' });
        });
    });

    // Barre de progression : 4 tirets pour la scène 3D, puis un par section, jusqu'au contact.
    var stage = document.querySelector('.scroll-stage');
    var STAGE_CUTS = [0, 0.2, 0.5, 0.78, 1];                      // calés sur les fenêtres des 4 chapitres
    var SECTIONS = ['#expertises', '#realisations', '#solutions', '#produits', '#engagements', '#contact'];
    var bar = document.createElement('div');
    bar.className = 'yx-progress';
    bar.setAttribute('aria-hidden', 'true');
    var count = STAGE_CUTS.length - 1 + SECTIONS.length;
    for (var k = 0; k < count; k++) bar.appendChild(document.createElement('span')).appendChild(document.createElement('i'));
    document.body.appendChild(bar);
    var dashes = bar.querySelectorAll('span');

    function ranges() {
        var vh = window.innerHeight, out = [];
        var stageMax = Math.max(1, (stage ? stage.offsetHeight : vh) - vh);
        for (var s = 0; s < STAGE_CUTS.length - 1; s++) out.push([STAGE_CUTS[s] * stageMax, STAGE_CUTS[s + 1] * stageMax]);
        var maxScroll = document.documentElement.scrollHeight - vh;
        var starts = SECTIONS.map(function (sel) {
            var el = document.querySelector(sel);
            return el ? Math.min(maxScroll, el.getBoundingClientRect().top + window.scrollY - vh * 0.5) : maxScroll;
        });
        starts[0] = stageMax;                                     // la première section prend le relais de la scène
        starts.forEach(function (start, i) { out.push([start, i + 1 < starts.length ? starts[i + 1] : maxScroll]); });
        return out;
    }
    var spans = ranges(), ticking = false;
    function paint() {
        ticking = false;
        var y = window.scrollY, current = -1;
        spans.forEach(function (r, i) {
            var f = r[1] > r[0] ? Math.min(1, Math.max(0, (y - r[0]) / (r[1] - r[0]))) : (y >= r[1] ? 1 : 0);
            dashes[i].firstChild.style.transform = 'scaleY(' + f.toFixed(3) + ')';
            if (f > 0 && f < 1) current = i;
        });
        dashes.forEach(function (d, i) { d.classList.toggle('is-current', i === current); });
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }, { passive: true });
    window.addEventListener('resize', function () { spans = ranges(); paint(); });
    window.addEventListener('load', function () { spans = ranges(); paint(); });
    paint();

    // Vidéo : son à la demande, lecture seulement quand elle est visible.
    var video = document.getElementById('yxVideo'), mute = document.getElementById('yxMute');
    if (video && mute) {
        mute.addEventListener('click', function () {
            video.muted = !video.muted;
            if (!video.muted) video.play();
            mute.querySelector('span').textContent = video.muted ? 'off' : 'on';
            mute.setAttribute('aria-label', video.muted ? 'Activer le son' : 'Couper le son');
        });
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (entries) {
                entries.forEach(function (en) { if (en.isIntersecting) video.play().catch(function () {}); else video.pause(); });
            }, { threshold: 0.25 }).observe(video);
        }
    }
    // Sélecteur de thème : clair par défaut, choix mémorisé, le moteur 3D suit via l'événement yan:theme.
    // Logos blancs illisibles sur fond clair : variante foncée en thème clair.
    var LIGHT_LOGOS = { 'fleur-dylang.png': L + 'fleur-dylang-bleu.png' };
    var swapLogos = function () {
        var light = document.documentElement.getAttribute('data-theme') !== 'dark';
        document.querySelectorAll('img').forEach(function (img) {
            var base = img.getAttribute('data-dark-src') || img.getAttribute('src') || '';
            var alt = LIGHT_LOGOS[base.split('/').pop()];
            if (!alt) return;
            img.setAttribute('data-dark-src', base);
            var want = light ? alt : base;
            if (img.getAttribute('src') !== want) img.setAttribute('src', want);
        });
    };
    swapLogos();
    window.addEventListener('yan:theme', swapLogos);
    var smCases = document.getElementById('smCases');
    if (smCases && 'MutationObserver' in window) new MutationObserver(swapLogos).observe(smCases, { childList: true });
    var themeBtn = document.getElementById('themeToggle');
    if (themeBtn) {
        var root = document.documentElement, animTimer;
        var syncThemeBtn = function () {
            var light = root.getAttribute('data-theme') !== 'dark';
            themeBtn.setAttribute('aria-pressed', light ? 'false' : 'true');
            themeBtn.setAttribute('aria-label', light ? 'Passer au thème sombre' : 'Passer au thème clair');
            themeBtn.title = light ? 'Thème sombre' : 'Thème clair';
        };
        syncThemeBtn();
        themeBtn.addEventListener('click', function () {
            var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            root.classList.add('theme-anim');
            clearTimeout(animTimer);
            animTimer = setTimeout(function () { root.classList.remove('theme-anim'); }, 600);
            root.setAttribute('data-theme', next);
            try { localStorage.setItem('yan-theme', next); } catch (e) {}
            syncThemeBtn();
            window.dispatchEvent(new CustomEvent('yan:theme', { detail: next }));
        });
    }
})();
