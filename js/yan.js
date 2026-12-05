// YAN AGENCY — comportements des sections ajoutées : bandeaux, solutions, vidéo, navigation.
(function () {
    'use strict';
    var WA = 'https://wa.me/261321926659?text=' + encodeURIComponent("Bonjour YAN AGENCY, je souhaite discuter d'un projet.");
    var L = './assets/';

    // API commune aux sections (maquette-3d/sections/*/script.js) : window.YAN
    //   YAN.wa             lien WhatsApp par défaut
    //   YAN.waLink(texte)  lien WhatsApp pré-rempli
    //   YAN.track(nom, données)  événement d'analyse (dataLayer / gtag / plausible si présents)
    //   YAN.openSolution(slug), YAN.closeSolution(), YAN.solutions, YAN.esc(texte)
    //   YAN.scrollTo(cible)  défilement doux vers un sélecteur ou un élément (sous l'en-tête)
    var YAN = window.YAN = window.YAN || {};
    YAN.phone = '261321926659';
    YAN.wa = WA;
    YAN.waLink = function (text) { return 'https://wa.me/' + YAN.phone + '?text=' + encodeURIComponent(text || "Bonjour YAN AGENCY, je souhaite discuter d'un projet."); };
    YAN.track = function (name, data) {
        var payload = data || {};
        try {
            window.dataLayer = window.dataLayer || [];
            window.dataLayer.push(Object.assign({ event: name }, payload));
            if (typeof window.gtag === 'function') window.gtag('event', name, payload);
            if (typeof window.plausible === 'function') window.plausible(name, { props: payload });
        } catch (e) { /* l'analyse ne doit jamais casser la page */ }
    };
    YAN.scrollTo = function (target) {
        var el = typeof target === 'string' ? document.querySelector(target) : target;
        if (!el) return;
        var header = document.querySelector('.main-header');
        var offset = header ? header.getBoundingClientRect().height + 12 : 70;
        window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset, behavior: 'smooth' });
    };
    // Tout lien WhatsApp cliqué est compté.
    document.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href*="wa.me/"]');
        if (a) YAN.track('whatsapp_click', { from: a.getAttribute('data-from') || (a.closest('[id]') || {}).id || '' });
    }, true);

    // Fiches des offres (modale). Rédaction orientée bénéfice client ; les délais, l'accompagnement
    // et les langues de l'agence sont portés par d'autres sections (voir maquette-3d/sections/BRIEF.md).
    var SOLUTIONS = [
        {
            slug: 'site-web-madagascar', cat: 'Site web', title: 'Site vitrine',
            summary: "Un site à votre image qui donne envie de vous appeler, de vous écrire ou de commander, dès la première visite.",
            lead: "Votre site est souvent le premier contact avec vos clients. Le vôtre charge vite, même avec une connexion faible, se lit sans effort sur téléphone et mène chaque visiteur vers une action claire\u00a0: vous appeler, vous écrire ou commander.",
            features: [
                { h: 'Un design qui vous ressemble', p: "Couleurs, structure et textes sont construits pour votre activité, jamais à partir d'un thème générique." },
                { h: 'Parfait sur téléphone', p: "La plupart de vos visiteurs arrivent depuis leur mobile\u00a0: chaque page est d'abord pensée et testée pour eux." },
                { h: 'Un contact en un geste', p: "Appel, WhatsApp ou formulaire\u00a0: le bon bouton se trouve là où votre visiteur se décide." },
                { h: 'Référencement inclus', p: "Structure propre, titres et descriptions travaillés pour aider Google à vous trouver dès le lancement." }
            ],
            cases: [
                { name: 'Akomba Kite', img: L + 'realisations-akonba-kite.png', href: 'https://www.kitesurfnosybe.com/fr' },
                { name: 'Nosy Mitsio', img: L + 'realisations-nosy-mitsio.png', href: 'https://www.nosymitsio.com' }
            ],
            crossSell: { text: 'Vendre aussi en ligne', slug: 'boutique-en-ligne' }
        },
        {
            slug: 'site-hotel', cat: 'Site web', title: 'Site hôtelier',
            summary: "Des chambres qui donnent envie et un chemin direct jusqu'à la réservation.",
            lead: "Vos futurs clients comparent plusieurs établissements en quelques minutes. Des visuels soignés, une offre claire et un contact immédiat font la différence entre une réservation et un onglet fermé.",
            features: [
                { h: 'Vos chambres mises en valeur', p: "Galeries et descriptions pensées pour donner envie de réserver, pas seulement pour montrer." },
                { h: 'Réserver sans détour', p: "Le voyageur vous écrit sur WhatsApp ou par formulaire. Le site peut ensuite accueillir un moteur de réservation complet avec Lemon." },
                { h: 'Bilingue dès le lancement', p: "Vos pages existent en français et en anglais\u00a0: les voyageurs étrangers réservent dans leur langue." }
            ],
            cases: [
                { name: "Hôtel Fleur d'Ylang", img: L + 'realisations-fleur-dylang.png', href: 'https://www.hotelfleurdylang-nosybe.com/home' },
                { name: 'VaoVao Hotel', img: L + 'realisations-vaovao-hotel-sombre.png', href: 'https://www.vaovaohotel.com' },
                { name: 'Villa Telococo', img: L + 'realisations-villa-telococo-sombre.png', href: 'https://villatelococo.com' }
            ],
            crossSell: { text: "Gérer aussi l'hôtel avec Lemon", slug: 'lemon' }
        },
        {
            slug: 'boutique-en-ligne', cat: 'Site web', title: 'Boutique en ligne',
            summary: "Vos produits commandés en quelques clics, sur le site ou par WhatsApp, et chaque commande suivie au même endroit.",
            lead: "Vendre en ligne, c'est gérer plusieurs canaux de commande, des livraisons et un catalogue qui bouge vite. Votre boutique s'adapte à votre façon de vendre, pas l'inverse.",
            features: [
                { h: 'Commande sur le site ou par WhatsApp', p: "Votre client choisit son canal, vous suivez toutes les commandes au même endroit." },
                { h: 'Un catalogue facile à tenir', p: "Des centaines de références classées par catégorie, que vous mettez à jour simplement." },
                { h: 'Délais de livraison affichés', p: "Votre client sait à quoi s'attendre avant d'acheter\u00a0: c'est là que la confiance se gagne." }
            ],
            cases: [
                { name: 'Maxi Market', img: L + 'realisations-maxi-market.png', href: 'https://maximarket.mg/fr' },
                { name: "Bat'Store", img: L + 'realisations-bat-store.png', href: 'https://bat-store.com' }
            ],
            crossSell: { text: 'Gérer caisse et stock avec Orbit', slug: 'orbit' }
        },
        {
            // Rédigée uniquement à partir du fait autorisé : plans 2D transformés en visite 3D en 48 h.
            slug: 'tany3d', cat: 'Visite 3D', title: 'Tany 3D',
            summary: "Vos plans 2D deviennent une visite 3D en 48 h\u00a0: vos clients découvrent le lieu avant même qu'il existe.",
            lead: "Sur un plan 2D, vos clients voient des traits. Dans une visite 3D, ils voient un lieu. Tany 3D transforme vos plans en visite 3D\u00a0: vos clients s'y promènent et s'y projettent avant même le début des travaux.",
            features: [
                { h: 'Vos plans 2D suffisent', p: "Vous partez des plans que vous avez déjà\u00a0: ils deviennent une visite 3D." },
                { h: "Une visite plutôt qu'un plan", p: "Vos clients parcourent le lieu et s'y projettent bien plus facilement que sur un plan à plat." },
                { h: 'Prête en 48 h', p: "Entre vos plans et la visite 3D\u00a0: 48 h. Vous présentez votre projet sans attendre." }
            ],
            crossSell: { text: 'Présenter vos projets sur un site vitrine', slug: 'site-web-madagascar' },
            ctaLabel: 'Voir le site Tany 3D', ctaHref: 'https://tany3d.web.app'
        },
        {
            slug: 'lemon', cat: 'Logiciel hôtelier', title: 'Lemon',
            summary: "Tout votre hôtel dans une seule application\u00a0: réservations, chambres, restaurant et factures.",
            lead: "Fini le tableur pour les réservations, le carnet pour le ménage et l'application à part pour la caisse du restaurant. Lemon réunit toute la gestion de votre hôtel au même endroit, sur iOS, Android, Web et Windows.",
            features: [
                { h: 'Réservations et disponibilités', p: "Calendrier en temps réel, devis multi-chambres en PDF, réservations de groupe." },
                { h: 'Booking.com et Expedia synchronisés (option)', p: "En option, 100 000 Ar par mois. Créations, modifications et annulations se mettent à jour automatiquement toutes les 10 minutes via Channex (gestionnaire de canaux), sans ressaisie." },
                { h: 'Factures et comptabilité', p: "Numérotation automatique, rapports journaliers, mensuels et annuels, suivi de trésorerie." },
                { h: 'Tous vos messages au même endroit', p: "WhatsApp, Gmail, Booking, Airbnb et TripAdvisor dans une seule boîte, reliée à chaque réservation." },
                { h: 'Yara, votre assistante IA', p: "Elle répond sur les chambres, ajoute des charges et gère arrivées et départs (check-in, check-out), en langage courant." },
                { h: 'Le restaurant intégré', p: "Caisse, plan de salle, paiements multiples et rapports du jour, reliés à la même comptabilité." }
            ],
            crossSell: { text: 'Ajouter un site hôtelier', slug: 'site-hotel' },
            ctaLabel: 'Voir la page Lemon', ctaHref: './lemon.html'
        },
        {
            slug: 'orbit', cat: 'Caisse et gestion', title: 'Orbit',
            summary: "Caisse, stock, comptabilité, personnel et clients\u00a0: votre commerce piloté avec l'aide de l'IA.",
            lead: "Pensé pour les commerces et les PME\u00a0: une caisse rapide au comptoir, une vision claire de votre stock et de votre trésorerie, et une IA qui répond à vos questions au lieu de vous faire fouiller des rapports.",
            features: [
                { h: 'Une caisse pensée pour la vitesse', p: "Produits favoris, choix du client, stock mis à jour à chaque vente, tickets numérotés sans doublon." },
                { h: 'Stock sous contrôle', p: "Un seuil minimum par produit et une alerte IA chaque jour, avant la rupture." },
                { h: 'Comptabilité et trésorerie', p: "Rapprochement bancaire, prévisionnel, échéances fournisseurs et relances automatiques." },
                { h: "Factures scannées par l'IA", p: "Une photo de facture devient une écriture comptable, rapprochée de votre catalogue." },
                { h: 'Un assistant qui vous répond', p: "Chiffre d'affaires, dépenses ou stock\u00a0: posez la question à l'oral ou à l'écrit." },
                { h: 'Clients et fournisseurs', p: "Historique complet et classement automatique\u00a0: VIP, fidèle, nouveau, inactif." }
            ],
            crossSell: { text: 'Vendre aussi en ligne', slug: 'boutique-en-ligne' },
            ctaLabel: 'Voir le site Orbit', ctaHref: 'https://orbit-ia-site.web.app'
        },
        {
            slug: 'mahay-ia', cat: 'Formation', title: 'Mahay IA',
            summary: "Apprenez à utiliser l'IA dans votre travail\u00a0: 123 leçons en français, sans prérequis technique.",
            lead: "123 leçons réparties en 15 modules, en français et sans jargon, pour les indépendants, coachs et salariés qui veulent des outils concrets plutôt qu'un cours théorique.",
            features: [
                { h: '123 leçons, 15 modules', p: "ChatGPT et l'art de bien formuler ses demandes (prompt engineering), Leonardo AI, ElevenLabs, Suno, n8n, Vibe Coding et un module complet sur Claude Code." },
                { h: 'Pensé pour débuter', p: "Un langage clair, pour celles et ceux qui découvrent l'IA." },
                { h: 'Accès à vie', p: "Un paiement unique, sans abonnement." },
                { h: 'Votre espace de formation', p: "Espace membre, navigation par module et suivi de votre progression." }
            ],
            crossSell: { text: "Passer à l'action\u00a0: automatisation IA", slug: 'automatisation' },
            ctaLabel: 'Voir Mahay IA', ctaHref: 'https://mahay-ia--mahay-ia.us-central1.hosted.app'
        },
        {
            slug: 'jarvis', cat: 'Employé IA', title: 'Jarvis',
            summary: "Un employé IA qui traite vos e-mails, relance vos clients et avance sur l'administratif, en continu.",
            lead: "Jarvis n'attend pas qu'on lui parle\u00a0: il prend en charge les tâches répétitives pendant que vous vous concentrez sur votre métier. Il est connecté à vos outils, garde en mémoire le contexte de votre activité et fonctionne avec Claude, l'IA d'Anthropic.",
            features: [
                { h: 'Vos e-mails traités', p: "Tri, réponses et suivi des prospects, directement dans votre boîte de réception." },
                { h: 'Les relances, sans y penser', p: "Devis, factures, clients à recontacter\u00a0: Jarvis relance sans qu'on le lui demande." },
                { h: 'Il agit dans vos outils', p: "Gmail, Drive, fichier clients (CRM), WhatsApp\u00a0: il passe à l'action, au-delà de simples réponses." },
                { h: 'Il se souvient', p: "Il garde le contexte de votre activité d'une conversation à l'autre." },
                { h: 'Vous gardez la main', p: "Toute action visible de l'extérieur attend votre validation avant envoi." },
                { h: 'Vos données à part', p: "Chaque client a sa propre configuration et ses propres données, jamais mutualisées." }
            ],
            crossSell: { text: 'Automatiser un autre processus', slug: 'automatisation' },
            ctaLabel: 'Voir le site Jarvis', ctaHref: 'https://jarvis-ios.web.app'
        },
        {
            slug: 'reseaux-sociaux', cat: 'Se faire connaître', title: 'Gestion des réseaux sociaux',
            summary: "Vos pages animées avec régularité, pour que vos clients pensent à vous au bon moment.",
            lead: "Vos clients passent chaque jour du temps sur Facebook, Instagram ou TikTok. Nous faisons vivre vos pages avec régularité, dans votre style, pour que votre activité reste visible et inspire confiance.",
            features: [
                { h: 'Un calendrier de publications', p: "Les sujets sont prévus à l'avance avec vous\u00a0: plus de pages qui restent silencieuses pendant des semaines." },
                { h: 'Des visuels et des textes soignés', p: "Chaque publication est préparée pour donner envie et rester fidèle à votre image." },
                { h: 'Une communauté suivie', p: "Commentaires et messages ne restent pas sans réponse\u00a0: chaque échange peut devenir un client." },
                { h: 'Des résultats lisibles', p: "Vous voyez ce qui fonctionne et nous ajustons le contenu en conséquence." }
            ],
            crossSell: { text: 'Toucher plus de monde\u00a0: campagnes publicitaires', slug: 'publicite' }
        },
        {
            slug: 'publicite', cat: 'Se faire connaître', title: 'Campagnes publicitaires',
            summary: "Des annonces ciblées sur les réseaux sociaux et Google, avec un budget que vous maîtrisez.",
            lead: "La publicité en ligne montre votre offre aux personnes qui ont le plus de chances d'acheter\u00a0: par lieu, par âge, par centre d'intérêt. Nous préparons, lançons et suivons vos campagnes pour que chaque dépense ait un but.",
            features: [
                { h: 'Un ciblage précis', p: "Vos annonces s'affichent auprès des personnes susceptibles de devenir vos clients, pas au hasard." },
                { h: 'Facebook, Instagram et Google', p: "Les plateformes sont choisies selon votre activité et l'endroit où se trouvent vos clients." },
                { h: 'Un budget maîtrisé', p: "Vous fixez le montant\u00a0: nous le répartissons et l'ajustons selon les résultats." },
                { h: 'Des résultats suivis', p: "Clics, demandes, réservations\u00a0: vous savez ce que vos campagnes rapportent." }
            ],
            crossSell: { text: 'Un site prêt à convertir vos visiteurs', slug: 'site-web-madagascar' }
        },
        {
            slug: 'community-management', cat: 'Community management', title: 'Gestion de vos réseaux sociaux',
            summary: "Votre page Facebook animée chaque semaine, vos messages traités et vos résultats suivis.",
            lead: "Une page qui ne publie plus donne l'impression d'une activité à l'arrêt. Nous prenons en charge votre page Facebook (et Instagram si vous le souhaitez) : publications régulières, réponses aux messages et suivi des résultats, pour que vos clients vous voient vivant et disponible.",
            features: [
                { h: '3 à 5 publications par semaine', p: "Sujets prévus avec vous, visuels et textes préparés à votre image, publiés aux bons horaires." },
                { h: 'Des messages qui ne restent pas sans réponse', p: "Messages et commentaires traités rapidement : chaque question peut devenir une réservation ou une vente." },
                { h: 'Audiences et performances suivies', p: "Abonnés, portée, interactions : un point régulier vous montre ce qui fonctionne, et nous ajustons." },
                { h: 'Une image cohérente', p: "Ton, couleurs et rythme restent les mêmes d'une publication à l'autre, sur toutes vos pages." }
            ],
            crossSell: { text: 'Toucher plus de monde : Facebook Ads et Google Ads', slug: 'publicite' }
        },
        {
            slug: 'plateformes-ota', cat: 'Community management', title: 'Booking, Airbnb, Tripadvisor et OTA',
            summary: "Vos comptes créés et tenus sur les plateformes de réservation, pour remplir vos chambres et vos activités.",
            lead: "Les voyageurs réservent sur Booking.com, Airbnb ou Expedia et choisissent après avoir lu Tripadvisor. Nous créons vos comptes sur ces plateformes (OTA), soignons vos annonces et les tenons à jour, pour que vous soyez trouvé et choisi.",
            features: [
                { h: 'Création de vos comptes', p: "Booking.com, Airbnb, Tripadvisor, Expedia, Agoda, Google Hôtels : nous ouvrons et configurons les comptes utiles à votre activité." },
                { h: 'Des annonces qui donnent envie', p: "Photos, descriptions, équipements et conditions rédigés pour rassurer et déclencher la réservation." },
                { h: 'Tarifs et calendriers à jour', p: "Disponibilités et prix suivis pour éviter les doubles réservations et les nuits vides." },
                { h: 'Avis et messages suivis', p: "Réponses aux voyageurs et aux avis, pour une note qui inspire confiance." }
            ],
            crossSell: { text: 'Tout gérer au même endroit : Lemon, synchronisé avec Booking.com', slug: 'lemon' }
        },
        {
            slug: 'emailing', cat: 'Se faire connaître', title: 'E-mails marketing',
            summary: "Newsletters, offres et relances envoyées au bon moment pour faire revenir vos clients.",
            lead: "Vos anciens clients sont vos meilleurs futurs clients. Avec des e-mails bien pensés, vous leur rappelez votre existence, partagez vos nouveautés et déclenchez de nouvelles ventes, sans y passer vos soirées.",
            features: [
                { h: 'Des newsletters qui se lisent', p: "Un contenu court, utile et à votre image, envoyé régulièrement." },
                { h: 'Des relances automatiques', p: "Panier abandonné, devis sans réponse, anniversaire d'un client\u00a0: le bon message part au bon moment." },
                { h: 'Votre fichier clients valorisé', p: "Les contacts que vous avez déjà deviennent une source régulière de ventes." },
                { h: 'Des envois mesurés', p: "Ouvertures et clics suivis, pour améliorer chaque envoi." }
            ],
            crossSell: { text: 'Automatiser vos autres tâches', slug: 'automatisation' }
        },
        {
            slug: 'automatisation', cat: 'Sur mesure', title: 'Automatisation IA',
            summary: "Vos tâches répétitives automatisées\u00a0: moins de saisie, moins d'erreurs, plus de temps pour vos clients.",
            lead: "Relances clients, scan de factures, réponses automatiques, synchronisation entre vos outils\u00a0: les briques qui font tourner Lemon et Orbit s'adaptent à votre organisation, même sans logiciel complet.",
            features: [
                { h: 'Un assistant IA qui connaît vos données', p: "Il répond en langage courant à partir de vos propres informations." },
                { h: 'Vos outils enfin connectés', p: "WhatsApp, Gmail, tableurs, plateformes de réservation\u00a0: fini la ressaisie." },
                { h: 'Des automatisations concrètes', p: "Relances de paiement, alertes de stock, création de documents\u00a0: le travail répétitif se fait sans vous." }
            ],
            crossSell: { text: 'Un employé IA prêt à travailler\u00a0: Jarvis', slug: 'jarvis' }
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

    // Modale : fiche d'une offre. Bouton principal WhatsApp pré-rempli avec le nom de l'offre,
    // bouton secondaire vers le configurateur (#projet), lien vers le site du produit s'il existe.
    var modal = document.getElementById('solModal');
    var lastFocus = null;
    var opener = null;   // bouton [data-sol] cliqué : Safari ne donne pas le focus à un bouton cliqué
    // Priorité transmise au configurateur par « Lancer mon projet » (indice doux, voir configurateur/script.js).
    var SOL_DOOR = {
        'site-web-madagascar': 'attirer', 'site-hotel': 'attirer', 'boutique-en-ligne': 'attirer', 'tany3d': 'attirer',
        'lemon': 'gerer', 'orbit': 'gerer',
        'jarvis': 'temps', 'automatisation': 'temps',
        'community-management': 'community', 'plateformes-ota': 'community'
    };
    var WA_SVG = '<svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M16 3C9.38 3 4 8.37 4 15c0 2.34.64 4.53 1.75 6.41L4 29l7.78-1.7A11.94 11.94 0 0 0 16 27c6.63 0 12-5.37 12-12S22.63 3 16 3zm0 21.8c-1.98 0-3.83-.55-5.41-1.5l-.39-.23-4.62 1.01 1-4.5-.25-.4A9.77 9.77 0 0 1 5.2 15C5.2 9.04 10.05 4.2 16 4.2S26.8 9.04 26.8 15 21.96 24.8 16 24.8zm5.98-8.13c-.33-.16-1.93-.95-2.23-1.06-.3-.11-.52-.16-.74.16-.22.33-.85 1.06-1.04 1.27-.19.22-.38.24-.71.08-.33-.16-1.38-.51-2.63-1.63-.97-.87-1.63-1.94-1.82-2.27-.19-.33-.02-.5.14-.67.14-.14.33-.38.49-.57.16-.19.22-.33.33-.55.11-.22.05-.41-.03-.57-.08-.16-.74-1.78-1.01-2.44-.27-.64-.54-.55-.74-.56h-.63c-.22 0-.57.08-.87.41-.3.33-1.14 1.11-1.14 2.72s1.17 3.15 1.33 3.37c.16.22 2.3 3.51 5.57 4.92.78.34 1.39.54 1.86.69.78.25 1.49.21 2.05.13.63-.09 1.93-.79 2.2-1.55.27-.76.27-1.41.19-1.55-.08-.14-.3-.22-.63-.38z"/></svg>';
    function openSolution(slug) {
        var s = SOLUTIONS.find(function (x) { return x.slug === slug; });
        var from = opener;
        opener = null;
        if (!s || !modal) return;
        if (modal.hidden) lastFocus = from || document.activeElement;   // une fiche ouverte depuis une autre garde le déclencheur d'origine
        var fromProjet = !!(lastFocus && lastFocus.closest && lastFocus.closest('#projet'));
        // Logos légers ; variante du thème clair choisie dès le rendu (un seul téléchargement),
        // data-dark-src permet à swapLogos de suivre les changements de thème (paires dans LIGHT_LOGOS).
        var light = document.documentElement.getAttribute('data-theme') !== 'dark';
        document.getElementById('smCat').textContent = s.cat;
        document.getElementById('smTitle').textContent = s.title;
        document.getElementById('smLead').textContent = s.lead;
        document.getElementById('smFeats').innerHTML = s.features.map(function (f) {
            return '<div><h4>' + esc(f.h) + '</h4><p>' + esc(f.p) + '</p></div>';
        }).join('');
        var cases = (s.cases || []).map(function (c) {
            var src = light ? (LIGHT_LOGOS[c.img.split('/').pop()] || c.img) : c.img;
            return '<a class="sm-case of-sm-case" href="' + c.href + '" target="_blank" rel="noopener"><img class="of-sm-logo" src="' + src + '" data-dark-src="' + c.img + '" alt="">' + esc(c.name) +
                ' <span aria-hidden="true">&#8599;</span><span class="of-sr"> (nouvel onglet)</span></a>';
        }).join('');
        if (cases) cases = '<p class="of-sm-label">Déjà en ligne</p>' + cases;
        if (s.crossSell) cases += '<button type="button" class="sm-case of-sm-case cross" data-sol="' + s.crossSell.slug + '">' + esc(s.crossSell.text) + ' <span aria-hidden="true">&#8594;</span></button>';
        document.getElementById('smCases').innerHTML = cases;
        var wa = YAN.waLink("Bonjour YAN AGENCY, je souhaite parler de l'offre « " + s.title + " ».");
        var internal = s.ctaHref && s.ctaHref.indexOf('./') === 0;
        var site = !s.ctaHref ? '' : internal
            ? '<a class="yx-link of-sm-site" href="' + s.ctaHref + '">' + esc(s.ctaLabel) + ' <span aria-hidden="true">&#8594;</span></a>'
            : '<a class="yx-link of-sm-site" href="' + s.ctaHref + '" target="_blank" rel="noopener">' + esc(s.ctaLabel) +
              ' <span aria-hidden="true">&#8599;</span><span class="of-sr"> (nouvel onglet)</span></a>';
        // Ouverte depuis le configurateur : le visiteur y est déjà, pas de « Lancer mon projet ».
        var door = SOL_DOOR[s.slug];
        var go = fromProjet ? '' :
            '<a class="yx-btn yx-btn-ghost of-sm-btn sm-go" href="#projet" data-slug="' + s.slug + '"' + (door ? ' data-door="' + door + '"' : '') + '>Lancer mon projet <span aria-hidden="true">&#8594;</span></a>';
        document.getElementById('smCta').innerHTML =
            '<a class="yx-btn yx-btn-wa of-sm-btn" href="' + esc(wa) + '" target="_blank" rel="noopener" data-from="solution-' + s.slug + '">' + WA_SVG + 'Parler de ce projet<span class="of-sr"> (WhatsApp, nouvel onglet)</span></a>' +
            go + site;
        modal.hidden = false;
        document.documentElement.classList.add('of-modal-open');   // la page ne défile plus derrière la fiche
        modal.querySelector('.sol-modal-card').scrollTop = 0;
        modal.querySelector('.sol-modal-close').focus();
    }
    // « Lancer mon projet » : ferme la fiche puis descend au configurateur (ou au contact à défaut).
    document.addEventListener('click', function (e) {
        var go = e.target.closest && e.target.closest('.sm-go');
        if (!go) return;
        e.preventDefault();
        var target = document.querySelector('#projet') || document.querySelector('#contact');
        YAN.track('cta_click', { id: 'solution-' + (go.getAttribute('data-slug') || '') + '-projet' });
        lastFocus = null;
        closeSolution();
        if (!target) return;
        YAN.scrollTo(target);
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        try { target.focus({ preventScroll: true }); } catch (err) { /* navigateur ancien : le défilement suffit */ }
    });
    // Le focus reste dans la fiche tant qu'elle est ouverte (Tab / Maj+Tab bouclent).
    if (modal) modal.addEventListener('keydown', function (e) {
        if (e.key !== 'Tab') return;
        var items = Array.prototype.filter.call(modal.querySelectorAll('a[href], button:not([disabled])'), function (el) { return el.offsetParent !== null; });
        if (!items.length) return;
        var first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    YAN.openSolution = function (slug) { YAN.track('solution_open', { slug: slug }); openSolution(slug); };
    YAN.solutions = SOLUTIONS;
    YAN.esc = esc;
    function closeSolution() {
        if (!modal || modal.hidden) return;
        modal.hidden = true;
        document.documentElement.classList.remove('of-modal-open');
        if (lastFocus) lastFocus.focus();
    }
    document.addEventListener('click', function (e) {
        var trigger = e.target.closest('[data-sol]');
        if (trigger) { e.preventDefault(); if (modal && modal.hidden) opener = trigger; YAN.openSolution(trigger.dataset.sol); return; }
        if (e.target.closest('[data-close]')) closeSolution();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSolution(); });
    YAN.closeSolution = closeSolution;

    // Liens d'ancre vers les sections (.nav-x ou [data-go]) : défilement doux, délégué pour
    // couvrir aussi les liens créés plus tard par les sections.
    document.addEventListener('click', function (e) {
        var link = e.target.closest && e.target.closest('a.nav-x, a[data-go]');
        if (!link) return;
        var href = link.getAttribute('href') || '';
        if (href.charAt(0) !== '#' || href.length < 2) return;
        var target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        YAN.scrollTo(target);
    });

    // Barre de progression : 4 tirets pour la scène 3D, puis un par section, jusqu'au contact.
    var stage = document.querySelector('.scroll-stage');
    var STAGE_CUTS = [0, 0.21, 0.49, 0.76, 1];                      // calés sur les fenêtres des 4 chapitres
    var SECTIONS = Array.prototype.map.call(document.querySelectorAll('#yx > section[id]'), function (s) { return '#' + s.id; }).concat('#contact');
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
    // Clé : logo écrit dans le HTML (version thème sombre) ; valeur : variante affichée en thème clair.
    // tany3d-light.png (lettres éclaircies) est la version sombre écrite dans #offres ; le thème clair reprend tany3d.png.
    var LIGHT_LOGOS = {
        'fleur-dylang.png': L + 'fleur-dylang-bleu.png',
        'jarvis.png': L + 'jarvis-dark.png',
        'lemon.png': L + 'lemon-dark.png',
        'orbit.png': L + 'orbit-dark.png',
        'tany3d-light.png': L + 'tany3d.png',
        // Logos allégés : carte Orbit de #offres, vignettes « Déjà en ligne » des fiches (openSolution).
        'offres-orbit.png': L + 'offres-orbit-clair.png',
        'realisations-akonba-kite.png': L + 'realisations-akonba-kite-clair.png',
        'realisations-fleur-dylang.png': L + 'realisations-fleur-dylang-clair.png',
        'realisations-vaovao-hotel-sombre.png': L + 'realisations-vaovao-hotel.png',
        'realisations-villa-telococo-sombre.png': L + 'realisations-villa-telococo.png'
    };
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
            try { localStorage.setItem('yan-theme-or', next); } catch (e) {}
            syncThemeBtn();
            window.dispatchEvent(new CustomEvent('yan:theme', { detail: next }));
        });
    }
})();
