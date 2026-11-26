# Réalisations : points à valider par le propriétaire

Retour : [brief commun](../BRIEF.md)

## 1. Témoignages clients (bloc prêt, masqué tant qu'il est vide)

Le bloc « Ce qu'ils en disent » existe déjà dans la section, mais il reste **invisible** tant que le tableau `TESTIMONIALS` de `script.js` est vide. Aucune citation n'a été inventée.

### Comment le remplir

1. Recueillir **2 ou 3 vraies citations** auprès de clients listés dans la section (par exemple un hôtel, une activité de tourisme, une boutique en ligne : un par secteur filtrable, c'est l'idéal).
2. Question simple à leur envoyer : « Qu'est-ce que votre site a changé pour vous ou pour vos clients ? En deux ou trois phrases. »
3. Obtenir leur **accord écrit** (message WhatsApp ou e-mail suffit) pour publier : la citation exacte, le nom tel qu'ils veulent qu'il apparaisse (« Prénom N. » par exemple), leur fonction et le nom de l'entreprise.
4. Ajouter une entrée par client dans `maquette-3d/sections/realisations/script.js` :

```js
var TESTIMONIALS = [
    {
        citation: "Texte exact validé par le client, sans guillemets.",
        nom: 'Prénom N.',
        role: 'Gérante',
        entreprise: "Hôtel Fleur d'Ylang",
        logo: './assets/realisations-fleur-dylang.png',
        logoClair: './assets/realisations-fleur-dylang-clair.png'
    }
];
```

| Champ | Obligatoire | Remarque |
|---|---|---|
| `citation` | oui | Mot pour mot, sans guillemets (ils sont ajoutés automatiquement) |
| `nom` | oui | Tel qu'autorisé par le client |
| `role` | non | Fonction : gérant, fondatrice, responsable… |
| `entreprise` | non | Affichée après la fonction |
| `logo` | non | Chemin complet depuis la racine (`./assets/...png`) |
| `logoClair` | non | Variante lisible sur fond clair, obligatoire si le logo est blanc |

Une entrée sans `citation` ou sans `nom` est ignorée. Dès la première entrée valide, le bloc s'affiche entre la grille et l'appel « Lancer mon projet ».

## 2. Phrases de résultat des cartes (à relire)

Elles reprennent uniquement les faits du brief. Les formulations qualitatives ci-dessous décrivent l'intention du site, pas un résultat chiffré : à confirmer qu'elles conviennent aux clients concernés.

| Projet | Phrase | Point à vérifier |
|---|---|---|
| Hôtel Fleur d'Ylang | « fait ressentir son ambiance dès la première page, avant même l'arrivée de ses hôtes » | Qualitatif |
| VaoVao Hotel | « présenté pour que les familles s'y projettent avant même de réserver » | Le site permet-il de réserver ou de demander une réservation ? |
| Nosy Mitsio | « présentés pour faire rêver les voyageurs bien avant le départ » | Qualitatif |
| Villa Telococo | « chaque logement est mis en valeur pour que les voyageurs choisissent le leur » | Qualitatif |
| Immersion Evasion | « racontées pour donner envie de partir » | Qualitatif |
| Bat'Store | « ses clients commandent leur matériel sans avoir à se déplacer » | La commande en ligne est-elle bien active ? |

Les faits repris tels quels : Maxi Market (commande en ligne ou par WhatsApp, livraison en moins de 3 h), Akomba Kite (école certifiée IKO, cours, location, réservation en ligne).

## 3. Autres points

- **Accord des clients** : vérifier que chacun des 8 clients accepte d'apparaître comme référence, avec capture de son site et logo.
- **Captures** (`assets/shots/*.jpg`) : elles datent de la version précédente du site. Les refaire si un site client a changé d'apparence.
- **Compteurs des filtres** (8, 3, 3, 2) : calculés automatiquement depuis la grille. Ils restent justes si un projet est ajouté ou retiré dans `section.html`.
- **Logos** : variantes allégées créées pour la section (`assets/realisations-*.png`, 35 Ko au plus, au lieu de 0,2 à 1,8 Mo pour les originaux), avec une version lisible pour chaque thème quand c'était nécessaire :

| Logo | Thème clair | Thème sombre |
|---|---|---|
| VaoVao Hotel | `realisations-vaovao-hotel.png` | `realisations-vaovao-hotel-sombre.png` |
| Akomba Kite | `realisations-akonba-kite-clair.png` | `realisations-akonba-kite.png` |
| Villa Telococo | `realisations-villa-telococo.png` | `realisations-villa-telococo-sombre.png` (texte vert éclairci, illisible sinon sur fond sombre) |
| Immersion Evasion | couleur d'origine (vert canard) | même fichier passé en blanc par un filtre CSS (`.rz-invert`) |
| Hôtel Fleur d'Ylang | `realisations-fleur-dylang-clair.png` (tiré de `fleur-dylang-bleu.png`) | `realisations-fleur-dylang.png` (tiré de `fleur-dylang.png`) |

  Remarque : le fichier `immersion-evasion.png` n'est pas blanc mais vert canard foncé. Il est donc gardé tel quel en thème clair et passé en blanc en thème sombre. Les variantes retouchées (éclaircissement du texte) sont à faire valider par les clients concernés s'ils sont attentifs à leur charte. À vérifier visuellement dans les deux thèmes.
- **Orthographe** : la marque est écrite « Akomba Kite » dans les textes ; les fichiers gardent le nom `akonba-kite`.
