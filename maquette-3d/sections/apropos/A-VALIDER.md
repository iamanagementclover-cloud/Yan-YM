# À valider : section À propos (#apropos)

Yan, merci de relire ces textes : ils parlent en ton nom. Corrige librement le ton ou les mots.

## 1. Message de Yan (première personne)

Affiché à côté du portrait, sous « Yan » et « Fondateur de YAN AGENCY » :

> J'ai créé YAN AGENCY avec une conviction : un hôtel, un commerce ou un entrepreneur mérite des outils dignes des grandes entreprises. Des outils puissants, mais simples à utiliser au quotidien, pour vous comme pour vos équipes.
>
> Avec moi, vous avez **un seul interlocuteur, du premier échange au lancement** : vous savez toujours à qui parler. Ma promesse est simple : de la clarté à chaque étape, et rien ne se fait sans votre validation. Vous gardez la main, je m'occupe du reste.

Aucun fait biographique n'a été ajouté (pas d'année, de diplôme, de ville, de nom de famille).

## 2. Promesses à confirmer

| Promesse | Où | À confirmer |
|---|---|---|
| « Rien ne se fait sans votre validation » | Message de Yan | Chaque étape (maquette, contenus, mise en ligne) est bien validée par le client avant d'avancer ? |
| « Vous gardez la main, je m'occupe du reste » | Message de Yan | Formule d'engagement personnel : OK pour toi ? |
| « Un seul interlocuteur, du premier échange au lancement » | Message de Yan | Fait autorisé du brief (propriété de cette section). |
| « Des outils fiables » | Carte Exigence | Formulation générale, pas une garantie : OK ? |

## 3. Valeurs (3 cartes)

| Valeur | Phrase |
|---|---|
| Clarté | Des mots simples et des choix expliqués, pour décider en connaissance de cause. |
| Proximité | Un échange direct et humain, à l'écoute de votre métier et de vos contraintes. |
| Exigence | Un design soigné, des outils fiables : chaque détail compte. |

Ces valeurs sont une proposition : remplace-les si d'autres mots te ressemblent davantage.

## 4. Médias

| Fichier | Origine | Remarque |
|---|---|---|
| `assets/apropos-yan.jpg` | Recadrage 4:5 de `assets/yan-portrait.png` (800 × 1000, JPEG 82, environ 102 Ko) | Alt : « Yan, fondateur de YAN AGENCY ». |
| `assets/apropos-video.jpg` | Image extraite de `assets/presentation.mp4` à 7 s (1280 × 720, environ 67 Ko) | Affiche de la vidéo avant lecture. |
| `assets/presentation.mp4` | Existant (16 s, avec son) | Carte « YAN AGENCY en images », sous-titre « 16 secondes pour découvrir l'agence et ses projets ». Si la vidéo change de durée, mettre à jour « 16 secondes » et « 0:16 » dans `section.html`. |

### Accessibilité de la vidéo

Sous le lecteur, un accordéon « Ce que montre la vidéo » décrit les images (alternative texte, WCAG 1.2.3). Texte proposé, décrit d'après les images de la vidéo :

> Sur fond noir, les logos de projets conçus par l'agence s'allument un à un en néon : Nosy Mitsio, Akomba Kite, Hôtel Fleur d'Ylang, Immersion Evasion, Lemon, Mahay IA et Maxi Market. Le logo YAN AGENCY apparaît ensuite, et Yan, dessiné en illustration, vous salue de la main.

| Point | À confirmer |
|---|---|
| Description ci-dessus | Fidèle à la vidéo ? À corriger si la vidéo change. |
| Bande son | Contient-elle de la parole ? Si oui, fournir le texte exact prononcé : il faudra créer des sous-titres `assets/apropos-presentation.vtt` (`<track kind="captions" srclang="fr" default>`) et ajouter ce texte à l'accordéon (WCAG 1.2.2). Si c'est seulement de la musique, rien à faire. |

## 5. Appel final

« Une idée, un besoin ? Commencez par décrire votre projet. » puis bouton « Lancer mon projet » vers le configurateur (`#projet`), le même libellé que l'action principale du reste du site.
