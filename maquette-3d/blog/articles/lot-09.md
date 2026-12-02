---
titre: Images et référencement : texte alternatif, poids et nom de fichier
seo: SEO des images : alt, poids, nom de fichier, formats
slug: seo-images
categorie: Référencement (SEO)
mot_cle: référencement images
mots_cles: balise alt, optimiser images site, Google Images
description: Nom de fichier, texte alternatif, format, compression, dimensions : optimiser ses images pour la vitesse, l'accessibilité et Google Images.
---
Les images sont souvent la partie la plus lourde d'un site, et la plus négligée en référencement. Bien traitées, elles accélèrent vos pages, les rendent accessibles et peuvent vous apporter des visiteurs depuis Google Images. Pour un hôtel, un restaurant ou une boutique, c'est un levier sous-estimé.

## 1. Le bon format

- **WebP** ou **AVIF** pour les photos : bien plus légers que le JPEG, à qualité égale, et compris par les navigateurs modernes.
- **JPEG** en solution de repli.
- **PNG** seulement pour les images avec transparence ou les captures d'écran nettes.
- **SVG** pour les logos et icônes : léger et net à toutes les tailles.

## 2. Les bonnes dimensions

Une photo de 5000 pixels affichée dans un cadre de 800 pixels fait télécharger cinq fois trop de données. Redimensionnez à la taille d'affichage maximale (souvent 1600 à 2000 pixels pour une image pleine largeur), et proposez plusieurs tailles avec l'attribut `srcset` pour que le téléphone charge une version plus petite.

## 3. La compression

Un réglage de qualité autour de 75 à 85 % est généralement invisible à l'œil et divise le poids. Des outils gratuits en ligne ou intégrés à votre CMS le font automatiquement.

## 4. Le nom de fichier

`IMG_4521.jpg` ne dit rien à Google. `bungalow-vue-mer-ambatoloaka.jpg` décrit l'image. Utilisez des mots en minuscules, séparés par des tirets, sans accents.

## 5. Le texte alternatif (alt)

C'est la description de l'image, lue par les lecteurs d'écran et utilisée par Google pour comprendre son contenu.

- Décrivez ce que montre l'image, en une phrase : « Bungalow en bois face à la mer au coucher du soleil, à Ambatoloaka ».
- Intégrez un mot-clé seulement s'il décrit vraiment l'image.
- Laissez le texte alternatif vide pour les images purement décoratives.
- N'empilez pas de mots-clés : c'est inutile et nuisible à l'accessibilité.

Voir aussi [accessibilité d'un site](article:accessibilite-site-web).

## 6. Le chargement différé

Ajoutez `loading="lazy"` aux images situées plus bas dans la page : elles se chargent quand le visiteur s'en approche. Exception : l'image principale en haut de page, qui doit se charger en priorité.

## 7. Les dimensions déclarées

Indiquez la largeur et la hauteur de chaque image dans le code. Le navigateur réserve la place et la page ne « saute » pas pendant le chargement, ce qui améliore l'indicateur CLS mesuré par Google.

## 8. Le contexte

Google comprend une image grâce à la page qui l'entoure : légende, paragraphe voisin, titre de la section. Une photo de chambre placée sur la page de cette chambre, avec une légende, sera mieux comprise qu'une image isolée.

## Questions fréquentes

### Les images peuvent-elles amener du trafic ?
Oui, via Google Images et les blocs d'images dans les résultats, particulièrement pour le tourisme, la gastronomie et les produits.

### Faut-il optimiser les images déjà en ligne ?
Oui, en commençant par les plus lourdes et celles des pages les plus visitées. Le gain de vitesse est souvent immédiat. Voir [un site rapide même avec une connexion faible](article:vitesse-site-connexion-lente).
=====
---
titre: Données structurées : enrichir ses résultats Google
seo: Données structurées Schema.org : guide pratique
slug: donnees-structurees-schema
categorie: Référencement (SEO)
mot_cle: données structurées
mots_cles: schema.org, résultats enrichis, JSON-LD
description: Ce que sont les données structurées, lesquelles utiliser pour une entreprise locale, un hôtel, un article ou une FAQ, et comment les tester.
---
Les données structurées sont des informations ajoutées dans le code de vos pages pour décrire précisément leur contenu à Google : ceci est une entreprise, voici ses horaires ; ceci est un article, voici sa date ; ceci est une question avec sa réponse. Elles aident Google à comprendre vos pages et peuvent les rendre éligibles à des affichages enrichis.

## Comment ça marche

On utilise le vocabulaire Schema.org, partagé par les moteurs de recherche, le plus souvent au format JSON-LD : un petit bloc de code placé dans la page, invisible pour le visiteur. Exemple simplifié :

```
{
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "name": "Nom de l'entreprise",
  "address": { "@type": "PostalAddress", "addressLocality": "Nosy Be", "addressCountry": "MG" },
  "telephone": "+261 …"
}
```

## Les types utiles pour une PME

| Type | Pour quelle page | Ce qu'il décrit |
|---|---|---|
| LocalBusiness (ou un sous-type) | Accueil, contact | Nom, adresse, horaires, téléphone |
| Hotel, Restaurant | Pages d'établissement | Informations spécifiques au secteur |
| Product | Fiches produits | Prix, disponibilité, avis |
| Article / BlogPosting | Articles de blog | Titre, date, auteur |
| BreadcrumbList | Toutes les pages | Le fil d'Ariane |
| FAQPage | Pages de questions | Questions et réponses |
| Event | Événements | Date, lieu, billetterie |

## Les règles à respecter

- Les données structurées doivent décrire **ce qui est visible sur la page**. Annoncer des avis ou des prix absents de la page est contraire aux règles.
- Elles doivent rester **à jour** : horaires, prix, disponibilités.
- Elles ne garantissent pas un affichage enrichi : Google décide au cas par cas.

## Les tester

- **L'outil de test des résultats enrichis** de Google vérifie qu'une page est correctement balisée.
- **La Search Console** signale les erreurs détectées sur l'ensemble du site. Voir [Google Search Console](article:google-search-console).

## Par où commencer

1. Un bloc LocalBusiness (ou Hotel, Restaurant) sur la page d'accueil, cohérent avec votre fiche Google.
2. Le fil d'Ariane sur toutes les pages.
3. Le balisage Article sur le blog.
4. Les fiches produits si vous vendez en ligne.

Sur WordPress, des extensions de référencement génèrent une partie de ces données. Sur un site sur mesure, votre développeur les intègre directement. C'est ce que fait par exemple ce blog pour chaque article.

## Questions fréquentes

### Les données structurées améliorent-elles le classement ?
Elles ne sont pas présentées par Google comme un facteur de classement direct, mais elles aident à comprendre les pages et peuvent améliorer leur présentation, donc les clics.

### Faut-il un développeur ?
Pour un bloc simple, non : des générateurs en ligne existent. Pour un site entier, mieux vaut l'automatiser dans le code ou le CMS.
=====
---
titre: Référencement multilingue : cibler la France, l'Italie et La Réunion
seo: SEO multilingue et hreflang : cibler plusieurs pays
slug: seo-international-hreflang
categorie: Référencement (SEO)
mot_cle: référencement multilingue
mots_cles: hreflang, SEO international, site plusieurs langues Google
description: Structure des adresses, balises hreflang, mots-clés par langue, erreurs courantes : la méthode pour référencer un site en plusieurs langues.
---
Un site traduit n'est pas automatiquement bien référencé dans chaque langue. Pour que Google montre la version italienne aux Italiens et la version française aux Français, il faut une organisation précise. C'est essentiel pour le tourisme à Madagascar, où les clients viennent de plusieurs pays.

## Une adresse par langue

Chaque version linguistique d'une page doit avoir sa propre adresse. Trois structures sont possibles :

| Structure | Exemple | Pour qui |
|---|---|---|
| Dossiers | site.com/fr/, site.com/it/ | La plupart des PME : simple et efficace |
| Sous-domaines | it.site.com | Organisations avec équipes séparées |
| Domaines nationaux | site.fr, site.it | Grandes marques avec présence locale forte |

Pour une PME, les dossiers sont généralement le meilleur choix : un seul site à gérer, une autorité partagée.

À éviter : changer la langue sans changer l'adresse (par cookie ou par script). Google ne verrait qu'une version.

## Les balises hreflang

Elles indiquent à Google que plusieurs pages sont des équivalents dans différentes langues. Chaque version liste toutes les autres, y compris elle-même :

```
<link rel="alternate" hreflang="fr" href="https://site.com/fr/chambres/">
<link rel="alternate" hreflang="en" href="https://site.com/en/rooms/">
<link rel="alternate" hreflang="it" href="https://site.com/it/camere/">
<link rel="alternate" hreflang="x-default" href="https://site.com/en/rooms/">
```

Le `x-default` désigne la version à montrer aux visiteurs dont la langue n'est pas proposée.

## Des mots-clés propres à chaque langue

On ne traduit pas des mots-clés, on les recherche. Un Italien cherchant un hôtel à Nosy Be n'utilise pas forcément la traduction littérale de vos mots-clés français. Faites une recherche dans chaque langue avec les suggestions de Google configurées pour le pays. Voir [trouver ses mots-clés](article:mots-cles-tourisme-madagascar).

## Traduire aussi les éléments invisibles

- Balise title et méta-description.
- Adresses des pages (« camere » plutôt que « chambres » dans la version italienne).
- Textes alternatifs des images.
- Données structurées.

## Ne pas rediriger automatiquement

Rediriger un visiteur selon la langue de son navigateur peut empêcher Google d'explorer toutes les versions et frustrer un francophone qui navigue sur un téléphone en anglais. Proposez plutôt un bandeau discret : « Cette page existe en italien ».

## Les erreurs fréquentes

- Des balises hreflang qui ne se répondent pas d'une version à l'autre.
- Des pages traduites à moitié.
- Une seule version présente dans le sitemap.
- Le même contenu dans plusieurs langues sans traduction réelle.

Voir aussi [site multilingue pour le tourisme](article:site-multilingue-tourisme-madagascar).

## Questions fréquentes

### Faut-il cibler un pays ou une langue ?
Le plus souvent une langue. Le ciblage par pays (par exemple « fr-RE » pour La Réunion) n'est utile que si le contenu diffère vraiment d'un pays à l'autre.

### Le blog doit-il être traduit ?
Pas entièrement. Traduisez en priorité les articles qui intéressent chaque marché.
=====
---
titre: 12 erreurs SEO qui coulent un site
seo: 12 erreurs SEO fréquentes et comment les corriger
slug: erreurs-seo-courantes
categorie: Référencement (SEO)
mot_cle: erreurs SEO
mots_cles: audit SEO, problèmes référencement, site invisible Google
description: Pages non indexées, titres dupliqués, site lent, contenu mince, redirections oubliées : les 12 erreurs SEO les plus fréquentes et leur correction.
---
Beaucoup de sites ne sont pas mal classés parce que la concurrence est rude, mais parce qu'ils accumulent des erreurs simples. Les bonnes nouvelles : elles se repèrent vite et se corrigent souvent en quelques heures. Voici les douze que nous rencontrons le plus souvent.

## 1. Le site bloqué pour Google
Une case « décourager les moteurs de recherche » restée cochée après la création, ou un fichier robots.txt trop restrictif. Résultat : invisible. Vérifiez l'indexation dans la [Search Console](article:google-search-console).

## 2. Des titres de pages identiques ou absents
« Accueil » partout, ou le nom de l'entreprise seul. Chaque page doit avoir un titre unique décrivant son contenu. Voir [balise title et méta-description](article:balise-title-meta-description).

## 3. Une seule page pour tout
Tous les services sur une page : Google ne peut pas la positionner sur chaque service. Une page par service important.

## 4. Un contenu trop mince
Trois lignes de texte et une photo. Google a peu de matière, le visiteur aussi. Répondez aux questions de vos clients.

## 5. Un site lent sur mobile
Images non compressées, thème lourd, scripts inutiles. Voir [un site rapide même avec une connexion faible](article:vitesse-site-connexion-lente).

## 6. Un site mal adapté au mobile
Google évalue d'abord la version mobile. Voir [un site pensé d'abord pour le mobile](article:site-mobile-first).

## 7. Les redirections oubliées après une refonte
Les anciennes adresses mènent à des erreurs 404 : le référencement acquis est perdu. Voir [refonte de site](article:refonte-site-internet).

## 8. Le contenu dupliqué
Les mêmes textes sur plusieurs pages, ou copiés d'un autre site (souvent les descriptions de produits du fournisseur). Réécrivez avec vos mots.

## 9. Des mots-clés que personne ne tape
Un vocabulaire interne (« solutions digitales intégrées ») au lieu des mots des clients (« créer un site internet »). Voir [trouver ses mots-clés](article:mots-cles-tourisme-madagascar).

## 10. Le bourrage de mots-clés
Répéter un mot-clé à outrance rend la lecture pénible et peut être perçu comme une manipulation. Écrivez naturellement.

## 11. Une fiche Google négligée
Pour une entreprise locale, c'est souvent la première source de clients. Voir [fiche Google Business Profile](article:seo-local-google-business-profile).

## 12. Des liens cassés et des images sans texte alternatif
Ils dégradent l'expérience et l'accessibilité. Un outil d'audit gratuit les liste en quelques minutes.

## Un mini-audit en une heure

1. Tapez `site:votresite.com` dans Google : combien de pages apparaissent ?
2. Lisez les titres affichés : sont-ils uniques et clairs ?
3. Testez la vitesse mobile avec PageSpeed Insights.
4. Ouvrez votre site sur téléphone en 4G.
5. Vérifiez votre fiche Google : horaires, photos, avis récents.
6. Regardez les erreurs dans la Search Console.

## Questions fréquentes

### Faut-il un audit professionnel ?
Le mini-audit ci-dessus repère l'essentiel. Un audit professionnel est utile pour un site important, une boutique ou avant une refonte.

### Combien de temps pour voir l'effet des corrections ?
Quelques jours à quelques semaines, le temps que Google repasse sur les pages corrigées.
=====
---
titre: SEO ou Google Ads : que choisir avec un petit budget ?
seo: SEO ou Google Ads : que choisir avec un petit budget ?
slug: seo-ou-publicite-google
categorie: Référencement (SEO)
mot_cle: SEO ou Google Ads
mots_cles: référencement naturel ou payant, SEA, publicité Google
description: Référencement naturel ou publicité Google : coûts, délais, avantages et la bonne combinaison pour une PME selon sa situation.
---
Pour apparaître sur Google, deux voies existent : le référencement naturel (SEO), qui travaille sur la durée, et la publicité Google Ads (SEA), qui achète une place immédiatement. Avec un budget limité, faut-il choisir ? Voici comment raisonner.

## Les différences en un coup d'œil

| | SEO | Google Ads |
|---|---|---|
| Délai | Semaines à mois | Immédiat |
| Coût | Temps et contenu, pas de coût par clic | Chaque clic est payé |
| Durée de l'effet | Durable, s'accumule | S'arrête avec le budget |
| Contrôle | Indirect | Fort : mots-clés, zones, horaires |
| Confiance | Les résultats naturels inspirent confiance | Mention « Sponsorisé » |

## Quand privilégier le SEO

- Vous pouvez attendre quelques mois.
- Votre activité dure dans le temps.
- Vos clients se posent beaucoup de questions avant d'acheter (tourisme, services).
- Vous êtes une entreprise locale : la fiche Google Business Profile, gratuite, est déjà un levier puissant.

Voir [référencement naturel à Madagascar](article:referencement-naturel-madagascar).

## Quand privilégier Google Ads

- Vous lancez une activité et avez besoin de clients tout de suite.
- Vous avez une offre saisonnière ou un événement à remplir.
- Vous voulez tester rapidement quels messages et quelles offres fonctionnent.
- La concurrence en référencement naturel est très forte sur vos mots-clés.

Voir [Google Ads pour débutants](article:google-ads-debutant).

## La bonne combinaison

Pour la plupart des PME :

1. **Socle gratuit** : fiche Google, site rapide, titres optimisés.
2. **Contenus SEO** réguliers sur les questions des clients.
3. **Publicité ciblée** et limitée, sur les recherches les plus proches de l'achat, pendant que le SEO monte en puissance.
4. **Ajustement** : réduire la publicité sur les recherches où vous êtes bien placé naturellement.

## Le piège à éviter

Payer des clics vers un site qui ne convertit pas. Avant toute publicité, vérifiez que la page d'arrivée est rapide, claire et propose une action simple. Sinon, vous payez pour faire fuir des visiteurs. Voir [landing page](article:landing-page).

## Et les réseaux sociaux ?

Pour toucher des gens qui ne cherchent pas encore activement (voyageurs qui rêvent, clients potentiels à inspirer), la publicité sur Facebook et Instagram est souvent plus adaptée que Google Ads. Voir [publicité Facebook à Madagascar](article:publicite-facebook-madagascar).

## Questions fréquentes

### Google Ads améliore-t-il le référencement naturel ?
Non, directement. Mais les données des campagnes (mots-clés qui convertissent) sont précieuses pour orienter vos contenus SEO.

### Quel budget minimum pour Google Ads ?
Il dépend du coût des clics dans votre secteur. Commencez par un budget test sur quelques mots-clés précis et mesurez les demandes obtenues. Voir [quel budget marketing digital](article:budget-marketing-digital-pme).
