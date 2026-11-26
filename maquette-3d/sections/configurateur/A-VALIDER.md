# Configurateur « Votre projet en 3 clics » : points à valider

Section `#projet` (dossier `maquette-3d/sections/configurateur/`). Aucun chiffre, prix, délai ni témoignage n'y figure.

## 1. Promesses et formulations

| Texte affiché | Où | À confirmer |
|---|---|---|
| « Sans engagement : vous décidez après le premier échange. » | Pied du résultat | Remplace « Délai annoncé dès le premier échange », qui contredisait la FAQ (réponse 02) et la méthode : pour un logiciel ou une automatisation, le délai est fixé au cadrage. Aucun délai ici (il appartient à la méthode et à la FAQ). |
| Lien « Combien coûte un projet ? » vers `#faq-1` | Pied du résultat, après « Sans engagement » | Simple renvoi vers la réponse budget de la FAQ, rien n'est promis ici. |
| Miniature ronde + « Yan, fondateur de YAN AGENCY » + lien « Faire connaissance » vers `#apropos` | Pied du résultat, juste au-dessus du bouton WhatsApp | Identité seule (pas de formule « interlocuteur unique », qui appartient à l'À propos). Image `assets/configurateur-yan.jpg` (96 × 96, environ 3 Ko) tirée de `assets/apropos-yan.jpg`, `alt=""` car le nom est écrit à côté. Rôle « fondateur » repris de la section À propos : à confirmer avec elle. |
| « Répondez en moins d'une minute. [...] votre demande est déjà rédigée. » | Introduction | Durée du questionnaire, pas une promesse commerciale : à garder ou à retirer. |
| « Nous préparons votre recommandation » | Écran d'attente (0,8 s) | Effet de mise en scène : la recommandation est calculée dans le navigateur, sans intervention humaine. |
| « Vous êtes prêt : votre demande est rédigée, il ne reste qu'à l'envoyer. » | Conseil, échéance « Dès que possible » | OK si aucune objection. |
| « Bon timing : un premier échange maintenant vous laisse le temps de préparer le projet sereinement. » | Conseil, échéance « 1 à 3 mois » | OK si aucune objection. |

## 2. Matrice de recommandation (activité x priorité)

| Activité | Être trouvé | Vendre / réserver | Mieux gérer | Gagner du temps | Former |
|---|---|---|---|---|---|
| Hôtel / hébergement | Site hôtelier | Site hôtelier + Lemon | Lemon | Automatisation IA (aussi : Jarvis) | Mahay IA |
| Restaurant | Site vitrine | « Commande en ligne » (fiche Boutique en ligne, aussi : Orbit) | Orbit | Automatisation IA (aussi : Jarvis) | Mahay IA |
| Commerce / boutique | Site vitrine (aussi : Boutique en ligne) | Boutique en ligne (aussi : Orbit) | Orbit | Automatisation IA (aussi : Jarvis) | Mahay IA |
| Tourisme / loisirs | Site vitrine | « Site avec réservation en ligne » (fiche Site vitrine) | Orbit | Automatisation IA (aussi : Jarvis) | Mahay IA |
| Services / indépendant | Site vitrine | Boutique en ligne | Orbit | Jarvis (aussi : Automatisation IA) | Mahay IA |
| Autre | Site vitrine | Boutique en ligne | Orbit | Automatisation IA (aussi : Jarvis) | Mahay IA |

À vérifier en particulier :

- **Restaurant + Vendre** : la recommandation s'intitule « Commande en ligne » mais ouvre la fiche Boutique en ligne. Confirmer que la commande en ligne pour un restaurant entre bien dans cette offre.
- **Tourisme + Vendre** : « Site avec réservation en ligne » ouvre la fiche Site vitrine (référence : Akomba Kite, qui propose la réservation en ligne). Confirmer que la réservation en ligne est proposée dans l'offre site vitrine.
- **Restaurant + Mieux gérer** : Orbit est recommandé (consigne du brief), alors que Lemon intègre aussi une caisse restaurant. À garder ainsi pour un restaurant sans hébergement ?
- **Services / indépendant + Mieux gérer** : Orbit est présenté pour « commerces et PME ». Convient-il à un indépendant ?

## 3. Projets réels cités en preuve

| Activité | Projet affiché | Lien |
|---|---|---|
| Hôtel (être trouvé, gagner du temps) | Hôtel Fleur d'Ylang | https://www.hotelfleurdylang-nosybe.com/home |
| Hôtel (vendre, gérer) | Villa Telococo | https://villatelococo.com |
| Commerce (être trouvé, gérer) | Bat'Store | https://bat-store.com |
| Commerce (vendre, gagner du temps) | Maxi Market | https://maximarket.mg/fr |
| Tourisme (être trouvé, gérer) | Nosy Mitsio | https://www.nosymitsio.com |
| Tourisme (vendre, gagner du temps) | Akomba Kite | https://www.kitesurfnosybe.com/fr |
| Restaurant, Services, Autre, et toute réponse « Former » | aucun (bloc masqué) | |

- Quand la solution recommandée est un logiciel ou une automatisation, le projet est présenté comme « Un site que nous avons réalisé dans votre secteur », pour ne pas laisser croire que ce client utilise Lemon, Orbit ou une automatisation. **Si l'un de ces clients utilise réellement un logiciel de l'agence, nous pouvons le dire explicitement : à confirmer client par client.**
- Les descriptions courtes de chaque projet (par exemple « Un boutique-hôtel mis en valeur par un site à son image ») sont à relire.
- Aucun client restaurant n'est listé dans les faits autorisés : si un restaurant client peut être cité, l'ajouter.

## 4. Message WhatsApp pré-rempli

```text
Bonjour YAN AGENCY, j'ai répondu au configurateur de votre site.

Activité : Hôtel / hébergement
Priorité : Vendre ou réserver en ligne
Échéance : Dès que possible
Solution recommandée : Site hôtelier + Lemon

Pouvons-nous en parler ?
```

## 5. Intégration (pour l'intégrateur)

- « Préciser par écrit » émet `yan:brief` (`detail` : `activite`, `priorite`, `echeance`, `solution`, `resume`, plus `codes` et `slugs`), remplit `#contact-form textarea[name="project"]` s'il est vide, puis défile vers `#contact` (vers le formulaire sous 1000 px) et place le curseur à la fin du texte.
- Les boutons `<a href="#projet" data-door="attirer|gerer|temps">` de la section Offres pré-cochent la priorité correspondante à la question 2 (uniquement si le visiteur n'a encore rien répondu).
- Pré-sélection explicite possible depuis n'importe quel lien : `data-cf-activite="hotel"` et/ou `data-cf-priorite="vendre"`.
