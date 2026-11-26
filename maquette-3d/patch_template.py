"""Greffe les sections YAN AGENCY sur le fork du template Premium 3D Glass.

    python -X utf8 patch_template.py

Idempotent : repart toujours de index.html.orig / app.js.orig.
"""
import pathlib
import re
import shutil

HERE = pathlib.Path(__file__).resolve().parent
TPL = HERE / 'template'
SOURCE = HERE.parent / 'index-backup-avant-3d-glass.html'   # ancien site : icônes des secteurs
WA = 'https://wa.me/261321926659?text=' + 'Bonjour%20YAN%20AGENCY%2C%20je%20souhaite%20discuter%20d%27un%20projet.'

WA_ICON = ('<svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M16.004 3C9.377 3 4 8.373 4 15c0 2.34.64 4.53 1.75 6.41L4 29l7.78-1.7A11.94 11.94 0 0 0 16.004 27C22.63 27 28 21.63 28 15S22.63 3 16.004 3zm0 21.8c-1.98 0-3.830-.55-5.410-1.5l-.39-.23-4.62 1.01 1-4.5-.25-.4A9.77 9.77 0 0 1 5.2 15c0-5.96 4.85-10.8 10.8-10.8S26.8 9.04 26.8 15 21.96 24.8 16.004 24.8zm5.98-8.13c-.33-.16-1.93-.95-2.23-1.06-.3-.11-.52-.16-.74.16-.22.33-.85 1.06-1.04 1.270-.19.22-.38.24-.71.08-.33-.16-1.38-.51-2.63-1.63-.97-.87-1.63-1.94-1.82-2.27-.19-.33-.02-.5.14-.67.14-.14.33-.38.49-.57.16-.19.22-.33.33-.55.11-.22.05-.41-.03-.57-.08-.16-.74-1.78-1.01-2.44-.27-.64-.54-.55-.74-.56h-.63c-.22 0-.57.08-.87.41-.3.33-1.14 1.11-1.14 2.72s1.17 3.15 1.33 3.37c.16.22 2.3 3.51 5.57 4.92.78.34 1.39.54 1.86.69.78.25 1.490.21 2.050.13.63-.09 1.93-.79 2.2-1.55.27-.76.27-1.41.19-1.55-.08-.14-.3-.22-.63-.38z"/></svg>')
CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>'

THEME_BOOT = "<script>(function(){var t='light';try{t=localStorage.getItem('yan-theme')||'light';}catch(e){}document.documentElement.setAttribute('data-theme',t==='dark'?'dark':'light');})();</script>\n"
THEME_BUTTON = '<button type="button" class="theme-toggle" id="themeToggle" aria-label="Passer au thème sombre" aria-pressed="false"><svg class="i-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg><svg class="i-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg></button>\n    '


def metier_items():
    html = SOURCE.read_text(encoding='utf-8')
    block = re.search(r'<div class="marquee-set">(.*?)</div>', html[html.index('marquee-metiers'):], re.S).group(1)
    return re.findall(r'<span class="metier-item">.*?</span>', block, re.S)


SERVICES = [
    ('sites-professionnels', 'Sites vitrines', "Un design sur mesure, rapide sur mobile, construit pour transformer chaque visite en prise de contact.", ['Design personnalisé', 'Mobile-first', 'SEO inclus'], 'site-web-madagascar'),
    ('ecommerce-reservation', 'E-commerce & réservation', "Catalogue, panier, commande WhatsApp ou paiement en ligne : vos clients achètent sans friction.", ['Catalogue', 'Commande WhatsApp', 'Suivi des commandes'], 'boutique-en-ligne'),
    ('gestion-stocks', 'Gestion des stocks', "Seuils d'alerte et prévisions par IA : vous anticipez les ruptures au lieu de les subir.", ["Seuils d'alerte", 'Alerte IA', 'Multi-produits'], 'orbit'),
    ('devis-facturation', 'Devis & facturation', "Factures numérotées automatiquement, reçus scannés par IA, trésorerie suivie en temps réel.", ['Scan IA', 'Numérotation auto', 'Trésorerie'], 'orbit'),
    ('gestion-entreprise', "Gestion d'entreprise", "Clients, fournisseurs et rapports réunis dans un tableau de bord unique et lisible.", ['Clients & fournisseurs', 'Rapports'], 'orbit'),
    ('ia-automatisation', 'Automatisation & IA', "Des automatisations concrètes qui libèrent vos équipes des tâches à faible valeur.", ['Assistant IA', 'Workflows', 'Gain de temps'], 'automatisation'),
]

PROJECTS = [
    ('maxi-market', 'Maxi Market', 'E-commerce', "Courses en ligne : commande sur le site ou par WhatsApp, livraison en moins de 3 h.", 'https://maximarket.mg/fr', ''),
    ('fleur-dylang', "Hôtel Fleur d'Ylang", 'Hôtellerie', "Site vitrine d'un boutique-hôtel, au service d'une expérience de charme.", 'https://www.hotelfleurdylang-nosybe.com/home', ''),
    ('vaovao-hotel', 'VaoVao Hotel', 'Hôtellerie', "Hébergement familial en bord de mer : chambres et appartements présentés pour déclencher la réservation.", 'https://www.vaovaohotel.com', ''),
    ('immersion-evasion', 'Immersion Evasion', 'Agence de voyage', "Retraites immersives bien-être et culture, racontées avec soin.", 'https://www.immersion-evasion.com', ' invert'),
    ('nosy-mitsio', 'Nosy Mitsio', 'Tourisme', "Excursions et séjours premium dans un archipel préservé, réservables en quelques clics.", 'https://www.nosymitsio.com', ''),
    ('akonba-kite', 'Akomba Kite', 'Tourisme & sport', "École de kitesurf certifiée IKO : cours, location et réservation en ligne.", 'https://www.kitesurfnosybe.com/fr', ''),
    ('bat-store', "Bat'Store", 'Quincaillerie', "Quincaillerie en ligne : outillage, plomberie et électricité livrés rapidement.", 'https://bat-store.com', ''),
    ('villa-telococo', 'Villa Telococo', 'Hôtellerie', "Villa, appartement et bungalow autour d'une grande piscine et d'un jardin tropical, à Nosy Be.", 'https://villatelococo.com', ''),
]

PRODUCTS = [
    ('lemon', 'Lemon', 'Logiciel hôtelier PMS & POS', "Réservations, chambres, restaurant et facturation réunis dans une seule application, pour petits comme grands hôtels."),
    ('orbit', 'Orbit', 'Caisse intelligente', "Caisse, stock, comptabilité, RH et CRM pilotés par l'IA, pensés pour les commerces et les PME."),
    ('mahay-ia', 'Mahay IA', "Formation à l'IA", "123 leçons en français, sans jargon, pour maîtriser l'intelligence artificielle au quotidien."),
    ('jarvis', 'Jarvis', 'Employé IA', "Traite vos e-mails, relance vos clients et gère l'administratif 24 h/24, connecté à vos outils."),
    ('tany3d', 'Tany 3D', 'Visualisation 3D', "Visualisation architecturale : vos plans 2D deviennent des visites 3D immersives en 48 h.", 'https://tany3d.web.app'),   # lien direct, pas de fiche
]

ENGAGEMENTS = ['Design réellement sur mesure', 'Sites rapides sur mobile', 'Livraison en 2 semaines maximum',
               'Accompagnement après le lancement', 'Communication claire, sans jargon', 'Solutions évolutives dans le temps']

STEPS = [
    ('01', 'Nous écoutons votre projet', "Un premier échange pour comprendre votre activité, vos objectifs et votre budget. Vous repartez avec une vision claire."),
    ('02', 'Nous cadrons la solution', "Structure, design et fonctionnalités sont définis et validés avec vous avant la moindre ligne de code."),
    ('03', 'Nous livrons en 2 semaines', "Développement, tests et mise en ligne dans le délai annoncé, puis un accompagnement pour bien démarrer."),
]


def head(eyebrow, title, lead=''):
    lead_html = f'<p class="yx-lead">{lead}</p>' if lead else ''
    return (f'<div class="yx-head"><p class="yx-eyebrow"><span class="eyebrow-dot"></span>{eyebrow}</p>'
            f'<h2 class="yx-title">{title}</h2>{lead_html}</div>')


def extras_legacy():
    """Ancienne page (avant la refonte conversion), gardée pour référence."""
    out = ['<div class="yx" id="yx">']
    # bandeau secteurs
    out.append('<section class="yx-band" aria-label="Secteurs accompagnés"><p class="yx-band-label">Secteurs accompagnés</p>'
               '<div class="mq"><div class="mq-track" style="--mq-dur:42s"><div class="mq-set">'
               + ''.join(metier_items()) + '</div></div></div></section>')
    # services
    cards = ''.join(
        f'<article class="svc"><div class="svc-thumb"><img src="./assets/yan/services/{img}.jpg" alt="" loading="lazy"></div>'
        f'<div class="svc-body"><h3>{t}</h3><p>{p}</p><div class="svc-tags">{"".join(f"<span>{x}</span>" for x in tags)}</div>'
        f'<button type="button" class="yx-link" data-sol="{sol}">En savoir plus <span aria-hidden="true">&#8599;</span></button></div></article>'
        for img, t, p, tags, sol in SERVICES)
    out.append(f'<section class="yx-sec" id="expertises">{head("Expertises", "Tout ce dont votre activité<br>a besoin pour grandir.", "Du site vitrine au logiciel sur mesure, chaque solution répond à un enjeu concret : vendre, organiser, gagner du temps.")}<div class="svc-grid">{cards}</div></section>')
    # video
    out.append('<section class="yx-video" aria-label="Présentation vidéo"><video id="yxVideo" src="./assets/yan/presentation.mp4" autoplay muted loop playsinline preload="metadata"></video>'
               '<button type="button" class="yx-mute" id="yxMute" aria-label="Activer le son">Son <span>off</span></button></section>')
    # réalisations
    projs = ''.join(
        f'<article class="proj" style="background-image:url(\'./assets/yan/shots/{slug}.jpg\')">'
        f'<div class="proj-logo"><img class="{cls.strip()}" src="./assets/yan/logos/{slug}.png" alt="{name}" loading="lazy"></div>'
        f'<span class="chip">{tag}</span><h3>{name}</h3><p>{desc}</p>'
        f'<a class="yx-link" href="{url}" target="_blank" rel="noopener">Voir le site <span aria-hidden="true">&#8599;</span></a></article>'
        for slug, name, tag, desc, url, cls in PROJECTS)
    out.append(f'<section class="yx-sec yx-full" id="realisations">{head("Réalisations", "Ils nous confient<br>leur présence en ligne.", "Hôtellerie, tourisme, e-commerce : chaque projet est mené de bout en bout, du cahier des charges à la mise en ligne.")}'
               f'<div class="mq mq-cards"><div class="mq-track" style="--mq-dur:48s"><div class="mq-set">{projs}</div></div></div></section>')
    # solutions
    out.append(f'<section class="yx-sec" id="solutions">{head("Solutions", "Une solution adaptée<br>à chaque activité.", "Sites, logiciels, formation, automatisation : des réponses éprouvées aux enjeux concrets de chaque secteur.")}<div class="sol-grid" id="solGrid"></div></section>')
    # produits
    prods = ''.join(
        f'<article class="prod"><div class="prod-logo"><img src="./assets/yan/logos/{slug}.png" alt="{name}" loading="lazy"></div>'
        f'<p class="prod-kicker">{kick}</p><p>{desc}</p>'
        + (f'<a class="yx-link" href="{url[0]}" target="_blank" rel="noopener">Découvrir {name} <span aria-hidden="true">&#8599;</span></a></article>' if url else
           f'<button type="button" class="yx-link" data-sol="{slug}">Découvrir {name} <span aria-hidden="true">&#8599;</span></button></article>')
        for slug, name, kick, desc, *url in PRODUCTS)
    out.append(f'<section class="yx-sec yx-full" id="produits">{head("Nos logiciels", "Des produits maison,<br>éprouvés sur le terrain.", "Conçus et maintenus par YAN AGENCY, utilisés chaque jour par de vraies entreprises.")}'
               f'<div class="mq mq-cards mq-reverse"><div class="mq-track" style="--mq-dur:40s"><div class="mq-set">{prods}</div></div></div></section>')
    # engagements
    eng = ''.join(f'<li>{CHECK}{e}</li>' for e in ENGAGEMENTS)
    out.append(f'<section class="yx-sec" id="engagements">{head("Engagements", "Une technologie soignée,<br>simple à utiliser.")}<ul class="eng">{eng}</ul></section>')
    # méthode
    steps = ''.join(f'<li class="step"><span class="step-num">{n}</span><h3>{t}</h3><p>{p}</p></li>' for n, t, p in STEPS)
    out.append(f'<section class="yx-sec" id="methode">{head("Méthode", "Une méthode claire,<br>sans mauvaise surprise.")}<ol class="steps">{steps}</ol></section>')
    # bandeau CTA
    out.append(f'<section class="yx-cta"><div class="yx-cta-inner"><h2>Votre projet mérite<br>un partenaire fiable.</h2>'
               f'<div class="yx-cta-actions"><a class="yx-btn yx-btn-wa" href="{WA}" target="_blank" rel="noopener">{WA_ICON}Écrire sur WhatsApp</a>'
               f'<a class="yx-btn yx-btn-ghost" href="#contact" data-go="contact">Envoyer une demande</a></div></div></section>')
    out.append('</div>')
    return '\n'.join(out)


# ── Sections de la refonte ─────────────────────────────────────────────────
# Chaque section vit dans maquette-3d/sections/<nom>/ :
#   section.html  inséré dans <div class="yx" id="yx">, dans l'ordre ORDER
#   overlay.html  inséré juste avant les scripts (menus, modales, barres fixes)
#   style.css     concaténé dans css/sections.css (chargé après yan.css)
#   script.js     concaténé dans js/sections.js (defer, après yan.js)
#   patch.py      HTML_REPS / APP_REPS : remplacements (ancien, nouveau) appliqués
#                 à index.html et app.js après les correctifs de base
SECTIONS = HERE / 'sections'
ORDER = ['offres', 'realisations', 'calculateur', 'methode', 'apropos', 'configurateur', 'faq']
STRICT = True      # False : check_sections.py collecte les erreurs au lieu de s'arrêter
ERRORS = []


def section_dirs():
    if not SECTIONS.exists():
        return []
    dirs = [d for d in SECTIONS.iterdir() if d.is_dir() and not d.name.startswith(('_', '.'))]
    rank = {name: i for i, name in enumerate(ORDER)}
    return sorted(dirs, key=lambda d: (rank.get(d.name, len(ORDER)), d.name))


def read_part(folder, name):
    path = folder / name
    return path.read_text(encoding='utf-8') if path.exists() else ''


def extras():
    body = [read_part(SECTIONS / name, 'section.html').strip() for name in ORDER]
    return '<div class="yx" id="yx">\n' + '\n'.join(b for b in body if b) + '\n</div>'


def overlays():
    parts = [read_part(d, 'overlay.html').strip() for d in section_dirs()]
    return ''.join(part + '\n' for part in parts if part)


def section_patches():
    import importlib.util
    for d in section_dirs():
        path = d / 'patch.py'
        if not path.exists():
            continue
        spec = importlib.util.spec_from_file_location(f'section_{d.name}', path)
        module = importlib.util.module_from_spec(spec)
        try:
            spec.loader.exec_module(module)
        except Exception as exc:   # noqa: BLE001 - message clair pour l'agent fautif
            fail(d.name, f'patch.py ne se charge pas : {exc}')
            continue
        yield d.name, module


def fail(name, message):
    if STRICT:
        raise SystemExit(f'[{name}] {message}')
    ERRORS.append((name, message))


def apply_reps(text, attr, label):
    for name, module in section_patches():
        for old, new in getattr(module, attr, []):
            if old not in text:
                fail(name, f'motif introuvable dans {label} : {old[:90]!r}')
                continue
            text = text.replace(old, new)
    return text


def build_section_assets():
    # pas de « /*/ » dans ces commentaires : il fermerait le commentaire et casserait tout le fichier
    css = ['/* Généré par patch_template.py depuis maquette-3d/sections/<nom>/style.css : ne pas éditer ici. */']
    js = ['/* Généré par patch_template.py depuis maquette-3d/sections/<nom>/script.js : ne pas éditer ici. */']
    for d in section_dirs():
        style, script = read_part(d, 'style.css').strip(), read_part(d, 'script.js').strip()
        if style:
            css.append(f'/* ── {d.name} ── */\n{style}')
        if script:
            js.append(f'/* ── {d.name} ── */\n{script}')
    (TPL / 'css/sections.css').write_text('\n\n'.join(css) + '\n', encoding='utf-8')
    (TPL / 'js/sections.js').write_text('\n\n'.join(js) + '\n', encoding='utf-8')


def patch_html():
    orig = TPL / 'index.html.orig'
    if not orig.exists():
        shutil.copyfile(TPL / 'index.html', orig)
    html = orig.read_text(encoding='utf-8')
    html = html.replace('<link rel="stylesheet" href="./css/styles.css?v={{VERSION}}">',
                        THEME_BOOT +
                        '<link rel="stylesheet" href="./css/styles.css?v={{VERSION}}">\n'
                        '<link rel="stylesheet" href="./css/yan.css?v={{VERSION}}">\n'
                        '<link rel="stylesheet" href="./css/sections.css?v={{VERSION}}">\n'
                        '<link rel="icon" href="./assets/brand/mark.svg">')
    html = html.replace('<span class="brand-mark" aria-hidden="true">{{BRAND_MARK}}</span>\n    <span class="brand-text">{{BRAND}}</span>',
                        '<img class="brand-logo" src="./assets/yan/logo-neon-header.png" alt="{{BRAND}}" width="371" height="120">')
    html = html.replace('<a href="#slide-4" class="nav-link">{{NAV_4}}</a>',
                        '<a href="#slide-4" class="nav-link">{{NAV_4}}</a>\n'
                        '    <a href="#realisations" class="nav-x">Réalisations</a>\n'
                        '    <a href="#solutions" class="nav-x">Solutions</a>\n'
                        '    <a href="#produits" class="nav-x">Logiciels</a>')
    html = html.replace('<div class="scroll-stage" aria-hidden="true"></div>',
                        '<div class="scroll-stage" aria-hidden="true"></div>\n' + extras())
    # sélecteur de thème (clair par défaut) avant le bouton Contact
    html = html.replace('<html lang="{{LANG}}">', '<html lang="{{LANG}}" data-theme="light">')
    html = html.replace('<a href="#contact" class="contact-btn">', THEME_BUTTON + '<a href="#contact" class="contact-btn">')
    # contact : WhatsApp + infos pratiques sous l'e-mail
    html = html.replace('<a class="contact-mail" href="mailto:{{EMAIL}}">{{EMAIL}} <span class="arrow">&#8599;</span></a>',
                        '<a class="contact-mail" href="mailto:{{EMAIL}}">{{EMAIL}} <span class="arrow">&#8599;</span></a>\n'
                        f'      <a class="yx-btn yx-btn-wa contact-wa" href="{WA}" target="_blank" rel="noopener">{WA_ICON}Écrire sur WhatsApp</a>\n'
                        '      <dl class="contact-facts"><div><dt>Intervention</dt><dd>International, à distance</dd></div>'
                        '<div><dt>Réponse</dt><dd>Sous 2 h en semaine</dd></div><div><dt>Langues</dt><dd>Français · English</dd></div></dl>')
    html = html.replace('<canvas id="webgl"></canvas>',
                        f'<canvas id="webgl"></canvas>\n<a class="wa-float" href="{WA}" target="_blank" rel="noopener" aria-label="Contacter YAN AGENCY sur WhatsApp">{WA_ICON}</a>\n'
                        '<div class="sol-modal" id="solModal" hidden><div class="sol-modal-backdrop" data-close></div>'
                        '<div class="sol-modal-card" role="dialog" aria-modal="true" aria-labelledby="smTitle">'
                        '<button type="button" class="sol-modal-close" data-close aria-label="Fermer">&times;</button>'
                        '<p class="yx-eyebrow"><span class="eyebrow-dot"></span><span id="smCat"></span></p>'
                        '<h3 id="smTitle"></h3><p class="sm-lead" id="smLead"></p><div class="sm-feats" id="smFeats"></div>'
                        '<div class="sm-cases" id="smCases"></div><div class="sm-cta" id="smCta"></div></div></div>\n'
                        '<script src="./js/yan.js?v={{VERSION}}" defer></script>')
    html = html.replace('<script src="./js/yan.js?v={{VERSION}}" defer></script>',
                        overlays() + '<script src="./js/yan.js?v={{VERSION}}" defer></script>\n'
                        '<script src="./js/sections.js?v={{VERSION}}" defer></script>')
    return apply_reps(html, 'HTML_REPS', 'index.html')


def base_html():
    """index.html après les correctifs de base, avant ceux des sections (référence des agents)."""
    global apply_reps
    keep = apply_reps
    apply_reps = lambda text, attr, label: text   # noqa: E731
    try:
        return patch_html()
    finally:
        apply_reps = keep


THEME_APP_REPS = [('    uScroll: { value: 0 },\n    uVelocity: { value: 0 }\n};', "    uScroll: { value: 0 },\n    uVelocity: { value: 0 },\n    uLight: { value: 0 }   // 1 = light page background (set per pass, see createBackgroundShader)\n};\n// Theme: 1 = light, 0 = dark. Only the page background follows it: the glass object keeps\n// its original look because its refraction pass always sees the dark stage.\nlet themeLight = document.documentElement.getAttribute('data-theme') === 'dark' ? 0 : 1;\nlet lightTarget = themeLight;\nwindow.addEventListener('yan:theme', (event) => { lightTarget = event.detail === 'dark' ? 0 : 1; });"), ('        uniform float uVelocity;\n\n        mat2 rotate2d', '        uniform float uVelocity;\n        uniform float uLight;\n\n        mat2 rotate2d'), ('            color += secondary * exp(-dot(lowerUv, lowerUv) * 2.0) * 0.04;\n', '            color += secondary * exp(-dot(lowerUv, lowerUv) * 2.0) * 0.04;\n            // Light theme: the same composition, inked onto a pale paper.\n            vec3 paper = vec3(0.953, 0.961, 0.980);\n            vec3 lc = mix(paper, mix(paper, primary, 0.55), halo * 0.30);\n            lc = mix(lc, mix(paper, secondary, 0.5), exp(-dot(lowerUv, lowerUv) * 2.0) * 0.22);\n'), ('                color += mix(tint, vec3(0.72, 0.82, 0.94), 0.20)\n                    * fineLine(d, 0.0008) * arc * (0.16 + uVelocity * 0.06);\n', '                color += mix(tint, vec3(0.72, 0.82, 0.94), 0.20)\n                    * fineLine(d, 0.0008) * arc * (0.16 + uVelocity * 0.06);\n                lc = mix(lc, mix(paper, tint, 0.75), (body * 0.30 + shoulder * 0.08) * arc);\n                lc = mix(lc, tint * 0.8, fineLine(d, 0.0008) * arc * (0.30 + uVelocity * 0.10));\n'), ('            color += primary * grid * periphery * 0.025;\n', '            color += primary * grid * periphery * 0.025;\n            lc = mix(lc, primary, grid * periphery * 0.03);\n'), ('            color *= 1.0 - textShade * 0.38;\n            gl_FragColor = vec4(color, 1.0);', '            color *= 1.0 - textShade * 0.38;\n            lc *= mix(0.93, 1.0, vignette);\n            lc = mix(lc, paper, textShade * 0.55);\n            gl_FragColor = vec4(mix(color, lc, uLight), 1.0);'), ('    bgMesh.renderOrder = -10;\n', '    bgMesh.renderOrder = -10;\n    // The glass refracts an offscreen copy of the scene (transmission pass): that copy keeps\n    // the dark stage, so the object looks the same in both themes; only the screen goes light.\n    bgMesh.onBeforeRender = (activeRenderer) => {\n        shaderUniforms.uLight.value = activeRenderer.getRenderTarget() === null ? themeLight : 0;\n        bgMaterial.uniformsNeedUpdate = true;\n    };\n'), ('        shaderUniforms.uScroll.value = currentScroll + currentContact * 0.22;', '        themeLight += (lightTarget - themeLight) * damping(0.08);\n        applySceneTheme(themeLight);\n        shaderUniforms.uScroll.value = currentScroll + currentContact * 0.22;'), ('    glassCard.visible = targetContact > 0.001;\n', '    glassCard.visible = targetContact > 0.001 && themeLight < 0.5;   // light theme: CSS card\n'), ('// Header: active chapter link, chapter counter, progress hairline.', "// Theme: sparks turn to ink on a pale stage (additive white would vanish); the smoked\n// glass contact card gives way to its CSS version, which reads better on light.\nlet appliedLight = -1;\nfunction applySceneTheme(light) {\n    if (Math.abs(light - appliedLight) < 0.002) return;\n    appliedLight = light;\n    if (glassCard) document.body.classList.toggle('has-glass-card', light < 0.5);\n    if (sparkParticles) {\n        const material = sparkParticles.material;\n        const blending = light > 0.5 ? THREE.NormalBlending : THREE.AdditiveBlending;\n        if (material.blending !== blending) { material.blending = blending; material.needsUpdate = true; }\n        material.color.setRGB(1, 1, 1).lerp(new THREE.Color(0.18, 0.24, 0.42), light);\n        material.opacity = 0.40 + light * 0.15;\n    }\n}\n\n// Header: active chapter link, chapter counter, progress hairline.")]


AQUA_APP_REPS = [('const shaderUniforms = {\n', '// Opening chapter: the glass looks through this aqua lightbox (linear values, before tone mapping).\nconst AQUA = { deep: [0.010, 0.060, 0.200], mid: [0.030, 0.210, 0.470], pale: [0.200, 0.560, 0.780],\n               cyan: [0.000, 0.600, 0.850], facets: 0.60, lines: 1.0, iridescence: 0.12 };\nconst shaderUniforms = {\n'), ('    uLight: { value: 0 }   // 1 = light page background (set per pass, see createBackgroundShader)\n};', "    uLight: { value: 0 },   // 1 = light page background (set per pass, see createBackgroundShader)\n    uGlassPass: { value: 0 },   // 1 while the glass refraction (transmission) pass is drawn\n    uAquaDeep: { value: new THREE.Vector3(...AQUA.deep) },\n    uAquaMid: { value: new THREE.Vector3(...AQUA.mid) },\n    uAquaPale: { value: new THREE.Vector3(...AQUA.pale) },\n    uAquaCyan: { value: new THREE.Vector3(...AQUA.cyan) },\n    uAquaFacets: { value: AQUA.facets },\n    uAquaLines: { value: AQUA.lines }\n};\nlet logoGlass;   // the object's glass, tuned per chapter (aqua crystal at the opening)"), ('        uniform float uLight;\n', '        uniform float uLight;\n        uniform float uGlassPass;\n        uniform vec3 uAquaDeep; uniform vec3 uAquaMid; uniform vec3 uAquaPale; uniform vec3 uAquaCyan;\n        uniform float uAquaFacets; uniform float uAquaLines;\n'), ('            vec3 lc = mix(paper, mix(paper, primary, 0.55), halo * 0.30);\n', '            vec3 lc = mix(paper, mix(paper, primary, 0.55), halo * 0.30);\n            float streak = 0.0;\n'), ('                lc = mix(lc, mix(paper, tint, 0.75), (body * 0.30 + shoulder * 0.08) * arc);\n', '                lc = mix(lc, mix(paper, tint, 0.75), (body * 0.30 + shoulder * 0.08) * arc);\n                streak += (body * 0.35 + fineLine(d, 0.0016)) * arc;\n'), ('            gl_FragColor = vec4(mix(color, lc, uLight), 1.0);', "            vec3 outColor = mix(color, lc, uLight);\n            // Opening chapter, refraction pass only: the glass looks through a bright aqua\n            // lightbox, so the object reads as the cyan crystal of the logo's Y.\n            float aquaHero = uGlassPass * (1.0 - smoothstep(0.06, 0.22, s));\n            if (aquaHero > 0.0) {\n                vec2 g = gl_FragCoord.xy / uResolution;\n                vec3 aqua = mix(uAquaDeep, uAquaMid, smoothstep(0.02, 0.55, g.y));\n                aqua = mix(aqua, uAquaPale, smoothstep(0.55, 1.0, g.y));\n                // Faceted panes: the logo glass shows crisp lighter and darker planes.\n                float f1 = smoothstep(0.46, 0.54, fract((g.x * 1.3 - g.y * 0.8) * 9.0));\n                float f2 = smoothstep(0.46, 0.54, fract((g.x * 0.7 + g.y * 1.1) * 7.0 + 0.3));\n                aqua *= 1.0 + uAquaFacets * (f1 * 0.6 + f2 * 0.4 - 0.5);\n                // Thin bright cyan seams and fold lines.\n                float seams = pow(0.5 + 0.5 * sin((g.x * 1.4 - g.y * 0.9) * 21.0 + uTime * 0.05), 24.0);\n                aqua += uAquaCyan * (seams + streak * 0.8) * uAquaLines;\n                outColor = mix(outColor, aqua, aquaHero);\n            }\n            gl_FragColor = vec4(outColor, 1.0);"), ('        shaderUniforms.uLight.value = activeRenderer.getRenderTarget() === null ? themeLight : 0;\n', '        const glassPass = activeRenderer.getRenderTarget() !== null;\n        shaderUniforms.uLight.value = glassPass ? 0 : themeLight;\n        shaderUniforms.uGlassPass.value = glassPass ? 1 : 0;\n'), ('    const glass = createGlassMaterial();\n    const logo = new THREE.Group();', '    const glass = createGlassMaterial();\n    logoGlass = glass;\n    const logo = new THREE.Group();'), ('        applySceneTheme(themeLight);\n', '        applySceneTheme(themeLight);\n        // Opening: clear aqua crystal, almost no violet iridescence; it returns as the scroll moves on.\n        if (logoGlass) logoGlass.iridescence = THREE.MathUtils.lerp(AQUA.iridescence, 0.60, smoothScrollRange(currentScroll, 0.06, 0.22));\n')]


def patch_app():
    orig = TPL / 'js/app.js.orig'
    if not orig.exists():
        shutil.copyfile(TPL / 'js/app.js', orig)
    app = orig.read_text(encoding='utf-8')
    reps = [
        # le chapitre contact s'annonce dès qu'il entre dans l'écran, pas à la fin de la scène
        ("contactSection.classList.toggle('is-visible', currentContact > 0.45);",
         "contactSection.classList.toggle('is-visible', contactSection.getBoundingClientRect().top < window.innerHeight * 0.75);"),
        ("const subject = `Project enquiry from ${name}${company ? ` (${company})` : ''}`;",
         "const subject = `Demande de projet : ${name}${company ? ` (${company})` : ''}`;"),
        ("const body = [`Name: ${name}`, `E-mail: ${email}`, company ? `Company: ${company}` : null, '', project]",
         "const body = [`Nom : ${name}`, `E-mail : ${email}`, company ? `Entreprise : ${company}` : null, '', project]"),
        ("form.dataset.email || 'juliendumas33500@gmail.com'", "form.dataset.email"),
        # la forme garde le même nom de fichier : revalider, sinon l'ancienne reste en cache
        ("await fetch(new URL(path, document.baseURI));",
         "await fetch(new URL(path, document.baseURI), { cache: 'no-cache' });"),
        # forme < Y > plus large que haute : en portrait la caméra recule pour ne pas la couper
        ("const portraitRadius = 8.9 -", "const portraitRadius = 11.6 -"),
        # cinq fragments : le Y se fend en trois, plus les deux chevrons
        ("    fragments: 4\n", "    fragments: 5\n"),
    ]
    reps += THEME_APP_REPS + AQUA_APP_REPS
    for old, new in reps:
        if old not in app:
            raise SystemExit(f'motif introuvable dans app.js : {old[:60]}')
        app = app.replace(old, new)
    return apply_reps(app, 'APP_REPS', 'app.js')


LANDMARKS = [
    ('<div class="main-header">', '<div class="main-header" role="banner">'),
    ('<div class="yx" id="yx">', '<div class="yx" id="yx" role="main">'),
    ('<footer class="ct-footer">', '<footer class="ct-footer" role="contentinfo">'),
]
# Texte visible seulement : commentaires, scripts, styles et balises (donc attributs et URL) intacts.
MARKUP = re.compile(r'(<!--.*?-->|<script\b.*?</script>|<style\b.*?</style>|<[^>]*>)', re.S | re.I)


def nbsp_punct(html):
    """Espace insécable avant ? : ! ; dans le texte visible (aussi appelé par apply_to_site.py)."""
    parts = MARKUP.split(html)
    for i in range(0, len(parts), 2):   # indices pairs : texte entre les balises
        parts[i] = re.sub(r' ([?:!;])', '\u00a0\\1', parts[i])
    return ''.join(parts)


def finalize_html(html):
    """Après les HTML_REPS des sections : repères ARIA, puis typographie."""
    for old, new in LANDMARKS:
        if html.count(old) != 1:
            raise SystemExit(f'repère introuvable ou en double : {old}')
        html = html.replace(old, new)
    return nbsp_punct(html)


def sync_assets():
    """Recopie depuis assets/ du site les images et la vidéo utilisées par les sections."""
    src, dst = HERE.parent / 'assets', TPL / 'assets/yan'
    for sub in ('shots', 'services'):
        shutil.copytree(src / sub, dst / sub, dirs_exist_ok=True)
    (dst / 'logos').mkdir(parents=True, exist_ok=True)
    for slug in [p[0] for p in PROJECTS] + [p[0] for p in PRODUCTS]:
        shutil.copyfile(src / f'{slug}.png', dst / 'logos' / f'{slug}.png')
    shutil.copyfile(src / 'fleur-dylang-bleu.png', dst / 'logos' / 'fleur-dylang-bleu.png')   # variante thème clair
    shutil.copyfile(src / 'presentation.mp4', dst / 'presentation.mp4')
    shutil.copyfile(src / 'yan-agency-logo-verre-neon-header.png', dst / 'logo-neon-header.png')


if __name__ == '__main__':
    sync_assets()
    (TPL / 'index.html').write_text(finalize_html(patch_html()), encoding='utf-8')
    (TPL / 'js/app.js').write_text(patch_app(), encoding='utf-8')
    build_section_assets()
    print('template patché, sections :', ', '.join(d.name for d in section_dirs()) or 'aucune')
