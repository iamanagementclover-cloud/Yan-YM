# En-tête et navigation : menu de sections, bouton principal « Lancer mon projet », bouton ☰.
# Remplacements exacts appliqués à index.html (motifs copiés depuis sections/_ref/index.base.html).
#
# - Les liens de chapitres 3D (.nav-link) disparaissent : le moteur supporte leur absence
#   (updateHeader et setupNavigation travaillent sur des listes vides).
# - Le compteur « 01 / 05 » (.header-counter, #brand-chapter) est supprimé : le moteur teste
#   l'absence de #brand-chapter.
# - #themeToggle est conservé tel quel (yan.js en dépend).
# - .contact-btn est conservé (le moteur l'écoute pour défiler vers #contact), en lien texte discret.

NAV_OLD = (
    '  <nav class="header-nav" aria-label="{{NAV_LABEL}}">\n'
    '    <a href="#slide-1" class="nav-link is-active">{{NAV_1}}</a>\n'
    '    <a href="#slide-2" class="nav-link">{{NAV_2}}</a>\n'
    '    <a href="#slide-3" class="nav-link">{{NAV_3}}</a>\n'
    '    <a href="#slide-4" class="nav-link">{{NAV_4}}</a>\n'
    '    <a href="#realisations" class="nav-x">Réalisations</a>\n'
    '    <a href="#solutions" class="nav-x">Solutions</a>\n'
    '    <a href="#produits" class="nav-x">Logiciels</a>\n'
    '  </nav>'
)

NAV_NEW = (
    '  <nav class="header-nav hd-nav" aria-label="Navigation principale">\n'
    '    <a class="nav-x hd-link" data-go href="#offres">Offres</a>\n'
    '    <a class="nav-x hd-link" data-go href="#realisations">Réalisations</a>\n'
    '    <a class="nav-x hd-link" data-go href="#methode">Méthode</a>\n'
    '    <a class="nav-x hd-link" data-go href="#apropos">À propos</a>\n'
    '    <a class="nav-x hd-link" data-go href="#faq">FAQ</a>\n'
    '  </nav>'
)

COUNTER_OLD = (
    '    <span class="header-counter" aria-hidden="true"><span id="brand-chapter">01</span>'
    '<span class="counter-sep"></span>05</span>\n'
)

CONTACT_OLD = '<a href="#contact" class="contact-btn">{{NAV_CONTACT}} <span class="btn-arrow">&#8599;</span></a>'

# Contact : lien texte discret, sans la flèche ↗ réservée aux liens externes du site.
CONTACT_NEW = (
    '<a href="#contact" class="contact-btn">{{NAV_CONTACT}}</a>\n'
    '    <a class="hd-cta" data-go href="#projet" data-hd-cta="header"><span class="hd-cta-label">Lancer mon projet</span>'
    '<svg class="hd-cta-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>\n'
    '    <button type="button" class="hd-burger" aria-expanded="false" aria-controls="hdMenu" aria-label="Ouvrir le menu">'
    '<span class="hd-burger-box" aria-hidden="true"><span></span><span></span><span></span></span></button>'
)

# Logo : version légère (WebP 370×120, 34 Ko au lieu de 277 Ko), nette jusqu'à 2,5× en 48 px
# et 3× en 38 px. width/height inchangés pour réserver le ratio avant le chargement.
LOGO_OLD = '<img class="brand-logo" src="./assets/yan/logo-neon-header.png" alt="{{BRAND}}" width="371" height="120">'
LOGO_NEW = '<img class="brand-logo" src="./assets/header-logo.webp" alt="{{BRAND}}" width="371" height="120">'

HTML_REPS = [
    (LOGO_OLD, LOGO_NEW),
    (NAV_OLD, NAV_NEW),
    (COUNTER_OLD, ''),
    (CONTACT_OLD, CONTACT_NEW),
]

APP_REPS = []
