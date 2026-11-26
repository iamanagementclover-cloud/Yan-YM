# Chapitres 3D de l'accueil : à valider

[Retour au brief](../BRIEF.md)

Textes des quatre chapitres (source : `maquette-3d/site.json`, plus les ajouts écrits en dur dans `patch.py`).

## Promesses et chiffres à confirmer

| Où | Texte | Pourquoi le valider |
|---|---|---|
| Chapitre 4, 3e chiffre (MASQUÉ) | « 10 secteurs d'activité accompagnés » | Retiré de la page : à côté de « 8 sites clients », il laisse croire à au moins 10 clients, et la page ne le prouve pas (Réalisations montre 3 secteurs). La valeur reste dans `site.json` (`figures[2]`). Pour la réafficher après confirmation écrite que ces 10 secteurs ont été réellement servis : ajouter `figure(3)` dans `FIGURES_NEW` de `patch.py` |
| Chapitre 3, porte 2 | « Ventes, stock et réservations suivis sans rien ressaisir. » | Promesse sur les logiciels de gestion (pas de double saisie) |
| Chapitre 3, porte 3 | « Les tâches qui reviennent chaque jour avancent sans vous. » | Promesse sur les automatisations IA |
| Chapitre 4, texte | « Hôtels, agences de voyage, commerces : nous avons déjà mis leurs projets en ligne. » | S'appuie sur les 8 sites clients du brief (Immersion Evasion pour « agence de voyage ») |
| Chapitre 1, surtitre | « Agence digitale · hôtels, commerces, entrepreneurs » | Positionnement affiché en premier. Sur téléphone, seule la 2e partie reste |
| Chapitre 4, libellé | « logiciels développés en interne » | Reformulation de « 5 logiciels conçus par l'agence » |

## Faits du brief utilisés (rappel, rien à inventer)

| Fait | Où il apparaît dans les chapitres |
|---|---|
| Livraison du site en 14 jours maximum | Chapitre 1, texte (une seule fois) |
| Réponse sous 2 h en semaine | Chapitre 1, preuve sous les boutons |
| 8 sites clients, 5 logiciels | Chapitre 4, chiffres (les deux seuls affichés) |

La preuve de l'accueil ne reprend pas « 8 entreprises en ligne » : ce chiffre appartient au chapitre 4.

## Choix de rédaction à relire

| Chapitre | Titre | Idée |
|---|---|---|
| 1 | Plus de clients. / Moins de paperasse. | La promesse, puis deux boutons : « Lancer mon projet » (configurateur) et « Voir les réalisations » |
| 2 | Trop d'outils, / pas assez de temps ? | Le problème (trop de prestataires, des outils qui ne se parlent pas), puis la réponse : tout est pensé ensemble |
| 3 | Ce qui change / pour vous. | Trois portes cliquables vers les onglets des offres, plus une quatrième vers le configurateur |
| 4 | Des preuves, / pas des promesses. | Les chiffres, puis le lien « Voir nos réalisations » |

Le titre de l'onglet et la description pour Google changent aussi : « YAN AGENCY | Sites web, logiciels de gestion et automatisations IA ».
