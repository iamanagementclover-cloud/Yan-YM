# Brief commun : refonte conversion YAN AGENCY

Chaque agent lit ce fichier en entier avant d'écrire une ligne.

## 1. Règles absolues

- Tu travailles UNIQUEMENT dans la copie : `C:\Users\USER\Desktop\Projet\Yan YM - refonte` (branche git `refonte-conversion`).
- N'écris JAMAIS dans `C:\Users\USER\Desktop\Projet\Yan YM` (le site original).
- Tu ne modifies QUE les fichiers que ton prompt te donne. Les autres agents travaillent en même temps sur les autres dossiers.
- Pas de `git commit`, pas de `git checkout`, pas de déploiement Firebase, pas de `build_all.py` (réservé à l'intégrateur).
- Ne modifie pas les fichiers générés : `index.html`, `css/`, `js/` à la racine, `maquette-3d/site/`, `maquette-3d/template/index.html`, `maquette-3d/template/js/app.js`, `maquette-3d/template/css/sections.css`, `maquette-3d/template/js/sections.js`.
- Vérification (lecture seule, sans risque) : `python -X utf8 maquette-3d/check_sections.py <ton-dossier>` depuis la racine de la copie. Doit afficher `OK`. N'utilise PAS l'option `--ref`.
- Aucune librairie externe, aucun CDN, aucun framework : HTML, CSS, JavaScript natifs.

## 2. Fonctionnement des sections

Le site est une page unique générée par `maquette-3d/patch_template.py`. Chaque section vit dans `maquette-3d/sections/<nom>/` :

| Fichier | Rôle |
|---|---|
| `section.html` | Bloc inséré dans `<div class="yx" id="yx">`, dans l'ordre de `ORDER` |
| `overlay.html` | Inséré en fin de `<body>`, avant les scripts (menus, modales, barres fixes) |
| `style.css` | Concaténé dans `css/sections.css`, chargé APRÈS `styles.css` et `yan.css` |
| `script.js` | Concaténé dans `js/sections.js`, chargé en `defer` APRÈS `yan.js` |
| `patch.py` | `HTML_REPS = [(ancien, nouveau), ...]` et `APP_REPS = [...]` : remplacements exacts appliqués à `index.html` et au moteur 3D `app.js` après les correctifs de base |
| `A-VALIDER.md` | Toute promesse ou donnée que le propriétaire du site doit confirmer |

Ordre de la page : chapitres 3D `#slide-1` à `#slide-4` → `#offres` → `#realisations` → `#calculateur` → `#methode` → `#apropos` → `#projet` (configurateur) → `#faq` → `#contact` (section du moteur, hors `#yx`).

Références (lecture seule) :
- `maquette-3d/sections/_ref/index.base.html` : le HTML exact AVANT tes `HTML_REPS`. Copie les motifs `ancien` depuis ce fichier, caractère pour caractère. Les `{{...}}` sont remplis ensuite par `build_site.py` depuis `site.json`.
- `maquette-3d/sections/_ref/app.base.js` : le moteur 3D exact avant `APP_REPS`.
- `index.html` à la racine de la copie : le site ACTUEL (ancienne version, avant refonte) pour voir le contenu existant.
- `maquette-3d/patch_template.py` : données existantes (`PROJECTS`, `PRODUCTS`, `SERVICES`, `ENGAGEMENTS`, `STEPS`), section `extras_legacy()` = ancienne page.
- `maquette-3d/template/js/yan.js` : fiches `SOLUTIONS` et modale. `maquette-3d/template/css/yan.css`, `maquette-3d/template/css/styles.css` : styles existants.

## 3. Images

- Dans ton HTML, CSS et JS, écris chaque chemin d'image EN ENTIER à partir de la racine, par exemple `./assets/shots/maxi-market.jpg`, `./assets/maxi-market.png`. Pas de concaténation `'./assets/' + slug + '.png'` : le script de déploiement détecte les fichiers par recherche de texte.
- Disponibles : captures `./assets/shots/{maxi-market,fleur-dylang,vaovao-hotel,immersion-evasion,nosy-mitsio,akonba-kite,bat-store,villa-telococo,tany3d}.jpg`, logos `./assets/{maxi-market,fleur-dylang,vaovao-hotel,immersion-evasion,nosy-mitsio,akonba-kite,bat-store,villa-telococo,lemon,orbit,mahay-ia,jarvis,tany3d}.png`, `./assets/fleur-dylang-bleu.png` (variante pour le thème clair), visuels `./assets/services/*.jpg`, portrait `./assets/yan-portrait.png` (1024 px), vidéo `./assets/presentation.mp4`.
- Nouvelle image : crée-la dans `assets/` avec le nom de ta section en préfixe (`assets/apropos-yan.jpg`), optimisée (moins de 200 Ko). Python 3.12 + Pillow sont installés.
- Le logo `immersion-evasion.png` est blanc : il prend la classe `invert` dans l'ancienne page. Le script `yan.js` remplace automatiquement `fleur-dylang.png` par sa variante bleue en thème clair, pour les images présentes dans le HTML au chargement.

## 4. Design

- **Thème clair par défaut** (`html[data-theme="light"]`), thème sombre en option. Utilise les variables : `--yx-cyan`, `--yx-blue`, `--yx-violet`, `--yx-grad`, `--yx-ink` (texte principal), `--yx-muted`, `--yx-dim`, `--yx-line`, `--yx-line-strong`, `--yx-glass` (fond de carte en verre), `--yx-wa` (vert WhatsApp). Elles changent avec le thème. Si tu as besoin d'une valeur propre au thème, écris la règle sombre par défaut et la règle claire sous `html[data-theme="light"] ...`.
- Composants existants à réutiliser : `.yx-sec` (conteneur 1320 px), `.yx-head`, `.yx-eyebrow` + `<span class="eyebrow-dot"></span>`, `.yx-title` (h2), `.yx-lead`, `.yx-btn` + `.yx-btn-wa` / `.yx-btn-ghost`, `.yx-link`, `.chip`.
- Cartes : fond `var(--yx-glass)`, bordure `1px solid var(--yx-line)`, rayon 22 à 28 px, `backdrop-filter: blur(14px)`. Le fond 3D (canvas) reste visible derrière les sections.
- Police Space Grotesk (déjà chargée). Titres en graisse 400, `letter-spacing: -0.03em`.
- **Préfixe CSS unique par section** : `hd-` header, `ch-` chapitres, `of-` offres, `rz-` réalisations, `calc-` calculateur, `mt-` méthode, `ap-` à propos, `cf-` configurateur, `fq-` FAQ, `ct-` contact. Aucune règle globale non préfixée (sauf header, chapitres et contact sur les éléments du moteur qu'ils possèdent).
- Mobile d'abord : vérifier mentalement 375, 768, 1024 et 1440 px. Cibles tactiles d'au moins 44 px. Jamais de défilement horizontal de la page.
- Mouvement : transitions de 200 à 400 ms, `cubic-bezier(.2,.8,.2,1)`. Respecter `prefers-reduced-motion`.
- Ludique mais professionnel : micro-interactions (survol, remplissage, compteurs, étapes), pas de gadget lourd.
- Focus visible : `outline: 2px solid var(--yx-blue); outline-offset: 3px` sur `:focus-visible`.
- Attention : `.slide { pointer-events: none }` dans le moteur. Tout bouton placé dans un chapitre 3D doit avoir `pointer-events: auto`.

## 5. JavaScript

- Une IIFE `(function () { 'use strict'; ... })();`, pas de module, ES2017 maximum, aucune variable globale.
- Garde-fou en tête : si ton élément racine n'existe pas, `return`.
- API `window.YAN` (fournie par `yan.js`, chargé avant toi) :
  - `YAN.wa` : lien WhatsApp par défaut. `YAN.waLink(texte)` : lien WhatsApp pré-rempli.
  - `YAN.track(nom, données)` : événement d'analyse.
  - `YAN.openSolution(slug)`, `YAN.closeSolution()`, `YAN.solutions` (tableau des fiches : `slug, cat, title, summary, lead, features, cases`).
  - `YAN.esc(texte)` : échappement HTML. `YAN.scrollTo(sélecteur ou élément)` : défilement doux sous l'en-tête.
- `<a href="#offres" data-go>` : défilement doux automatique (aussi pour les liens créés après le chargement).
- `<button type="button" data-sol="lemon">` : ouvre la fiche correspondante dans la modale.
- Slugs des fiches : `site-web-madagascar` (site vitrine), `site-hotel`, `boutique-en-ligne`, `lemon`, `orbit`, `mahay-ia`, `jarvis`, `automatisation`.
- Configurateur → contact : `window.dispatchEvent(new CustomEvent('yan:brief', { detail: { activite, priorite, echeance, solution, resume } }))`. Le contact l'écoute pour pré-remplir son formulaire.
- Changement de thème : événement `window` `yan:theme` (`detail` = `'light'` ou `'dark'`).
- Noms d'événements d'analyse : `cta_click {id}`, `nav_click {target}`, `form_submit {channel}`, `quiz_start`, `quiz_step {step}`, `quiz_complete {solution}`, `filter_change {filter}`, `calc_change`, `faq_open {q}`, `video_play`. `whatsapp_click` et `solution_open` sont déjà automatiques.

## 6. Rédaction

- Français, vouvoiement, phrases courtes, verbes d'action. Le bénéfice client d'abord : plus de « vous » que de « nous ». La marque parle en « nous ». La section À propos peut faire parler Yan à la première personne.
- Zéro jargon non expliqué (« PMS » → « logiciel de gestion hôtelière »).
- Pas de tiret cadratin (—) comme ponctuation dans les textes visibles : utilise deux-points, virgule ou point.

### Faits autorisés (les seuls chiffres et affirmations utilisables)

- 8 sites clients en production :
  - Maxi Market : courses en ligne, commande sur le site ou par WhatsApp, livraison en moins de 3 h (`https://maximarket.mg/fr`).
  - Hôtel Fleur d'Ylang : boutique-hôtel (`https://www.hotelfleurdylang-nosybe.com/home`).
  - VaoVao Hotel : hébergement familial en bord de mer (`https://www.vaovaohotel.com`).
  - Immersion Evasion : agence de voyage, retraites immersives bien-être et culture (`https://www.immersion-evasion.com`).
  - Nosy Mitsio : excursions et séjours premium dans un archipel (`https://www.nosymitsio.com`).
  - Akomba Kite : école de kitesurf certifiée IKO, cours, location, réservation en ligne (`https://www.kitesurfnosybe.com/fr`).
  - Bat'Store : quincaillerie en ligne (`https://bat-store.com`).
  - Villa Telococo : villa, appartement et bungalow à Nosy Be (`https://villatelococo.com`).
- 5 logiciels conçus par l'agence :
  - Lemon : gestion hôtelière + caisse restaurant (`https://lemon-hotel-site.web.app`).
  - Orbit : caisse et gestion pilotées par l'IA, pour commerces et PME (`https://orbit-ia-site.web.app`).
  - Mahay IA : formation à l'IA, 123 leçons, 15 modules (`https://mahay-ia--mahay-ia.us-central1.hosted.app`).
  - Jarvis : employé IA (`https://jarvis-ios.web.app`).
  - Tany 3D : plans 2D transformés en visites 3D en 48 h (`https://tany3d.web.app`).
  - Le détail de leurs fonctions est dans `SOLUTIONS` de `yan.js`.
- Livraison en 2 semaines maximum (14 jours).
- Réponse sous 2 h en semaine. Premier échange sans engagement.
- Un interlocuteur unique, du premier échange au lancement.
- Français et anglais. Clients à l'international, travail à distance.
- Accompagnement après le lancement.
- Secteurs accompagnés : hôtellerie, restauration, artisans, e-commerce, professions libérales, coachs et formateurs, immobilier, bien-être et beauté, tourisme, auto-entrepreneurs.
- Contact : WhatsApp +261 32 19 266 59 (`https://wa.me/261321926659`), e-mail `ia.management.clover@gmail.com`.

### Interdit d'inventer

Témoignages ou avis, chiffres de résultats clients, prix ou tarifs, années d'expérience, nombre de clients autre que ceux listés, certifications, garanties, nom de famille ou biographie de Yan, adresse de l'agence.

Si un contenu manque : prépare la structure, laisse la donnée vide (et masquée tant qu'elle est vide), et note-le dans ton `A-VALIDER.md`. Toute nouvelle promesse commerciale (par exemple « devis gratuit », « le site vous appartient », « paiement en plusieurs fois », « aperçu en ligne pendant le développement ») va aussi dans `A-VALIDER.md`.

### Propriété des messages (anti-doublons)

Un message n'apparaît QUE chez son ou ses propriétaires :

| Message | Propriétaires |
|---|---|
| Délai : 14 jours / 2 semaines | chapitres (une fois), méthode (la frise), FAQ (réponse « délais ») |
| Réponse sous 2 h | chapitres (preuve sous les boutons de l'accueil), contact |
| Accompagnement après le lancement | méthode, FAQ |
| Français / anglais, international, à distance | contact, FAQ |
| Liste des secteurs | réalisations |
| Détail des offres et des logiciels | offres (et les fiches de la modale) |
| Étapes du processus | méthode |
| Interlocuteur unique | à propos (les chapitres peuvent l'évoquer sans reprendre la formule) |
| Chiffres 8 sites / 5 logiciels | chapitres (chapitre 4) |
| Sans engagement | contact, configurateur |

## 7. Accessibilité

- Une section = un `h2` (`.yx-title`), des `h3` dedans.
- Onglets : `role="tablist"`, `role="tab"`, `aria-selected`, `aria-controls`, flèches clavier.
- Accordéons : `<button aria-expanded aria-controls>`.
- Questionnaires : boutons radio réels ou `role="radiogroup"`, utilisables au clavier.
- Résultats dynamiques : `aria-live="polite"`.
- Images informatives : `alt` utile. Images décoratives : `alt=""`.
- Contraste lisible dans les deux thèmes.
