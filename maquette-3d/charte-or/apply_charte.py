"""Bascule la nouvelle charte (or + argent) de nouvelle-charte/ vers le site à la racine.

    python -X utf8 maquette-3d/charte-or/apply_charte.py

Copie l'accueil, la page À propos, les CSS/JS de la charte et les visuels générés.
Le blog (nouvelle-charte/blog) n'est PAS copié tant qu'il n'est pas relu : les liens « Blog »
sont retirés des pages copiées.
"""
import pathlib
import re
import shutil

ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = ROOT / 'nouvelle-charte'

BLOG_LINKS = [
    r'\n\s*<a class="nav-x hd-link" href="\./blog/">Blog</a>',
    r'\n\s*<li><a class="ct-foot-link" href="\./blog/">Blog</a></li>',
    r'\n\s*<li><a class="hd-menu-link" href="\./blog/">.*?</li>',
]

for page in ['index.html', 'a-propos.html']:
    html = (SRC / page).read_text(encoding='utf-8')
    for pattern in BLOG_LINKS:
        html = re.sub(pattern, '', html)
    (ROOT / page).write_text(html, encoding='utf-8')

copied = []
for rel in ['css/styles.css', 'css/yan.css', 'css/sections.css', 'css/fonts.css', 'css/charte.css', 'css/page.css',
            'js/app.js', 'js/yan.js', 'js/sections.js', 'js/page.js',
            'assets/shapes/ya.svg', 'assets/favicon-32.png', 'assets/favicon-192.png', 'assets/favicon.png',
            'assets/apple-touch-icon.png', 'assets/og-image-ya.jpg', 'assets/apropos-nosy-be.jpg']:
    dst = ROOT / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(SRC / rel, dst)
    copied.append(rel)
for svg in (SRC / 'assets/brand').glob('ya-*.svg'):
    shutil.copyfile(svg, ROOT / 'assets/brand' / svg.name)
    copied.append(f'assets/brand/{svg.name}')

left = [p for p in ['index.html', 'a-propos.html'] if 'href="./blog/"' in (ROOT / p).read_text(encoding='utf-8')]
print(f'{len(copied) + 2} fichiers copiés ; liens Blog restants : {left or "aucun"}')
