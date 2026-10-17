"""Formes candidates sur mesure pour YAN AGENCY.

    python make_candidates.py <make_shape_dir> <out_dir>
"""
import pathlib
import sys

sys.path.insert(0, sys.argv[1])
import make_shape as ms  # noqa: E402

out = pathlib.Path(sys.argv[2])


def y_mono():
    """Y du logo : deux bras biseautés à l'horizontale, fût vertical."""
    pts = [(130, 90), (330, 90), (500, 330), (670, 90), (870, 90),
           (595, 480), (595, 930), (405, 930), (405, 480)]
    return [ms.fillet(pts, [26, 26, 40, 26, 26, 30, 26, 26, 30])]


def chevron():
    """Lambda du logo (le A sans barre) : direction, sommet, élan."""
    pts = [(500, 90), (900, 880), (700, 880), (500, 480), (300, 880), (100, 880)]
    return [ms.fillet(pts, [60, 30, 30, 50, 30, 30])]


def bubble():
    """Bulle de conversation : assistant IA, échange, support."""
    pts = [(120, 150), (880, 150), (880, 720), (430, 720), (230, 900), (270, 720), (120, 720)]
    return [ms.fillet(pts, [150, 150, 150, 40, 40, 40, 150])]


def y_code():
    """< Y > : le Y du logo encadré de deux chevrons, signature code de l'agence."""
    k, cx, cy = 0.78, 500, 500                        # Y réduit, centré
    y = [(cx + (x - 500) * k, cy + (yy - 510) * k) for x, yy in
         [(130, 90), (330, 90), (500, 330), (670, 90), (870, 90),
          (595, 480), (595, 930), (405, 930), (405, 480)]]
    y = ms.fillet(y, [16, 16, 24, 16, 16, 18, 16, 16, 18])

    def chev(tx, side, h=232, depth=150, thick=94):
        s = side                                     # +1 : « < », -1 : « > »
        p = [(tx, cy), (tx + s * depth, cy - h), (tx + s * (depth + thick), cy - h),
             (tx + s * thick, cy), (tx + s * (depth + thick), cy + h), (tx + s * depth, cy + h)]
        if s < 0:
            p = p[::-1]                              # garder le même sens de parcours
        return ms.fillet(p, [22, 14, 14, 30, 14, 14] if s > 0 else [14, 14, 30, 14, 14, 22])
    return [y, chev(-75, 1), chev(1075, -1)]


def gap(a, b):
    return min(((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2) ** 0.5 for p in a for q in b)


yc = y_code()
print('écart Y / chevron', round(gap(yc[0], yc[1])), round(gap(yc[0], yc[2])))
for c in yc:
    print('  crossings', ms.self_crossings(c), f'area {ms.area(c):.0f}')

for name, fn in {'y-mono': y_mono, 'chevron': chevron, 'bubble': bubble, 'y-code': y_code}.items():
    c = fn()
    print(name, 'crossings', ms.self_crossings(c[0]),
          f'kernel {ms.kernel_area(c[0]) / ms.area(c[0]):.1%}')
    ms.write_fitted(c, str(out / f'{name}.svg'))
