"""Monogramme YA de la nouvelle charte (or + argent), calqué sur maquette-3d/charte-or/source/logo-ya-rond.webp.

    python -X utf8 maquette-3d/charte-or/make_monogram.py [dossier_apercu]

Coordonnées relevées dans le recadrage (200, 220)-(1260, 660) du logo source.
Écrit :
- maquette-3d/charte-or/ya-pieces.json : les 7 pièces (contours + métal), pour le SVG et l'objet 3D
- assets/shapes/ya.svg : une pièce par <path data-metal="gold|silver">
- un aperçu superposé au logo source si un dossier est donné
"""
import json, math, pathlib, sys
from shapely.geometry import Polygon, Point, LineString
from shapely.ops import unary_union

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
GAP = 3.0   # demi-joint entre deux pièces voisines (px)


def chaikin(points, rounds=3, closed=False):
    pts = list(points)
    for _ in range(rounds):
        out = [pts[0]] if not closed else []
        n = len(pts)
        rng = range(n) if closed else range(n - 1)
        for i in rng:
            (x0, y0), (x1, y1) = pts[i], pts[(i + 1) % n]
            out.append((0.75 * x0 + 0.25 * x1, 0.75 * y0 + 0.25 * y1))
            out.append((0.25 * x0 + 0.75 * x1, 0.25 * y0 + 0.75 * y1))
        if not closed:
            out.append(pts[-1])
        pts = out
    return pts


def round_corners(poly, r):
    """Arrondit les angles vifs (ouverture puis fermeture morphologique)."""
    return poly.buffer(-r, join_style=1).buffer(r, join_style=1)


# ---- Y (or) -------------------------------------------------------------------
# Bras gauche : barre oblique, bout bas arrondi.
arm_dir = (0.62, 0.785)
arm = Polygon([(20, 34), (165, 34), (178, 42), (300, 192), (200, 227)])
cap = Point(250, 196).buffer(46, quad_segs=24)
arm = unary_union([arm, cap]).convex_hull
arm = arm.intersection(Polygon([(0, 34), (400, 34), (400, 260), (0, 260)]))
arm = arm.difference(Polygon([(300, 192), (400, 60), (400, 300), (300, 300)]))

# Grand trait droit : du haut à droite jusqu'au joint biais (parallèle à l'arc).
upper = Polygon([(405, 34), (570, 34), (432, 176), (229, 268), (300, 198)])
# Jambe : du joint jusqu'au pied.
stem = Polygon([(229, 268), (432, 176), (246, 394), (238, 403), (88, 404)])

# ---- Arc (or) ------------------------------------------------------------------
U = [(262, 413), (300, 372), (325, 347), (350, 329), (375, 315), (400, 302), (425, 291),
     (450, 280), (475, 267), (500, 256), (525, 244), (550, 233), (575, 223), (600, 214),
     (625, 206), (650, 199), (675, 192), (700, 186), (725, 181), (750, 177), (775, 174),
     (800, 171), (850, 168), (900, 167), (950, 169), (1000, 173), (1030, 179), (1056, 188)]
L = [(1056, 188), (1030, 184), (1000, 182), (950, 181), (900, 182), (850, 185), (800, 190),
     (775, 193), (750, 197), (725, 202), (700, 207), (675, 214), (650, 223), (625, 233),
     (600, 244), (575, 255), (550, 268), (525, 282), (500, 297), (475, 313), (450, 332),
     (425, 352), (400, 375), (382, 394), (362, 408), (340, 414), (262, 414)]
swoosh = Polygon(chaikin(U, 3) + chaikin(L, 3)[1:-1]).buffer(0)

# ---- A (argent) -----------------------------------------------------------------
a_top = Polygon([(402, 288), (624, 34), (630, 34), (725, 170), (630, 187), (603, 148),
                 (557, 215)])
a_leg = Polygon([(657, 239), (752, 212), (890, 411), (765, 402)])
a_bar = Polygon([(542, 312), (692, 312), (742, 397), (460, 397)])

pieces = [
    ('y-bras', 'gold', arm),
    ('y-trait', 'gold', upper),
    ('y-jambe', 'gold', stem),
    ('arc', 'gold', swoosh),
    ('a-sommet', 'silver', a_top),
    ('a-jambe', 'silver', a_leg),
    ('a-barre', 'silver', a_bar),
]

# Le bras gauche passe devant le trait ; l'arc passe devant le A et la jambe du Y.
order_front = ['y-bras', 'arc']
geoms = {name: g for name, _, g in pieces}
for front in order_front:
    for name in geoms:
        if name != front:
            geoms[name] = geoms[name].difference(geoms[front].buffer(2 * GAP))

out = []
for name, metal, _ in pieces:
    g = geoms[name].buffer(-GAP, join_style=2).buffer(0)
    if g.geom_type == 'MultiPolygon':
        g = max(g.geoms, key=lambda p: p.area)
    g = round_corners(g, 2.2).simplify(0.35)
    coords = [(round(x, 1), round(y, 1)) for x, y in g.exterior.coords[:-1]]
    out.append({'name': name, 'metal': metal, 'points': coords})

minx = min(p[0] for o in out for p in o['points']); maxx = max(p[0] for o in out for p in o['points'])
miny = min(p[1] for o in out for p in o['points']); maxy = max(p[1] for o in out for p in o['points'])
(HERE / 'ya-pieces.json').write_text(json.dumps({'bounds': [minx, miny, maxx, maxy], 'pieces': out}, indent=1),
                                      encoding='utf-8')


def path_d(points, dx=0, dy=0):
    return 'M' + ' L'.join(f'{x - dx:.1f} {y - dy:.1f}' for x, y in points) + ' Z'


pad = 6
W, H = maxx - minx + 2 * pad, maxy - miny + 2 * pad
dx, dy = minx - pad, miny - pad
svg = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.0f} {H:.0f}">']
for o in out:
    svg.append(f'<path id="{o["name"]}" data-metal="{o["metal"]}" d="{path_d(o["points"], dx, dy)}"/>')
svg.append('</svg>')
shape_dir = ROOT / 'assets/shapes'
shape_dir.mkdir(parents=True, exist_ok=True)
(shape_dir / 'ya.svg').write_text('\n'.join(svg) + '\n', encoding='utf-8')
print(f'{len(out)} pièces, viewBox {W:.0f}x{H:.0f}')

if len(sys.argv) > 1:
    import cv2, numpy as np
    img = cv2.imread(str(HERE / 'source/logo-ya-rond.webp'))[220:660, 200:1260]
    big = cv2.resize(img, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
    for o in out:
        pts = (np.array(o['points']) * 2).astype(np.int32)
        cv2.polylines(big, [pts], True, (255, 0, 255) if o['metal'] == 'gold' else (0, 255, 0), 1, cv2.LINE_AA)
    cv2.imwrite(str(pathlib.Path(sys.argv[1]) / 'overlay.png'), big)
