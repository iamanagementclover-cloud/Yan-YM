# Chapitres 3D de l'accueil (préfixe ch-) : #slide-1 à #slide-4, préchargeur, fenêtres des chapitres.
# Motifs « ancien » copiés caractère pour caractère depuis sections/_ref/index.base.html et
# sections/_ref/app.base.js. Les {{...}} restants sont remplis par build_site.py depuis site.json :
# aucun nouveau jeton n'est introduit (les textes ajoutés sont écrits en dur ici).
#
# - Chapitre 1 : titre en h1 (le seul de la page), surtitre « pour qui », deux boutons
#   (configurateur, réalisations) et la preuve « Réponse sous 2 h en semaine ».
# - Chapitre 3 : les quatre bénéfices deviennent des « portes » cliquables (data-go) : les trois
#   premières mènent à l'onglet correspondant de #offres (script.js), la quatrième au configurateur.
# - Chapitre 4 : chiffres lus correctement par les lecteurs d'écran (le compteur animé est masqué
#   pour eux, la valeur finale est donnée en texte), puis le lien « Voir nos réalisations ».
#   Deux chiffres seulement (8 sites, 5 logiciels) : le 3e de site.json (« 10 secteurs ») reste masqué
#   tant qu'il n'est pas confirmé (A-VALIDER.md). Pour le réafficher : ajouter figure(3) ci-dessous.
# - Préchargeur : attente maximale ramenée de 15 / 17 s à 2,5 / 3 s (les textes s'affichent sans le
#   moteur 3D s'il tarde, voir script.js), compteur animé masqué aux lecteurs d'écran.
# - Moteur : fenêtres des chapitres resserrées pour la scène raccourcie (style.css : 560vh).

ARROW = ('<svg class="ch-arrow" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'
         '<path d="M5 12h14M13 6l6 6-6 6"/></svg>')

SLIDE1_OLD = '''<div class="slide" id="slide-1">
  <h2 class="slide-title">{{T1_A}} <br>{{T1_B}}</h2>
  <div class="desc-row">
    <p class="slide-desc col-1">{{LEAD_1}}</p>
  </div>
</div>'''

# « Faites défiler » + « Passer l'intro » : placé juste après l'en-tête (et non en fin de page)
# pour être le premier arrêt clavier après le menu, comme un lien d'évitement classique.
# Affiché par script.js uniquement pendant la scène 3D.
DOCK = '''<div class="ch-dock" id="chDock">
  <p class="ch-hint" aria-hidden="true"><span class="ch-hint-track"><span class="ch-hint-dot"></span></span>Faites défiler</p>
  <a class="ch-skip" id="chSkip" href="#offres">Passer l'intro<span class="ch-skip-arrow" aria-hidden="true">&darr;</span></a>
</div>

'''

SLIDE1_NEW = DOCK + f'''<div class="slide" id="slide-1">
  <p class="ch-eyebrow"><span class="ch-eyebrow-dot" aria-hidden="true"></span><span><span class="ch-eyebrow-pre">Agence digitale · </span>hôtels, commerces, entrepreneurs</span></p>
  <h1 class="slide-title">{{{{T1_A}}}} <br>{{{{T1_B}}}}</h1>
  <div class="desc-row">
    <p class="slide-desc col-1">{{{{LEAD_1}}}}</p>
  </div>
  <div class="ch-actions">
    <a class="ch-cta ch-cta-main" data-go href="#projet" data-ch-cta="accueil-projet"><span>Lancer mon projet</span>{ARROW}</a>
    <a class="ch-cta ch-cta-alt" data-go href="#realisations" data-ch-cta="accueil-realisations"><span>Voir les réalisations</span></a>
  </div>
  <p class="ch-proof"><span class="ch-pulse" aria-hidden="true"></span>Réponse sous 2&nbsp;h en semaine</p>
  <ul class="ch-services" aria-label="Nos services"><li><a class="ch-svc" data-go href="#offres" data-ch-door="attirer">Sites web</a></li><li><a class="ch-svc ch-svc-hot" data-go href="#offres" data-ch-door="connaitre">Réseaux sociaux</a></li><li><a class="ch-svc ch-svc-hot" data-go href="#offres" data-ch-door="connaitre">Publicité</a></li><li><a class="ch-svc ch-svc-hot" data-go href="#offres" data-ch-door="connaitre">E-mails marketing</a></li><li><a class="ch-svc" data-go href="#offres" data-ch-door="gerer">Logiciels de gestion</a></li><li><a class="ch-svc" data-go href="#offres" data-ch-door="temps">IA &amp; automatisations</a></li></ul>
</div>'''

BENEFITS_OLD = '''  <ul class="benefits">
    <li class="benefit"><span class="benefit-icon" aria-hidden="true">{{ICON_1}}</span><p>{{BENEFIT_1}}</p></li>
    <li class="benefit"><span class="benefit-icon" aria-hidden="true">{{ICON_2}}</span><p>{{BENEFIT_2}}</p></li>
    <li class="benefit"><span class="benefit-icon" aria-hidden="true">{{ICON_3}}</span><p>{{BENEFIT_3}}</p></li>
    <li class="benefit"><span class="benefit-icon" aria-hidden="true">{{ICON_4}}</span><p>{{BENEFIT_4}}</p></li>
  </ul>'''


def door(n, href, key, extra=''):
    return (f'    <li class="benefit"><a class="ch-door{extra}" data-go href="{href}" data-ch-door="{key}">'
            f'<span class="benefit-icon" aria-hidden="true">{{{{ICON_{n}}}}}</span>'
            f'<span class="ch-door-txt">{{{{BENEFIT_{n}}}}}</span>{ARROW}</a></li>')


BENEFITS_NEW = '\n'.join([
    '  <ul class="benefits ch-doors">',
    door(1, '#offres', 'attirer'),
    door(2, '#offres', 'connaitre'),
    door(3, '#offres', 'gerer'),
    door(4, '#offres', 'temps'),
    '  </ul>',
])

FIGURES_OLD = '''  <dl class="figures">
    <div class="figure"><dt><span class="figure-value" data-count="{{F1_VALUE}}" data-decimals="{{F1_DECIMALS}}">{{F1_VALUE}}</span>{{F1_SUFFIX}}</dt><dd>{{F1_LABEL}}</dd></div>
    <div class="figure"><dt><span class="figure-value" data-count="{{F2_VALUE}}" data-decimals="{{F2_DECIMALS}}">{{F2_VALUE}}</span>{{F2_SUFFIX}}</dt><dd>{{F2_LABEL}}</dd></div>
    <div class="figure"><dt><span class="figure-value" data-count="{{F3_VALUE}}" data-decimals="{{F3_DECIMALS}}">{{F3_VALUE}}</span>{{F3_SUFFIX}}</dt><dd>{{F3_LABEL}}</dd></div>
  </dl>'''


def figure(n):
    return (f'    <div class="figure"><dt><span class="figure-value" aria-hidden="true" data-count="{{{{F{n}_VALUE}}}}" '
            f'data-decimals="{{{{F{n}_DECIMALS}}}}">{{{{F{n}_VALUE}}}}</span>'
            f'<span class="ch-sr">{{{{F{n}_VALUE}}}}</span>{{{{F{n}_SUFFIX}}}}</dt><dd>{{{{F{n}_LABEL}}}}</dd></div>')


FIGURES_NEW = '\n'.join([
    '  <dl class="figures">',
    figure(1), figure(2),
    '  </dl>',
    f'  <a class="ch-more" data-go href="#realisations" data-ch-cta="preuves-realisations"><span>Voir nos réalisations</span>{ARROW}</a>',
])

LOADER_OLD = '''  setTimeout(function () { window.__glassLoader.done(); }, 15000);   // never trap the visitor
  setTimeout(finish, 17000);'''

LOADER_NEW = '''  setTimeout(function () { window.__glassLoader.done(); }, 2500);   // never trap the visitor: text shows fast, even on a slow phone
  setTimeout(finish, 3000);'''

# Le compteur 00 -> 100 change à chaque image : dans la zone role="status" (annoncée d'office), un
# lecteur d'écran enchaînerait les pourcentages. Il devient purement visuel, le texte du chargeur reste.
LOADER_VALUE_OLD = '<span class="loader-value">'
LOADER_VALUE_NEW = '<span class="loader-value" aria-hidden="true">'

HTML_REPS = [
    (SLIDE1_OLD, SLIDE1_NEW),
    (BENEFITS_OLD, BENEFITS_NEW),
    (FIGURES_OLD, FIGURES_NEW),
    (LOADER_OLD, LOADER_NEW),
    (LOADER_VALUE_OLD, LOADER_VALUE_NEW),
]

# Scène raccourcie (900vh -> 560vh) : les écrans sans texte entre deux chapitres passent de
# ~0,11 à ~0,07-0,11 de la scène, soit moins d'un demi-écran de défilement. Les transitions
# de la caméra (cameraFrame) restent dans les intervalles, le chapitre 2 -> 3 garde sa pause
# pour la recomposition du verre.
WINDOWS_OLD = 'const SLIDE_WINDOWS = [[-0.10, 0.15], [0.26, 0.43], [0.54, 0.71], [0.82, 1.05]];'
WINDOWS_NEW = 'const SLIDE_WINDOWS = [[-0.10, 0.16], [0.25, 0.43], [0.54, 0.73], [0.80, 1.05]];   // sections/chapters : scène de 560vh'

# Intégration (moteur) :
# - Mouvement réduit : pas d'inertie du défilement, étincelles immobiles, pas d'inclinaison à la souris.
# - Réticule : html.has-reticle au premier mouvement de souris (styles.css ne masque le pointeur
#   système qu'à partir de là ; sans moteur, il reste visible).
# - Sections entre la scène et le contact (logo sorti du cadre) : 8 images/s au lieu de 30 à 60,
#   sauf pendant un mouvement de souris (le cercle du réticule suit le pointeur dans animate()).
RM_OLD = 'let mouseX = 0, mouseY = 0, targetMouseX = 0, targetMouseY = 0;'
RM_NEW = (RM_OLD + "\nconst RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;   // sections/chapters : mouvement réduit"
          "\nlet lastMouseAt = 0;")
MOUSE_OLD = ("    targetMouseX = (event.clientX / window.innerWidth) * 2 - 1;\n"
             "    targetMouseY = (event.clientY / window.innerHeight) * 2 - 1;\n"
             "    document.body.classList.remove('cursor-hidden');\n")
MOUSE_NEW = ("    if (!RM) {\n"
             "        targetMouseX = (event.clientX / window.innerWidth) * 2 - 1;\n"
             "        targetMouseY = (event.clientY / window.innerHeight) * 2 - 1;\n"
             "    }\n"
             "    lastMouseAt = performance.now();\n"
             "    document.body.classList.remove('cursor-hidden');\n"
             "    document.documentElement.classList.add('has-reticle');\n")
FPS_OLD = '    const fps = unsettled || now - lastInputAt < 1500 ? 60 : 30;'
FPS_NEW = ('    const behind = targetContact >= 1 && contactSection && contactSection.getBoundingClientRect().top > sizes.height;\n'
           '    const fps = behind && now - lastMouseAt > 1500 ? 8 : (unsettled || now - lastInputAt < 1500 ? 60 : 30);')
INERTIA_OLD = '    currentScroll += (targetScroll - currentScroll) * damping(0.025);'
INERTIA_NEW = '    currentScroll = RM ? targetScroll : currentScroll + (targetScroll - currentScroll) * damping(0.025);'
SPARKS_OLD = '    // 2. sparks physics, accelerated/turbulent on fast scroll\n    if (sparkParticles) {'
SPARKS_NEW = '    // 2. sparks physics, accelerated/turbulent on fast scroll\n    if (sparkParticles && !RM) {'

APP_REPS = [
    (WINDOWS_OLD, WINDOWS_NEW),
    (RM_OLD, RM_NEW),
    (MOUSE_OLD, MOUSE_NEW),
    (FPS_OLD, FPS_NEW),
    (INERTIA_OLD, INERTIA_NEW),
    (SPARKS_OLD, SPARKS_NEW),
]
