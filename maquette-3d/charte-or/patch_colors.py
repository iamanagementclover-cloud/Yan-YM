"""Applique la palette de la nouvelle charte (or, ambre, argent sur bleu nuit / ivoire) au site.

    python -X utf8 maquette-3d/charte-or/patch_colors.py [dossier_du_site]

Remplace les teintes de l'ancienne marque (cyan, bleu, violet) par leurs équivalents or / argent
dans les CSS, l'index et les scripts des sections. Relançable : les nouvelles teintes ne sont
pas reprises.
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
SITE = ROOT / (sys.argv[1] if len(sys.argv) > 1 else '.')

RGB = {
    (23, 211, 242): (242, 193, 78),     # cyan        -> or
    (59, 107, 253): (214, 150, 40),     # bleu        -> ambre
    (47, 94, 232): (154, 106, 18),      # bleu clair  -> or foncé (thème clair)
    (10, 143, 179): (176, 122, 22),     # cyan foncé  -> or foncé
    (185, 90, 247): (201, 206, 214),    # violet      -> argent
    (138, 63, 214): (111, 118, 130),    # violet foncé -> argent foncé
}
HEX = {
    '#17d3f2': '#f2c14e', '#19c4f5': '#f2b632', '#3b6bfd': '#d69628', '#2f5ee8': '#9a6a12',
    '#3563f0': '#c98a1c', '#2a52d0': '#8a5a0a', '#b95af7': '#c9ced6', '#8a3fd6': '#6f7682',
    '#c98bff': '#e3e6eb', '#7a32c4': '#5d636e', '#86a2ff': '#ffd98a', '#04101a': '#1a1204',
    '#067590': '#8a5a0a', '#0a8fb3': '#b07a16', '#f3f5fa': '#f7f3ea',
}

files = [*SITE.glob('css/*.css'), SITE / 'index.html', SITE / 'js/sections.js', SITE / 'js/yan.js']
total = 0
for f in files:
    s = f.read_text(encoding='utf-8')
    n0 = s
    count = 0
    for (r, g, b), (R, G, B) in RGB.items():
        s, k = re.subn(rf'\b{r},\s*{g},\s*{b}\b', f'{R}, {G}, {B}', s)
        count += k
    for old, new in HEX.items():
        s, k = re.subn(re.escape(old) + r'\b', new, s, flags=re.I)
        count += k
    if s != n0:
        f.write_text(s, encoding='utf-8')
    total += count
    print(f'{f.relative_to(SITE)} : {count}')
print('total', total)
