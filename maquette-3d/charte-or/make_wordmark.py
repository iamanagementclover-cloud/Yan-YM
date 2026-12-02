"""Lettrage « YAN AGENCY » de la nouvelle charte, dessiné en géométrie (Λ sans barre comme le logo).

    python -X utf8 maquette-3d/charte-or/make_wordmark.py

Hauteur de capitale 100, graisse 19. Écrit maquette-3d/charte-or/wordmark.json :
{ "gold": d (YAN), "silver": d (AGENCY), "width": ..., "height": 100 }
"""
import json, math, pathlib
from shapely.geometry import LineString, Polygon, box
from shapely.ops import unary_union
from shapely import affinity

HERE = pathlib.Path(__file__).resolve().parent
CAP, W = 100.0, 19.0
BAND = box(-50, 0, 2000, CAP)


def stroke(*pts):
    return LineString(pts).buffer(W / 2, cap_style=2, join_style=2, mitre_limit=6)


def arc(cx, cy, rx, ry, a0, a1, n=64):
    pts = [(cx + rx * math.cos(math.radians(a0 + (a1 - a0) * i / n)),
            cy + ry * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
    return LineString(pts).buffer(W / 2, cap_style=2, join_style=1)


def letter_Y(w=104):
    m = w / 2
    g = unary_union([stroke((0, -20), (m, 50)), stroke((w, -20), (m, 50)), stroke((m, 46), (m, 120))])
    return g.intersection(box(-30, 0, w + 30, CAP)).intersection(box(-W * 0.2, -10, w + W * 0.2, 200)), w


def letter_L(w=100):   # Λ
    m = w / 2
    g = unary_union([stroke((m, -14), (0 + W * 0.15, 120)), stroke((m, -14), (w - W * 0.15, 120))])
    return g.intersection(BAND).intersection(box(-5, -10, w + 5, 200)), w


def letter_N(w=88):
    g = unary_union([stroke((W / 2, -10), (W / 2, 110)), stroke((w - W / 2, -10), (w - W / 2, 110)),
                     Polygon([(0, 0), (W * 1.25, 0), (w, CAP), (w - W * 1.25, CAP)])])
    return g.intersection(BAND), w


def letter_E(w=74):
    g = unary_union([stroke((W / 2, -10), (W / 2, 110)), box(0, 0, w, W * 0.92),
                     box(0, CAP / 2 - W * 0.45, w * 0.86, CAP / 2 + W * 0.45), box(0, CAP - W * 0.92, w, CAP)])
    return g.intersection(BAND), w


def letter_C(w=92):
    r = CAP / 2 - W / 2
    g = arc(w / 2, CAP / 2, w / 2 - W / 2, r, 40, 320)
    return g.intersection(BAND), w


def letter_G(w=96):
    r = CAP / 2 - W / 2
    g = unary_union([arc(w / 2, CAP / 2, w / 2 - W / 2, r, 40, 360),
                     box(w * 0.52, CAP / 2 - W * 0.45, w, CAP / 2 + W * 0.45),
                     box(w - W, CAP / 2, w, CAP * 0.86)])
    return g.intersection(BAND), w


GLYPHS = {'Y': letter_Y, 'A': letter_L, 'N': letter_N, 'E': letter_E, 'C': letter_C, 'G': letter_G}
TRACK, SPACE = 9.0, 38.0


def setword(word, x):
    parts = []
    for ch in word:
        g, w = GLYPHS[ch]()
        parts.append(affinity.translate(g, xoff=x))
        x += w + TRACK
    return unary_union(parts), x - TRACK


def to_d(geom):
    polys = geom.geoms if geom.geom_type == 'MultiPolygon' else [geom]
    out = []
    for p in polys:
        p = p.simplify(0.15)
        for ring in [p.exterior, *p.interiors]:
            c = list(ring.coords)[:-1]
            out.append('M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in c) + ' Z')
    return ' '.join(out)


yan, x = setword('YAN', 0)
agency, end = setword('AGENCY', x + SPACE)
(HERE / 'wordmark.json').write_text(json.dumps({'gold': to_d(yan), 'silver': to_d(agency),
                                                'width': round(end, 1), 'height': CAP}), encoding='utf-8')
print('largeur', round(end, 1))
