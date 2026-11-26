# Calculateur : à valider par le propriétaire

Section `#calculateur` : « Combien de temps l'IA peut vous rendre ? ». Aucun chiffre client, aucun prix, aucun témoignage : tous les nombres affichés sont calculés à partir des réglages du visiteur. Restent à confirmer les hypothèses par défaut et les formulations ci-dessous.

## Hypothèses de calcul (valeurs par défaut)

| Élément | Valeur retenue | À confirmer |
|---|---|---|
| Formule des heures rendues | h/semaine × part automatisable × 52 ÷ 12 | Formule imposée par le brief |
| Heures par semaine | curseur de 1 à 40 h, 8 h par défaut | Plage et défaut |
| Durée ajoutée par chaque puce de tâche | E-mails +3 h, Relances clients +2 h, Factures +3 h, Réservations +3 h, Saisie de stock +2 h | Ordres de grandeur inventés pour rendre les puces utiles. Les 3 premières sont cochées au départ (3 + 2 + 3 = 8 h, le défaut du curseur) |
| Part automatisable | curseur de 20 à 80 %, pas de 5 %, 30 % par défaut (abaissé de 50 % : aucune donnée ne l'étaye), avec la mention « Valeur de départ : ajustez-la selon vos tâches. » | Quelle valeur de départ retenir ? Elle s'affiche en euros dès l'arrivée sur la section (résultat compact sur téléphone) et dans le message WhatsApp |
| Coût d'une heure de travail | 20 € ou 20 $ (pas de 5) ; 25 000 Ar (pas de 5 000) | Défaut en ariary cohérent avec vos clients malgaches ? |
| Journée de travail | 7 h (« jours de travail rendus par an ») | |
| Devise par défaut | € ; Ar si le fuseau horaire du navigateur est `Indian/Antananarivo` (rien n'est envoyé, simple lecture locale) | Garder cette détection automatique ? |

## Formulations à confirmer

- Mention sous le résultat : « Estimation indicative, à affiner ensemble lors du premier échange. »
- Bloc d'action : « Jarvis, notre employé IA, prend en charge vos e-mails et vos relances. Pour le reste, nous automatisons vos tâches sur mesure. » Reprend la fiche `jarvis` (e-mails traités, relances) et la fiche `automatisation` (catégorie « Sur mesure ») de `yan.js`.
- Le libellé « Voir tout ce que nous automatisons » ouvre la fiche `automatisation`.

## Message WhatsApp pré-rempli (bouton « Automatiser ces tâches »)

Exemple avec les réglages par défaut :

> Bonjour YAN AGENCY, j'ai fait le calcul sur votre site : environ 8 h par semaine de tâches répétitives (e-mails, relances clients, factures), dont 30 % automatisables. Cela représente environ 10 h par mois, soit environ 208 € par mois. J'aimerais automatiser ces tâches : par où commencer ?

Les chiffres et les tâches cochées suivent les réglages du visiteur. Le texte vous convient-il pour la prise de contact ?

## Analyse (pour information)

- `calc_change` (1 s après le dernier réglage) : `hours`, `share`, `cost`, `currency`, `tasks`, `month_hours`.
- `cta_click` : `calc_whatsapp`, `calc_jarvis`, `calc_automatisation`, `calc_open` (bouton « Faire mon estimation » sur téléphone), en plus de `whatsapp_click` et `solution_open`, automatiques.
