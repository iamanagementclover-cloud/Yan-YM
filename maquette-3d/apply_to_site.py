"""Applique la maquette construite (maquette-3d/site) au vrai site, à la racine du dépôt.

    python -X utf8 maquette-3d/apply_to_site.py

- sauvegarde l'index.html actuel une seule fois (index-backup-avant-3d-glass.html)
- copie le moteur (css, js, vendor, licences, polices, marque, forme)
- repointe les images et la vidéo vers les fichiers déjà présents dans assets/
- reporte favicon, Open Graph, Twitter et données structurées
"""
import os as _os, sys as _sys
if _os.environ.get('YAN_FORCE_OLD_PIPELINE') != '1':
    _sys.exit("Script obsolète, arrêté pour protéger le site : depuis décembre 2026, la source du site "
              "est la racine du dépôt (index.html, a-propos.html, tarifs.html, lemon.html, css/, js/, vendor/). "
              "Ce script écraserait la racine avec une ancienne version (sans charte or, tarifs, blog ni Lemon). "
              "Modifiez la racine directement, puis lancez maquette-3d/build_public.py. "
              "Pour forcer malgré tout : YAN_FORCE_OLD_PIPELINE=1.")

import html as htmllib
import json
import pathlib
import shutil
import sys

HERE = pathlib.Path(__file__).resolve().parent
BUILD = HERE / 'site'
ROOT = HERE.parent

BACKUP = ROOT / 'index-backup-avant-3d-glass.html'
if not BACKUP.exists():
    shutil.copyfile(ROOT / 'index.html', BACKUP)

for rel in ['css', 'js', 'vendor', 'licenses', 'assets/fonts', 'assets/brand', 'assets/shapes']:
    target = ROOT / rel
    if target.exists():
        shutil.rmtree(target)
    shutil.copytree(BUILD / rel, target, ignore=shutil.ignore_patterns('*.orig'))

PATHS = [
    ('./assets/yan/logo-neon-header.png', './assets/yan-agency-logo-verre-neon-header.png'),
    ('./assets/yan/logos/', './assets/'),
    ('./assets/yan/shots/', './assets/shots/'),
    ('./assets/yan/services/', './assets/services/'),
    ('./assets/yan/presentation.mp4', './assets/presentation.mp4'),
]

# Aperçus de partage (WhatsApp, Facebook, LinkedIn) : même titre et même description que la page
# (site.json), pour ne rien promettre de plus que le site lui-même.
SITE = json.loads((HERE / 'site.json').read_text(encoding='utf-8'))
TITLE = htmllib.escape(SITE['title'])
DESCRIPTION = htmllib.escape(SITE['meta_description'])

# Favicons légers (le PNG d'origine fait 1024 px et 1,2 Mo).
SEO = '''<link rel="icon" type="image/png" sizes="32x32" href="./assets/favicon-32.png">
<link rel="icon" type="image/png" sizes="192x192" href="./assets/favicon-192.png">
<link rel="apple-touch-icon" href="./assets/apple-touch-icon.png">
<link rel="canonical" href="https://yanagency.web.app/">
<meta property="og:type" content="website">
<meta property="og:url" content="https://yanagency.web.app">
<meta property="og:site_name" content="YAN AGENCY">
<meta property="og:title" content="[[TITLE]]">
<meta property="og:description" content="[[DESCRIPTION]]">
<meta property="og:image" content="https://yanagency.web.app/assets/og-image-v3.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:alt" content="[[TITLE]]">
<meta property="og:locale" content="fr_FR">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="[[TITLE]]">
<meta name="twitter:description" content="[[DESCRIPTION]]">
<meta name="twitter:image" content="https://yanagency.web.app/assets/og-image-v3.jpg">
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "name": "YAN AGENCY",
  "url": "https://yanagency.web.app",
  "logo": "https://yanagency.web.app/assets/yan-agency-logo.png",
  "description": "Sites web, logiciels de gestion et automatisations IA sur mesure pour hôtels, commerces et entreprises.",
  "areaServed": "Worldwide",
  "availableLanguage": ["fr", "en"],
  "email": "yanagency-nosybe@proton.me"
}
</script>'''.replace('[[TITLE]]', TITLE).replace('[[DESCRIPTION]]', DESCRIPTION)

html = (BUILD / 'index.html').read_text(encoding='utf-8')
for old, new in PATHS:
    html = html.replace(old, new)
icon = '<link rel="icon" href="./assets/brand/mark.svg">'
if icon not in html:
    raise SystemExit('balise favicon de la maquette introuvable')
html = html.replace(icon, SEO)
# Dernier passage typographique : couvre aussi les textes injectés depuis site.json par build_site.py.
sys.path.insert(0, str(HERE))
from patch_template import nbsp_punct  # noqa: E402
html = nbsp_punct(html)
(ROOT / 'index.html').write_text(html, encoding='utf-8')

js = (ROOT / 'js/yan.js').read_text(encoding='utf-8')
js = js.replace("var L = './assets/yan/logos/';", "var L = './assets/';")
(ROOT / 'js/yan.js').write_text(js, encoding='utf-8')

missing = []
import re
for ref in set(re.findall(r'\./assets/[^"\')\s]+', html + js)):
    if not (ROOT / ref[2:]).exists():
        missing.append(ref)
print('fichiers manquants :', missing or 'aucun')
print('site appliqué à', ROOT)
