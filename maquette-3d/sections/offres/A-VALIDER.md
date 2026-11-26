# Offres : points à valider par le propriétaire

Section `#offres` (3 portes en onglets) et fiches de la modale (`SOLUTIONS` dans `maquette-3d/template/js/yan.js`).
Aucun chiffre ni fait nouveau n'a été inventé : tout vient des fiches existantes ou des faits autorisés du BRIEF.
Les points ci-dessous sont des formulations ou promesses à confirmer.

## Promesses commerciales à confirmer

| Où | Texte affiché | Question |
|---|---|---|
| Carte et fiche « Site vitrine » | « Référencement inclus » | Inclus dans toutes les offres de site vitrine ? |
| Fiche « Site vitrine » | « Votre site charge vite, même avec une connexion faible » | Promesse tenue sur tous les projets ? |
| Fiche « Site hôtelier » | « Bilingue dès le lancement : vos pages existent en français et en anglais » | Version anglaise incluse d'office dans chaque site hôtelier ? |
| Carte « Site hôtelier » | « Évolutif avec Lemon » (moteur de réservation complet plus tard) | Toujours d'actualité ? |
| Fiche « Boutique en ligne » | « Des centaines de références classées par catégorie » | Formulation reprise de l'ancienne fiche (Maxi Market, Bat'Store) : à garder ? |
| Carte « Tany 3D » | Rubrique « Architecture et immobilier », « avant même le premier coup de pelle », « Prête en 48 h » | Public visé et délai de 48 h à confirmer pour Tany 3D. |
| Fiche « Tany 3D » (nouvelle, modale) | « Vos plans 2D suffisent », « Vous partez des plans que vous avez déjà », « vos clients s'y promènent et s'y projettent avant même le début des travaux », « Prête en 48 h » | Rédigée uniquement à partir du fait autorisé (plans 2D transformés en visite 3D en 48 h). Confirmer qu'aucun autre document n'est demandé au client et le délai de 48 h. |
| Carte et fiche « Mahay IA » | « Accès à vie », « Un paiement unique, sans abonnement » | Toujours le modèle de vente actuel ? |
| Carte « Jarvis » | « Vous validez avant chaque envoi », « Vos données à part », bouton « Voir ce que Jarvis prend en charge » | Repris de l'ancienne fiche : à confirmer. |
| Fiche « Lemon » | Synchronisation Booking.com et Expedia toutes les 10 minutes via Channex | Fréquence toujours exacte ? |

## Messages et liens

| Élément | Valeur | À vérifier |
|---|---|---|
| Bouton « Parler de ce projet » (modale) | WhatsApp pré-rempli : « Bonjour YAN AGENCY, je souhaite parler de l'offre « Nom de l'offre ». » | Formulation du message. |
| Carte « Tany 3D » | Bouton « Voir comment vos plans prennent vie » : ouvre la fiche Tany 3D (modale), qui propose WhatsApp pré-rempli « Tany 3D », « Lancer mon projet » et le lien « Voir le site Tany 3D » (`https://tany3d.web.app`) | Le lien direct vers le site a été remplacé par la fiche, pour garder le visiteur sur la page. |
| Bouton « Lancer mon projet » (modale) | Pré-oriente la priorité du configurateur selon la fiche (attirer, gérer, gagner du temps ; rien pour Mahay IA), seulement si le visiteur n'a encore rien répondu. Masqué quand la fiche est ouverte depuis le configurateur. | Comportement attendu ? |
| Liens produits dans la modale | Lemon, Orbit, Mahay IA, Jarvis, Tany 3D : liens des faits autorisés | Liens toujours en ligne. |

## Logos pour le thème clair

Variantes créées dans `assets/` et branchées dans `LIGHT_LOGOS` (remplacement automatique selon le thème) :

| Fichier | Rôle |
|---|---|
| `assets/jarvis-dark.png` | Lettres recolorées en encre `#0c1222` (alpha conservé, taches parasites du fichier source retirées) |
| `assets/lemon-dark.png` | « lemon » assombri, lisible sur fond clair |
| `assets/orbit-dark.png` | Texte « Orbit » assombri |
| `assets/tany3d-light.png` | Lettres « TANY » éclaircies pour le thème sombre (le thème clair reprend `tany3d.png`) |

`mahay-ia.png` reste lisible sur les deux fonds : pas de variante. Merci de valider le rendu de ces variantes.

## Logos allégés (poids de la page)

| Fichier | Remplace | Usage |
|---|---|---|
| `assets/offres-orbit.png` (440 px, 8 Ko) | `orbit.png` (455 Ko) | Carte Orbit, thème sombre |
| `assets/offres-orbit-clair.png` (440 px, 8 Ko) | `orbit-dark.png` (90 Ko) | Carte Orbit, thème clair (via `LIGHT_LOGOS`) |
| `assets/offres-mahay-ia.png` (480 px, 7 Ko) | `mahay-ia.png` (213 Ko) | Carte Mahay IA, les deux thèmes |
| `assets/realisations-*.png` (créés par la section Réalisations) | logos d'origine (0,15 à 1,75 Mo) | Vignettes « Déjà en ligne » des fiches ; variante du thème actif choisie au rendu, paires sombre / clair dans `LIGHT_LOGOS` |

## Nouvelle porte « Se faire connaître » (marketing)

- Services annoncés : gestion des réseaux sociaux (Facebook, Instagram, TikTok), campagnes publicitaires (réseaux sociaux et Google), e-mails marketing (newsletters, relances automatiques). Confirmer chaque service et les plateformes citées.
- Promesses : « réponses aux messages », « budget maîtrisé », « résultats suivis », « plan d'action adapté à votre budget ». À confirmer.
- Visuels des 3 cartes : illustrations génériques (assets/offres-reseaux.svg, offres-publicite.svg, offres-emailing.svg). À remplacer par de vraies captures de pages ou campagnes gérées, si possible.
