"""Détoure le logo néon YAN AGENCY (fond blanc → transparent) pour fond sombre.

    python -X utf8 maquette-3d/logo/detourer_logo.py <source.png> <sortie-dir>

- le fond est repéré par remplissage depuis les bords : l'étincelle blanche, enfermée
  dans sa pastille, reste opaque
- dans ce fond, conversion « blanc → alpha » : les halos néon deviennent semi-transparents
- le mot AGENCY (noir) est inversé en clair pour rester lisible sur le site sombre
Produit logo-neon.png (pleine résolution) et logo-neon-header.png (120 px de haut).
"""
import pathlib
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

FONT = 'C:/Windows/Fonts/GOTHICB.TTF'                            # Century Gothic Bold, proche du dessin d'origine
src, out_dir = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
rgb = np.asarray(Image.open(src).convert('RGB')).astype(np.float32)
h, w, _ = rgb.shape

# 1. fond = zone claire reliée aux bords
light = rgb.min(axis=2) > 165
labels, _ = ndimage.label(light)
border = np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))
background = np.isin(labels, border[border > 0])
background = ndimage.binary_dilation(background, iterations=2)   # avale le liseré d'anticrénelage

# 2. blanc → alpha dans le fond
alpha = np.ones((h, w), np.float32)
a_bg = 1.0 - rgb.min(axis=2) / 255.0
alpha[background] = a_bg[background]
alpha[background & (a_bg < 0.06)] = 0.0                          # blanc presque pur : totalement transparent
safe = np.maximum(alpha, 1e-3)[..., None]
color = np.where(background[..., None], (rgb - (1.0 - safe) * 255.0) / safe, rgb)
color = np.clip(color, 0, 255)

# 3. AGENCY : le relief noir ne s'inverse pas proprement. On l'efface (pixels peu saturés
#    de la bande du bas, ombre comprise) puis on le redessine en blanc vectoriel, même boîte.
y0 = int(h * 0.76)
band = np.zeros((h, w), bool)
band[y0:, int(w * 0.30):int(w * 0.80)] = True
sat = color.max(axis=2) - color.min(axis=2)
text = band & (sat < 40) & (color.max(axis=2) < 150) & (alpha > 0.5)
ys, xs = np.nonzero(text)
box = (xs.min(), ys.min(), xs.max(), ys.max())
erase = band & (sat < 70)
alpha[erase] = 0.0

rgba = np.dstack([color, alpha * 255.0]).astype(np.uint8)
img = Image.fromarray(rgba, 'RGBA')

SS = 4                                                            # suréchantillonnage pour un bord net
font = ImageFont.truetype(FONT, (box[3] - box[1] + 1) * SS * 1.36)
letters = 'AGENCY'
widths = [font.getbbox(c)[2] - font.getbbox(c)[0] for c in letters]
span = (box[2] - box[0] + 1) * SS
gap = (span - sum(widths)) / (len(letters) - 1)
layer = Image.new('L', (span, (box[3] - box[1] + 1) * SS), 0)
draw = ImageDraw.Draw(layer)
x = 0.0
for c, cw in zip(letters, widths):
    bb = font.getbbox(c)
    draw.text((x - bb[0], -bb[1]), c, font=font, fill=255)
    x += cw + gap
layer = layer.resize((box[2] - box[0] + 1, box[3] - box[1] + 1), Image.LANCZOS)
white = Image.new('RGBA', layer.size, (255, 255, 255, 255))
white.putalpha(layer)
img.alpha_composite(white, (int(box[0]), int(box[1])))

img = img.crop(img.getbbox())
pad = 12                                                          # marge : la pastille ne touche plus le bord
framed = Image.new('RGBA', (img.width + 2 * pad, img.height + 2 * pad), (0, 0, 0, 0))
framed.alpha_composite(img, (pad, pad))
img = framed
out_dir.mkdir(parents=True, exist_ok=True)
img.save(out_dir / 'logo-neon.png', optimize=True)
header = img.resize((round(img.width * 120 / img.height), 120), Image.LANCZOS)
header.save(out_dir / 'logo-neon-header.png', optimize=True)
print(img.size, header.size)
