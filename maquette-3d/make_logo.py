"""Logo du header : détoure le logo en verre néon et recentre YAN sur la ligne AGENCY.

    python -X utf8 maquette-3d/make_logo.py

Entrée  : assets/yan-agency-logo-verre-neon-original.png (fond sombre, reflet au sol)
Sortie  : assets/yan-agency-logo-verre-neon-header.png (RGBA, 240 px de haut)
"""
import pathlib

import numpy as np
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'assets/yan-agency-logo-verre-neon-original.png'
OUT = ROOT / 'assets/yan-agency-logo-verre-neon-header.png'

TOP, BOTTOM = 112, 578          # sous 578 commence le reflet au sol
SPLIT, FEATHER = 468, 16        # bande vide entre YAN (au-dessus) et AGENCY (en dessous)
BRIGHT = 180                    # seuil des arêtes du verre, pour mesurer les centres
PAD = 30
HEIGHT = 240                    # 2x la hauteur affichée (48 px CSS ≈ 120 px)

a = np.asarray(Image.open(SRC).convert('RGB')).astype(np.float32)
lum = a.max(axis=2)


def centre(y0, y1):
    xs = np.where(lum[y0:y1] > BRIGHT)[1]
    return xs.min(), xs.max()


yan = centre(TOP, SPLIT - FEATHER)
row = centre(505, 540)          # barres latérales et lettres AGENCY (sans l'éclat sous la barre droite)
dx = round((row[0] + row[1]) / 2 - (yan[0] + yan[1]) / 2)
print(f'YAN {yan}, AGENCY {row}, décalage {dx} px')

# fond -> transparent : alpha tiré de l'écart à la teinte du fond
x0, x1 = row[0] - PAD, row[1] + PAD
win = a[TOP:BOTTOM, x0:x1]
bg = np.median(np.concatenate([win[:8].reshape(-1, 3), win[:, :8].reshape(-1, 3),
                               win[:, -8:].reshape(-1, 3)]), axis=0)
print('fond', bg)
d = np.clip(a - bg, 0, None)
m = d.max(axis=2)
alpha = np.clip((m - 10) / 150, 0, 1) ** 0.9
rgba = np.dstack([np.clip(d / np.maximum(alpha[..., None], 1e-3), 0, 255), alpha * 255])

# décale la bande YAN, fondu progressif vers la bande AGENCY autour de SPLIT
shifted = np.roll(rgba, dx, axis=1)
w = np.clip((SPLIT + FEATHER - np.arange(a.shape[0])) / (2 * FEATHER), 0, 1)[:, None, None]
merged = shifted * w + rgba * (1 - w)

crop = merged[TOP:BOTTOM, x0:x1].copy()
crop[-10:, :, 3] *= np.linspace(1, 0, 10)[:, None]      # coupe douce au-dessus du reflet
img = Image.fromarray(crop.astype(np.uint8), 'RGBA')
img = img.resize((round(img.width * HEIGHT / img.height), HEIGHT), Image.LANCZOS)
img.save(OUT, optimize=True)
print(f'{OUT.name} : {img.width} x {img.height}')
