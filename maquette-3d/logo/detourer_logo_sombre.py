"""Détoure un logo néon posé sur fond sombre : fond → transparent, halos conservés.

    python -X utf8 maquette-3d/logo/detourer_logo_sombre.py <source.png> <sortie-dir> [coupe_reflet_y]

- le fond (marine + vignette) est estimé par un minimum local très large puis flouté,
  et soustrait : seul ce qui émet de la lumière reste
- alpha = intensité restante ; couleur dé-prémultipliée sur noir (rendu néon fidèle sur fond sombre)
- tout ce qui est sous `coupe_reflet_y` (reflet au sol) s'efface en fondu
Produit logo-neon.png (pleine résolution) et logo-neon-header.png (120 px de haut).
"""
import pathlib
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

src, out_dir = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
cut = int(sys.argv[3]) if len(sys.argv) > 3 else None
rgb = np.asarray(Image.open(src).convert('RGB')).astype(np.float32)
h, w, _ = rgb.shape

bg = np.stack([ndimage.gaussian_filter(ndimage.grey_erosion(rgb[..., c], size=(141, 141)), 40) for c in range(3)], axis=2)
diff = np.clip(rgb - bg - 4.0, 0, 255)                          # 4 : marge contre le grain du fond

alpha = np.clip(diff.max(axis=2) / 190.0, 0, 1)
alpha[alpha < 0.05] = 0.0
if cut is not None:                                               # reflet au sol : fondu sur 14 px puis rien
    ramp = np.clip((cut + 14 - np.arange(h)) / 14.0, 0, 1)[:, None]
    alpha *= ramp
# Corps du logo : tout ce qui émet nettement. Ses grands trous (intérieur de la pastille)
# sont remplis ; les petits (le creux du A d'AGENCY) restent transparents.
intensity = diff.max(axis=2)
core = intensity > 70
if cut is not None:
    core[cut:] = False
holes, n = ndimage.label(~core)
border = set(np.unique(np.concatenate([holes[0], holes[-1], holes[:, 0], holes[:, -1]])))
sizes = ndimage.sum(np.ones_like(holes), holes, index=np.arange(n + 1))
for k in range(1, n + 1):
    if k not in border and sizes[k] > 1500:
        core[holes == k] = True
body = np.clip((intensity - 45) / 50.0, 0, 1)                    # bord adouci du corps
body[core & (intensity > 70)] = 1.0
body = np.maximum(body * (ndimage.binary_dilation(core, iterations=2)), core * 1.0)

# Halo : seulement sur 14 px autour du corps, en fondu, plus de voile sur tout le rectangle
dist = ndimage.distance_transform_edt(~core)
alpha = np.maximum(body, alpha * np.clip(1 - dist / 14.0, 0, 1))
alpha[alpha < 0.04] = 0.0

safe = np.maximum(alpha, 1e-3)[..., None]
color = np.clip(diff / safe, 0, 255)
color = np.where(core[..., None], np.clip(rgb, 0, 255), color)   # corps : couleurs d'origine

img = Image.fromarray(np.dstack([color, alpha * 255]).astype(np.uint8), 'RGBA')
# recadrage sur la partie visible (alpha > 35 %), le halo très faible au-delà est coupé
visible = Image.fromarray(((alpha > 0.35) * 255).astype(np.uint8)).getbbox()
pad = 16
img = img.crop((max(0, visible[0] - pad), max(0, visible[1] - pad), min(w, visible[2] + pad), min(h, visible[3] + pad)))
pad = 0
framed = Image.new('RGBA', (img.width + 2 * pad, img.height + 2 * pad), (0, 0, 0, 0))
framed.alpha_composite(img, (pad, pad))
out_dir.mkdir(parents=True, exist_ok=True)
framed.save(out_dir / 'logo-neon.png', optimize=True)
header = framed.resize((round(framed.width * 120 / framed.height), 120), Image.LANCZOS)
header.save(out_dir / 'logo-neon-header.png', optimize=True)
print(framed.size, header.size)
