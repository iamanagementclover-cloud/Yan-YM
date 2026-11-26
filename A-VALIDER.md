# À valider par le propriétaire du site

Synthèse des fichiers `A-VALIDER.md` de chaque section (`maquette-3d/sections/<nom>/A-VALIDER.md`), qui gardent le détail et le texte exact de chaque phrase. Rien de ce qui suit n'a été inventé : ce sont des promesses ou des données à confirmer, corriger ou retirer.

## Les 5 décisions les plus importantes

| # | Décision | Ce qu'il faut trancher | Où |
|---|---|---|---|
| 1 | Témoignages clients | Le bloc « Ce qu'ils en disent » est prêt mais masqué. Recueillir 2 ou 3 vraies citations avec l'accord écrit des clients (texte exact, nom affiché, fonction), puis les ajouter dans `TESTIMONIALS`. | [Réalisations](maquette-3d/sections/realisations/A-VALIDER.md) |
| 2 | Prix | Aucun prix n'est affiché. La FAQ promet « un devis détaillé qui explique chaque poste » et « sans frais cachés » : confirmer, et décider si l'on affiche un ordre de prix (par exemple « à partir de »). | [FAQ](maquette-3d/sections/faq/A-VALIDER.md) |
| 3 | Propriété du site | La FAQ affirme : « une fois le projet réglé, votre site, votre nom de domaine et vos contenus sont à vous » et « libre de changer de prestataire, sans rien perdre ». Confirmer (code source remis ? domaine au nom du client ?) et préciser le modèle des logiciels maison (abonnement, licence, données). | [FAQ](maquette-3d/sections/faq/A-VALIDER.md) |
| 4 | Nom de domaine et e-mail pro | Le site vit sur `yanagency.web.app` et l'adresse de contact est `ia.management.clover@gmail.com`. Décider d'un nom de domaine propre et d'une adresse pro (par exemple `contact@…`) : elle s'afficherait au contact, dans le pied de page, la modale Confidentialité et les données structurées. | Contact, `site.json`, `apply_to_site.py` |
| 5 | Textes de l'À propos | Le message de Yan est écrit à la première personne (conviction, interlocuteur unique, « rien ne se fait sans votre validation », « vous gardez la main, je m'occupe du reste ») et les 3 valeurs (Clarté, Proximité, Exigence) sont une proposition. Relire et corriger le ton. | [À propos](maquette-3d/sections/apropos/A-VALIDER.md) |

## Accueil : chapitres 3D

Détail : [chapters/A-VALIDER.md](maquette-3d/sections/chapters/A-VALIDER.md)

- Le 3e chiffre « 10 secteurs d'activité accompagnés » est masqué : le réafficher seulement si ces 10 secteurs ont réellement été servis.
- Porte 2 « Ventes, stock et réservations suivis sans rien ressaisir » : promesse sur les logiciels de gestion à confirmer.
- Porte 3 « Les tâches qui reviennent chaque jour avancent sans vous » : promesse sur les automatisations à confirmer.
- Chapitre 4 « Hôtels, agences de voyage, commerces : nous avons déjà mis leurs projets en ligne » : s'appuie sur les 8 sites clients, à confirmer.
- Libellé « logiciels développés en interne » (reformulation de « 5 logiciels conçus par l'agence ») : à confirmer.
- Ajout récent : le texte d'accueil promet « faisons connaître votre activité sur les réseaux » et la porte 1 cite « réseaux sociaux et publicité » : voir l'offre marketing ci-dessous.

## Offres

Détail : [offres/A-VALIDER.md](maquette-3d/sections/offres/A-VALIDER.md)

- « Référencement inclus » dans chaque site vitrine : à confirmer.
- « Votre site charge vite, même avec une connexion faible » : promesse tenue sur tous les projets ?
- Site hôtelier « bilingue dès le lancement » (français et anglais inclus d'office) : à confirmer.
- Site hôtelier « évolutif avec Lemon » : toujours d'actualité ?
- Boutique en ligne « des centaines de références classées par catégorie » : à garder ?
- Tany 3D : public visé (architecture, immobilier), délai de 48 h et « vos plans 2D suffisent » (aucun autre document demandé) à confirmer.
- Mahay IA « accès à vie » et « paiement unique, sans abonnement » : toujours le modèle de vente ?
- Jarvis « vous validez avant chaque envoi » et « vos données à part » : à confirmer.
- Lemon : synchronisation Booking.com et Expedia toutes les 10 minutes via Channex, fréquence exacte ?
- Nouvelle porte « Se faire connaître » : réseaux sociaux (Facebook, Instagram, TikTok), publicité (réseaux sociaux et Google), e-mails marketing. Ces services ne figurent pas dans les faits autorisés du brief : confirmer chaque service, chaque plateforme et les promesses « budget maîtrisé », « résultats suivis », « réponses aux messages ».
- Les visuels des 3 cartes marketing sont des illustrations génériques (`assets/offres-*.svg`) : à remplacer par de vraies captures si possible.
- Variantes de logos pour le thème clair (Jarvis, Lemon, Orbit, Tany 3D) : valider le rendu.

## Réalisations

Détail : [realisations/A-VALIDER.md](maquette-3d/sections/realisations/A-VALIDER.md)

- Témoignages : voir la décision n° 1.
- Accord de chacun des 8 clients pour apparaître comme référence (capture de son site et logo).
- VaoVao Hotel : le site permet-il de réserver ou de demander une réservation ?
- Bat'Store : la commande en ligne est-elle bien active ?
- Phrases qualitatives des cartes (Fleur d'Ylang, Nosy Mitsio, Villa Telococo, Immersion Evasion) : à relire.
- Captures `assets/shots/*.jpg` : à refaire si un site client a changé.
- Logos retouchés pour chaque thème (VaoVao, Akomba Kite, Villa Telococo, Fleur d'Ylang) : à faire valider par les clients attentifs à leur charte.

## Calculateur

Détail : [calculateur/A-VALIDER.md](maquette-3d/sections/calculateur/A-VALIDER.md)

- Durées ajoutées par chaque tâche (e-mails 3 h, relances 2 h, factures 3 h, réservations 3 h, stock 2 h) : ordres de grandeur à confirmer.
- Part automatisable par défaut à 30 % : quelle valeur de départ retenir ?
- Coût horaire par défaut : 20 € ou 20 $, 25 000 Ar : cohérent avec vos clients ?
- Devise en ariary détectée automatiquement pour les visiteurs à Madagascar : à garder ?
- Mention « Estimation indicative, à affiner ensemble lors du premier échange » et texte du message WhatsApp pré-rempli : à valider.

## Méthode

Détail : [methode/A-VALIDER.md](maquette-3d/sections/methode/A-VALIDER.md)

- Calendrier jour par jour (J1 échange, J2-J3 cadrage et maquette, J4-J12 développement, J13 tests, J14 mise en ligne) : réaliste pour chaque site vitrine ?
- J1 « un plan d'action à la mesure de vos moyens » : le client le reçoit-il vraiment dès le premier échange ?
- J2-J3 « une maquette, que vous validez avant tout développement » : toujours livrée ? Combien d'allers-retours inclus ? Effet d'une validation tardive sur le délai ?
- J13 tests de vitesse et vérification du référencement sur chaque site : à confirmer (sans promettre de position sur Google).
- J14 : nom de domaine et hébergement gérés par l'agence pour la mise en ligne ?
- « Après » : ajustements et nouvelles fonctions inclus ou facturés ?

## À propos

Détail : [apropos/A-VALIDER.md](maquette-3d/sections/apropos/A-VALIDER.md)

- Message de Yan et valeurs : voir la décision n° 5.
- « Rien ne se fait sans votre validation » : chaque étape est-elle validée par le client ?
- « Des outils fiables » (carte Exigence) : formulation générale, pas une garantie, à confirmer.
- Description texte de la vidéo (logos en néon, Yan qui salue) : fidèle à la vidéo ?
- Bande son de la vidéo : si elle contient de la parole, fournir le texte pour créer des sous-titres.

## Configurateur

Détail : [configurateur/A-VALIDER.md](maquette-3d/sections/configurateur/A-VALIDER.md)

- « Sans engagement : vous décidez après le premier échange » : à confirmer.
- Rôle « fondateur » sous la miniature de Yan : cohérent avec l'À propos ?
- Restaurant + Vendre : « Commande en ligne » ouvre la fiche Boutique en ligne, l'offre couvre-t-elle bien un restaurant ?
- Tourisme + Vendre : la réservation en ligne fait-elle partie de l'offre site vitrine ?
- Restaurant + Mieux gérer : Orbit plutôt que Lemon (qui a aussi une caisse restaurant) ?
- Services ou indépendant + Mieux gérer : Orbit convient-il à un indépendant ?
- Nouvelle priorité « Me faire connaître » : recommande toujours réseaux sociaux et publicité (aussi : e-mails marketing), quelle que soit l'activité. Absente de la matrice du fichier de section : à valider avec l'offre marketing.
- Projets cités en preuve : si un client utilise réellement Lemon, Orbit ou une automatisation, on peut le dire, à confirmer client par client.

## FAQ

Détail : [faq/A-VALIDER.md](maquette-3d/sections/faq/A-VALIDER.md)

- Réponse 1 (budget) : voir la décision n° 2.
- Réponse 2 (délais) : date de livraison connue avant le début du travail pour les logiciels et automatisations ; point de départ des 14 jours pour un site à préciser (validation du cadrage, réception des contenus ?).
- Réponse 3 : aide à la rédaction et conseils visuels inclus dans le prix ? Images libres de droits au démarrage ?
- Réponse 4 (propriété) : voir la décision n° 3.
- Réponse 5 : durée et contenu de l'accompagnement après le lancement, évolutions incluses ou facturées ?
- Réponse 6 : ajouter la visioconférence si vous la proposez.
- Réponse 7 : espace de gestion possible sur toutes les formules ? Prise en main incluse ? Modifications faites par l'agence incluses, au forfait ou facturées ?
- Toute correction d'une réponse doit être reportée à l'identique dans les données structurées `FAQPage` du même fichier.

## Contact et pied de page

Détail : [contact/A-VALIDER.md](maquette-3d/sections/contact/A-VALIDER.md)

- « Le premier échange est gratuit et sans engagement » : « gratuit » ne figure pas dans les faits autorisés, à confirmer.
- « Réponse sous 2 h en semaine » : tenable en période chargée (jours fériés, congés) ?
- Nouvelle case « Réseaux sociaux & publicité » dans le formulaire : à garder si l'offre marketing est confirmée.
- Modale « Confidentialité » : texte générique, pas une politique juridique. À relire, et à compléter par de vraies mentions légales (RGPD si clients européens). À corriger si un outil de mesure d'audience est ajouté.

## Partage et référencement

- Aperçus WhatsApp, Facebook et LinkedIn : ils reprennent désormais exactement le titre et la description de la page (`site.json`), sans la promesse « livrés en 2 semaines » étendue aux logiciels. Si vous changez le titre ou la description dans `site.json`, les aperçus suivent automatiquement.
- Image d'aperçu `assets/og-image-v3.jpg` : toujours à jour avec la nouvelle offre (marketing inclus) ?
