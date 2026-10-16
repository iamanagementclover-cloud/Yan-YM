"""Radial spark inspired by the Claude mark: 12 tapered rays of uneven length.
Each ray = convex hull of a base disk and a tip disk; union is star-shaped from centre,
so a polar sweep gives a simple polygon (no crossings, kernel around centre).

    python make_spark.py <make_shape_dir> <out.svg>
"""
import math
import sys

sys.path.insert(0, sys.argv[1])
import make_shape as ms  # noqa: E402

C, R = ms.C, ms.R
# (angle offset deg, length factor, tip half-width) — slight irregularity, hand-drawn feel
RAYS = [
    (0, 1.00, 30), (31, 0.80, 27), (59, 0.93, 29), (91, 0.76, 26),
    (119, 0.97, 30), (149, 0.82, 27), (181, 0.95, 29), (209, 0.78, 26),
    (240, 0.99, 30), (269, 0.81, 27), (301, 0.92, 29), (329, 0.79, 26),
]
BASE_W = 52.0     # half-width at the root
CORE = 120.0      # central disk radius


def inside_ray(px, py, ang, length, wt):
    ax, ay = math.cos(ang), math.sin(ang)
    d = length - wt
    # convex hull of disk(0, BASE_W) and disk(d*a, wt) = union over s of interpolated disks
    lo, hi = 0.0, 1.0
    f = lambda s: math.hypot(px - s * d * ax, py - s * d * ay) - (BASE_W + s * (wt - BASE_W))
    for _ in range(40):                       # f convex in s -> ternary search
        m1, m2 = lo + (hi - lo) / 3, hi - (hi - lo) / 3
        if f(m1) < f(m2):
            hi = m2
        else:
            lo = m1
    return f((lo + hi) / 2) <= 0


def radius(theta):
    ux, uy = math.cos(theta), math.sin(theta)
    best = CORE
    for deg, lf, wt in RAYS:
        ang = math.radians(deg - 90)
        length = R * lf
        if not inside_ray(ux * 1.0, uy * 1.0, ang, length, wt):
            continue
        lo, hi = 0.0, length + 1
        for _ in range(30):
            mid = (lo + hi) / 2
            if inside_ray(ux * mid, uy * mid, ang, length, wt):
                lo = mid
            else:
                hi = mid
        best = max(best, lo)
    return best


steps = 1440
pts = [(C + radius(k / steps * ms.TAU) * math.cos(k / steps * ms.TAU),
        C + radius(k / steps * ms.TAU) * math.sin(k / steps * ms.TAU)) for k in range(steps)]
pts = ms.dedupe(pts) if hasattr(ms, 'dedupe') else pts
raise SystemExit(ms.write_fitted([pts], sys.argv[2]))
