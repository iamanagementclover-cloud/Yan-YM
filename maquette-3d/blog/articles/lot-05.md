---
titre: Un site pensé d'abord pour le mobile : pourquoi c'est vital à Madagascar
seo: Site mobile first : pourquoi c'est vital à Madagascar
slug: site-mobile-first
categorie: Sites web
mot_cle: site adapté mobile
mots_cles: mobile first, site responsive, navigation smartphone
description: L'accès à Internet passe surtout par le téléphone à Madagascar. Comment concevoir un site d'abord pour le mobile : lisibilité, boutons, poids, contact.
---
À Madagascar, Internet se consulte surtout sur téléphone. Selon [DataReportal](https://datareportal.com/reports/digital-2026-madagascar), le pays compte bien plus de connexions mobiles que d'internautes, signe que le téléphone est la porte d'entrée principale. Les voyageurs étrangers, eux, préparent souvent leur séjour sur ordinateur, mais cherchent un restaurant ou une activité sur place avec leur smartphone. Un site doit donc être conçu d'abord pour le mobile.

## « Responsive » ne suffit pas

Un site « responsive » s'adapte à la taille de l'écran. C'est le minimum. Un site « mobile first » va plus loin : il est pensé d'abord pour le téléphone, puis enrichi pour l'ordinateur. La différence se voit dans les priorités : sur mobile, chaque élément doit mériter sa place.

## Les règles d'un bon site mobile

### Le message en premier
Sur un petit écran, le visiteur voit d'abord quelques lignes. Elles doivent dire ce que vous proposez et lui donner une action : réserver, écrire, appeler.

### Des boutons faciles à toucher
Un bouton doit mesurer environ la taille d'un doigt, avec de l'espace autour. Les liens minuscules collés les uns aux autres font rater des clics, et des clients.

### Un texte lisible sans zoomer
Une taille de texte confortable (autour de 16 pixels), des lignes courtes, un bon contraste entre le texte et le fond, y compris en plein soleil.

### Le contact à portée de pouce
Un bouton WhatsApp ou d'appel toujours visible, par exemple en bas de l'écran. C'est souvent le premier réflexe de vos clients.

### Des formulaires courts
Sur mobile, chaque champ à remplir est un effort. Demandez le strict nécessaire, utilisez les bons types de clavier (numérique pour le téléphone, e-mail pour l'adresse).

### Pas de fenêtres qui gênent
Les fenêtres surgissantes qui couvrent tout l'écran agacent et peuvent être pénalisées par Google sur mobile. Préférez des bandeaux discrets.

## Le poids, ennemi numéro un

Sur une connexion mobile moyenne, chaque mégaoctet compte. Images compressées, vidéos chargées seulement si on les lance, peu de scripts externes : un site léger s'affiche vite et consomme moins de données à vos visiteurs. Notre guide technique : [un site rapide même avec une connexion faible](article:vitesse-site-connexion-lente).

## Google regarde d'abord la version mobile

Google évalue principalement la version mobile des sites pour les classer. Un contenu absent ou dégradé sur mobile est un contenu que Google prend moins en compte. Voir [référencement naturel à Madagascar](article:referencement-naturel-madagascar).

## Comment tester votre site

1. Ouvrez-le sur votre propre téléphone, en 4G, hors Wi-Fi.
2. Essayez de faire l'action principale (réserver, écrire) en moins de trente secondes.
3. Faites le test avec quelqu'un qui ne connaît pas votre site, et observez sans aider.
4. Utilisez l'outil PageSpeed Insights de Google pour mesurer la vitesse mobile.

## Questions fréquentes

### Faut-il une application mobile ?
Rarement pour une PME. Un site mobile bien conçu suffit dans la grande majorité des cas et évite de demander un téléchargement.

### Mon site actuel n'est pas adapté au mobile : refonte obligatoire ?
Souvent, oui, car l'adaptation après coup donne des résultats moyens. Voir [refonte de site : les signes qu'il est temps](article:refonte-site-internet).
=====
---
titre: Un site rapide même avec une connexion faible
seo: Site web rapide avec une connexion lente : la méthode
slug: vitesse-site-connexion-lente
categorie: Sites web
mot_cle: vitesse site web
mots_cles: optimiser temps de chargement, site léger, PageSpeed
description: Images, polices, scripts, hébergement, cache : les techniques concrètes pour qu'un site s'affiche vite, même avec une connexion mobile moyenne.
---
Un visiteur qui attend trop longtemps qu'une page s'affiche s'en va, souvent vers un concurrent. Sur les connexions mobiles inégales que connaissent beaucoup de vos visiteurs, à Madagascar comme ailleurs, la vitesse n'est pas un luxe : c'est une condition pour être lu. Voici ce qui ralentit un site et comment y remédier.

## Mesurer avant d'optimiser

Testez votre site avec PageSpeed Insights de Google, en version mobile. Retenez surtout trois indicateurs, les Core Web Vitals :

- **LCP** : le temps d'affichage du plus grand élément visible (souvent l'image principale) ;
- **INP** : la réactivité quand on touche un bouton ;
- **CLS** : la stabilité de la page (les éléments qui sautent pendant le chargement).

Testez aussi à la main, sur un téléphone, en 4G ou en 3G.

## 1. Les images, premier coupable

Dans la plupart des sites lents, les images pèsent trop lourd.

- Redimensionnez-les à la taille réellement affichée : inutile d'envoyer une photo de 4000 pixels pour un affichage de 800.
- Utilisez des formats modernes (WebP, AVIF) avec une compression raisonnable.
- Chargez les images à la demande (`loading="lazy"`), sauf l'image principale du haut de page.
- Indiquez toujours la largeur et la hauteur pour éviter les sauts de mise en page.

Voir aussi [images et référencement](article:seo-images).

## 2. Les vidéos

Une vidéo en arrière-plan qui se lance automatiquement peut peser plus que tout le reste du site. Préférez une image d'aperçu et une lecture au clic, ou une vidéo très courte et fortement compressée.

## 3. Les polices de caractères

Chaque police, chaque graisse est un fichier à télécharger. Limitez-vous à une ou deux familles, hébergez-les sur votre site, et n'incluez que les graisses utilisées.

## 4. Les scripts et extensions

Widgets de réseaux sociaux, outils de chat, compteurs, sliders : chacun ajoute du poids et du temps. Gardez seulement ce qui sert vraiment. Sur WordPress, chaque extension mérite cette question.

## 5. L'hébergement et le cache

Un serveur lent ralentit tout. Choisissez un hébergement réputé, avec un réseau de diffusion (CDN) qui sert vos fichiers depuis un point proche du visiteur. Activez la mise en cache pour que les pages déjà visitées s'affichent instantanément. Voir [bien choisir son hébergement](article:hebergement-site-web).

## 6. Penser « léger » dès la conception

Le plus efficace est d'éviter le poids dès le départ : une page d'accueil sobre, un design qui ne dépend pas de dizaines de fichiers, un code propre. C'est souvent un argument en faveur d'un site bien construit plutôt que d'un thème surchargé. Voir [WordPress ou site sur mesure](article:wordpress-ou-sur-mesure).

## Pourquoi c'est aussi bon pour Google

La vitesse et l'expérience sur mobile font partie des signaux que Google prend en compte. Surtout, un site rapide garde ses visiteurs plus longtemps et convertit mieux : c'est là que se joue l'essentiel.

## Questions fréquentes

### Quel temps de chargement viser ?
Le plus court possible. Visez que le contenu principal s'affiche en moins de 2,5 secondes sur mobile, comme le recommande Google pour le LCP.

### Un site avec beaucoup de photos peut-il être rapide ?
Oui, avec des images bien compressées et chargées à la demande. Une galerie de cinquante photos peut rester légère.
=====
---
titre: Nom de domaine : .mg, .com ou .fr ?
seo: Nom de domaine .mg, .com ou .fr : lequel choisir ?
slug: nom-de-domaine-mg
categorie: Sites web
mot_cle: nom de domaine Madagascar
mots_cles: extension .mg, choisir nom de domaine, réserver un domaine
description: Quelle extension choisir pour une entreprise à Madagascar, comment trouver un bon nom de domaine et pourquoi il doit être enregistré à votre nom.
---
Le nom de domaine est l'adresse de votre site : celle que vous imprimez sur vos cartes, que vos clients tapent et que Google associe à votre marque. Il se choisit une fois et vous suit longtemps. Voici comment bien le choisir.

## Choisir l'extension

### Le .mg
L'extension nationale de Madagascar. Elle signale clairement un ancrage local, utile si vos clients sont surtout à Madagascar. Les conditions et la procédure d'enregistrement dépendent du registre national et des revendeurs agréés : renseignez-vous sur les délais et les justificatifs demandés.

### Le .com
L'extension la plus connue au monde. Elle convient bien si votre clientèle est internationale, comme dans le tourisme. Les noms courts sont souvent déjà pris : il faut parfois être créatif.

### Le .fr, le .re et les autres
Pertinents si vous ciblez spécifiquement la France ou La Réunion, mais moins pour une entreprise installée à Madagascar.

### Et pour Google ?
Une extension nationale comme le .mg peut aider Google à comprendre que vous visez Madagascar. Une extension générique comme le .com laisse plus de souplesse pour l'international. Dans les deux cas, ce sont surtout vos contenus et votre fiche Google qui déterminent où vous apparaissez.

## Les règles d'un bon nom

- **Court et facile à dire** : on doit pouvoir le donner au téléphone sans l'épeler trois fois.
- **Proche de votre marque** : idéalement votre nom commercial exact.
- **Sans tirets ni chiffres** si possible, sources d'erreurs.
- **Sans accent** : même si les accents sont techniquement possibles, ils compliquent la saisie et les adresses e-mail.
- **Avec un mot-clé seulement si c'est naturel** : « hotel-plage-nosybe » est moins mémorable qu'un nom de marque.

## Protéger son nom

Si votre budget le permet, réservez aussi les variantes principales (.com et .mg, par exemple) et redirigez-les vers votre site. Cela évite qu'un tiers les utilise.

## La règle absolue : à votre nom

Le nom de domaine doit être enregistré au nom de votre entreprise, avec un accès que vous contrôlez. Trop d'entreprises découvrent, au moment de changer de prestataire, que leur domaine appartient à l'ancien. Voir [être propriétaire de son site et de son nom de domaine](article:proprietaire-site-nom-domaine).

## Ne pas oublier le renouvellement

Un domaine se renouvelle chaque année (ou pour plusieurs années). Un renouvellement oublié peut couper votre site et vos e-mails, et le nom peut être racheté par un tiers. Activez le renouvellement automatique et gardez une adresse e-mail de contact à jour.

## Les adresses e-mail

Votre domaine permet aussi des adresses professionnelles comme contact@votrenom.com. Elles inspirent bien plus confiance qu'une adresse gratuite, surtout auprès des clients étrangers.

## Questions fréquentes

### Puis-je changer de nom de domaine plus tard ?
Oui, mais c'est délicat : il faut rediriger toutes les anciennes adresses vers les nouvelles pour ne pas perdre votre référencement.

### Le nom de domaine est-il inclus avec l'hébergement ?
Souvent la première année. Vérifiez le prix de renouvellement et à qui le domaine est enregistré.
=====
---
titre: Hébergement web : bien choisir pour un site professionnel
seo: Hébergement web : comment choisir pour un site pro
slug: hebergement-site-web
categorie: Sites web
mot_cle: hébergement site web
mots_cles: hébergeur web, serveur site internet, CDN
description: Mutualisé, cloud, hébergement statique, CDN, sauvegardes, support : les critères pour choisir l'hébergement d'un site professionnel.
---
L'hébergement, c'est l'endroit où vivent les fichiers de votre site. On n'y pense jamais quand tout va bien, et beaucoup quand le site est lent ou en panne en pleine saison. Le bon choix dépend du type de site, du trafic attendu et de qui s'en occupera.

## Les grandes familles d'hébergement

### L'hébergement mutualisé
Votre site partage un serveur avec d'autres. Économique et simple, il convient à de nombreux sites vitrines. Ses performances varient selon l'hébergeur et le nombre de voisins.

### Le serveur privé virtuel (VPS) et le cloud
Des ressources réservées, plus de puissance et de contrôle, mais une administration technique à assurer. Pertinent pour une boutique en ligne active ou une application métier.

### L'hébergement statique avec CDN
Pour les sites qui n'ont pas besoin d'une base de données à chaque visite, les fichiers sont servis depuis un réseau mondial de serveurs. Résultat : rapidité, sécurité et coûts faibles. Le site de YAN AGENCY lui-même est servi de cette manière.

### L'hébergement géré par la plateforme
Les outils de création de sites en ligne incluent l'hébergement. Simple, mais vous dépendez de la plateforme et de ses tarifs.

## Les critères qui comptent

| Critère | Pourquoi |
|---|---|
| Vitesse | Un serveur lent ralentit chaque page |
| CDN | Sert le site depuis un point proche du visiteur |
| Disponibilité | Un site en panne ne vend rien |
| Sauvegardes | Pouvoir revenir en arrière après une erreur ou un piratage |
| Certificat HTTPS | Indispensable pour la confiance et pour Google |
| Support | Quelqu'un de joignable en cas de problème |
| Localisation des données | À considérer selon les données que vous traitez |

## Où sont vos visiteurs ?

Si vos clients sont en Europe et à Madagascar, un CDN avec des points de présence sur plusieurs continents est un vrai plus : chacun reçoit le site depuis un serveur proche. Voir [un site rapide même avec une connexion faible](article:vitesse-site-connexion-lente).

## Les sauvegardes : non négociables

Vérifiez à quelle fréquence le site est sauvegardé, combien de temps les copies sont conservées, et surtout comment les restaurer. Une sauvegarde jamais testée est une promesse. Voir [sécurité d'un site web](article:securite-site-web).

## À qui appartient le compte ?

Comme pour le nom de domaine, l'hébergement doit être à votre nom ou, au minimum, vous devez pouvoir récupérer tous les fichiers et la base de données à tout moment. Voir [être propriétaire de son site](article:proprietaire-site-nom-domaine).

## Questions fréquentes

### L'hébergement gratuit est-il une bonne idée ?
Pour un test, peut-être. Pour un site professionnel, rarement : publicités, limites, lenteurs et absence de garantie.

### Faut-il un hébergeur à Madagascar ?
Pas nécessairement. Un hébergeur international avec un bon CDN offre souvent de meilleures performances pour une clientèle répartie sur plusieurs continents.
=====
---
titre: WordPress ou site sur mesure : que choisir ?
seo: WordPress ou site sur mesure : avantages et limites
slug: wordpress-ou-sur-mesure
categorie: Sites web
mot_cle: WordPress ou site sur mesure
mots_cles: CMS, créer site WordPress, développement web sur mesure
description: WordPress, outils en ligne ou développement sur mesure : avantages, limites et bon choix selon votre projet, votre budget et votre autonomie.
---
WordPress fait tourner une grande partie des sites du monde. Les outils de création en ligne promettent un site en quelques heures. Le développement sur mesure promet un site unique et rapide. Chacun a raison dans certains cas. Le bon choix dépend de ce que le site doit faire et de qui le fera vivre.

## WordPress

Un système de gestion de contenu libre, avec des milliers de thèmes et d'extensions.

**Avantages**
- Vous modifiez vous-même textes, images et articles.
- Un écosystème immense : boutique (WooCommerce), formulaires, référencement, langues.
- De nombreux prestataires savent l'utiliser : vous n'êtes pas prisonnier d'un seul.

**Limites**
- Il faut des mises à jour régulières du cœur, du thème et des extensions, sous peine de failles de sécurité.
- Les thèmes « tout-en-un » sont souvent lourds et ralentissent le site.
- Trop d'extensions créent des conflits et des lenteurs.

## Les outils de création en ligne

Des plateformes où l'on construit son site par glisser-déposer, hébergement inclus.

**Avantages** : rapide à mettre en place, peu de maintenance technique.

**Limites** : abonnement permanent, personnalisation limitée, performances et référencement parfois moyens, et dépendance à la plateforme pour toujours.

## Le développement sur mesure

Un site conçu et codé pour vos besoins exacts.

**Avantages**
- Rapidité : seul le code nécessaire est chargé.
- Design unique, fidèle à votre marque.
- Fonctions spécifiques possibles : connexion à un logiciel de gestion, configurateur, espace client.
- Moins de surface d'attaque qu'un site rempli d'extensions.

**Limites**
- Les modifications de structure demandent un développeur, sauf si un outil d'édition est prévu.
- Le choix du prestataire est crucial : exigez la remise du code source.

## Comment choisir

| Votre besoin | Option conseillée |
|---|---|
| Publier souvent des articles vous-même | WordPress ou un CMS |
| Petit budget, besoin simple, autonomie | Outil en ligne ou WordPress |
| Vitesse maximale, image haut de gamme | Sur mesure |
| Fonctions métier spécifiques | Sur mesure |
| Boutique standard | WooCommerce ou plateforme e-commerce |

## Les questions à poser à votre prestataire

- Qui fera les mises à jour, et à quel rythme ?
- Pourrai-je modifier mes contenus seul ?
- Le code ou les fichiers me seront-ils remis ?
- Le site sera-t-il rapide sur mobile ? Demandez des exemples mesurés.

Voir [choisir son agence digitale](article:choisir-agence-digitale).

## Questions fréquentes

### WordPress est-il mauvais pour le référencement ?
Non. Un site WordPress bien construit se positionne très bien. C'est la qualité du contenu et de la construction qui compte, pas l'outil.

### Peut-on passer de WordPress au sur-mesure plus tard ?
Oui, à l'occasion d'une refonte, en veillant à rediriger les anciennes adresses. Voir [refonte de site](article:refonte-site-internet).
