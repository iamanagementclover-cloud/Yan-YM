"""Segmente le monogramme YA (or / argent) du logo source en masques binaires."""
import sys, pathlib
import cv2, numpy as np
ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'maquette-3d/charte-or/out'
OUT.mkdir(parents=True, exist_ok=True)
img = cv2.imread(str(ROOT / 'maquette-3d/charte-or/source/logo-ya-rond.webp'))
x0, y0, x1, y1 = 200, 220, 1260, 660
crop = img[y0:y1, x0:x1]
hsv = cv2.cvtColor(crop, cv2.COLOR_BGR2HSV)
h, s, v = cv2.split(hsv)
gold = ((h >= 10) & (h <= 34) & (s >= 110) & (v >= 120)).astype(np.uint8) * 255
silver = ((s <= 70) & (v >= 95)).astype(np.uint8) * 255
cv2.imwrite(str(OUT / 'gold.png'), gold)
cv2.imwrite(str(OUT / 'silver.png'), silver)
vis = crop.copy() // 3
vis[gold > 0] = (0, 180, 255)
vis[silver > 0] = (255, 255, 255)
cv2.imwrite(str(OUT / 'seg.png'), vis)
