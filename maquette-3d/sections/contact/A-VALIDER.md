# Contact et pied de page : à valider

[Retour au brief](../BRIEF.md) · Section `#contact` (préfixe `ct-`)

## Promesses commerciales à confirmer

| Texte affiché | Où | Pourquoi le valider |
|---|---|---|
| « Le premier échange est gratuit et sans engagement. » | Intro du contact | Le brief autorise « sans engagement » ; « gratuit » est un ajout demandé pour la refonte. |
| « Vous recevez une réponse sous 2 h en semaine. » / « Nous revenons vers vous sous 2 h en semaine. » | Intro, faits, confirmation | Fait autorisé : vérifier que le délai reste tenable en période chargée (jours fériés, congés). |
| « Votre demande s'ouvre déjà rédigée dans WhatsApp ou votre messagerie : il ne reste qu'à l'envoyer. » | Sous les boutons d'envoi | Décrit le fonctionnement réel (pas de serveur) : à revoir si un envoi direct est ajouté plus tard. |

## Modale « Confidentialité » (texte générique)

Le texte n'est PAS une politique de confidentialité juridique. À relire, et à compléter si besoin par une vraie page (mentions légales, RGPD si clients européens) :

- Un seul usage : les données servent uniquement à répondre à la demande et à échanger sur le projet.
- Jamais revendues : ni revendues, ni partagées avec des tiers.
- Rien n'est enregistré sur ce site : le message part depuis le WhatsApp ou la messagerie du visiteur.
  À corriger si un outil de mesure d'audience (Google Analytics, Plausible…) ou un envoi par serveur est ajouté.
  Aujourd'hui, l'événement `form_submit` ne transmet que le canal choisi (`whatsapp` ou `email`), aucune donnée saisie.
- Suppression sur simple demande par e-mail à `ia.management.clover@gmail.com`.

## Données affichées

| Donnée | Valeur | Source |
|---|---|---|
| WhatsApp | +261 32 19 266 59 (`https://wa.me/261321926659`) | Brief |
| E-mail | `ia.management.clover@gmail.com` | Brief |
| Langues | Français · English | Brief |
| Intervention | International, à distance | Brief |
| Mention | © 2026 YAN AGENCY | Année écrite en dur : à mettre à jour en 2027. |

## Points d'attention pour l'intégrateur

- Le submit du moteur (`setupContactForm` dans `app.js`) est neutralisé par `APP_REPS` : `script.js` gère validation, envoi et confirmation. `buildMailto` reste pour le crochet de test `window.__glassSite.mailto()`.
- Le réticule du curseur s'agrandit aussi sur les pastilles (`.ct-pill`) : second remplacement `APP_REPS`.
- Les anciennes clés `site.json` du contact (`CT_A`, `CT_B`, `CONTACT_LEAD`, `FORM_*`, `F_*`, `FOOTER_*`, `YEAR`) ne sont plus utilisées par la page : `site.json` n'a pas été modifié.
- L'ancien pied `.contact-footer` (position absolue) est remplacé par `.ct-footer`, dans le flux de la section.
