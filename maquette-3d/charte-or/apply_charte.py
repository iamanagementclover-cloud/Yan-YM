"""Bascule la nouvelle charte (or + argent) de nouvelle-charte/ vers le site à la racine.

    python -X utf8 maquette-3d/charte-or/apply_charte.py

Copie l'accueil, la page À propos, les CSS/JS de la charte et les visuels générés.
Le blog est généré directement à la racine par maquette-3d/blog/build_blog.py (mis en ligne
le 2026-12-02) : ce script ne le copie pas et garde les liens « Blog ».
"""
import os as _os, sys as _sys
if _os.environ.get('YAN_FORCE_OLD_PIPELINE') != '1':
    _sys.exit("Script obsolète, arrêté pour protéger le site : depuis décembre 2026, la source du site "
              "est la racine du dépôt (index.html, a-propos.html, tarifs.html, lemon.html, css/, js/, vendor/). "
              "Ce script écraserait la racine avec une ancienne version (sans charte or, tarifs, blog ni Lemon). "
              "Modifiez la racine directement, puis lancez maquette-3d/build_public.py. "
              "Pour forcer malgré tout : YAN_FORCE_OLD_PIPELINE=1.")

import pathlib
import re
import shutil

ROOT = pathlib.Path(__file__).resolve().parents[2]
SRC = ROOT / 'nouvelle-charte'

BLOG_LINKS = []   # le blog est en ligne : les liens « Blog » restent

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

print(f'{len(copied) + 2} fichiers copiés')
