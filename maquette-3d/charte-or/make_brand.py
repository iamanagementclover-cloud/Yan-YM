"""Logo, favicons et image de partage de la nouvelle charte (or + argent).

    python -X utf8 maquette-3d/charte-or/make_monogram.py
    python -X utf8 maquette-3d/charte-or/make_wordmark.py
    python -X utf8 maquette-3d/charte-or/make_brand.py [dossier_du_site]

Dossier du site : la racine du dépôt par défaut. Écrit dans <site>/assets :
- brand/ya-mark.svg, brand/ya-logo.svg : monogramme seul, monogramme + « YAN AGENCY » (couleurs fixes)
- favicon-32.png, favicon-192.png, apple-touch-icon.png, favicon.png, og-image-ya.jpg
et remplace le logo du header de <site>/index.html par le SVG inline (couleurs suivant le thème).
"""
import json
import pathlib
import re
import sys

import cv2
import numpy as np

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SITE = ROOT / (sys.argv[1] if len(sys.argv) > 1 else '.')
mono = json.loads((HERE / 'ya-pieces.json').read_text(encoding='utf-8'))
word = json.loads((HERE / 'wordmark.json').read_text(encoding='utf-8'))
minx, miny, maxx, maxy = mono['bounds']
MW, MH = maxx - minx, maxy - miny

# Dégradés de la charte : (position, couleur)
GOLD = [(0, '#fff0a6'), (0.34, '#f6c445'), (0.6, '#c98a1c'), (0.8, '#f0bd48'), (1, '#8a5a12')]
SILVER = [(0, '#ffffff'), (0.4, '#dfe3e8'), (0.62, '#9aa1ab'), (0.82, '#eef1f4'), (1, '#6d737d')]


def mono_d(scale=1.0, dx=0.0, dy=0.0, metal=None):
    out = []
    for piece in mono['pieces']:
        if metal and piece['metal'] != metal:
            continue
        pts = [((x - minx) * scale + dx, (y - miny) * scale + dy) for x, y in piece['points']]
        out.append('M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in pts) + ' Z')
    return ' '.join(out)


def word_d(scale, dx, dy, key):
    def tr(m):
        x, y = float(m.group(1)), float(m.group(2))
        return f'{x * scale + dx:.1f} {y * scale + dy:.1f}'
    return re.sub(r'(-?[\d.]+) (-?[\d.]+)', tr, word[key])


def grad(gid, stops, fixed=True, var=None):
    rows = []
    for i, (o, c) in enumerate(stops):
        col = f'stop-color:var(--{var}{i}, {c})' if var else f'stop-color:{c}'
        rows.append(f'<stop offset="{o}" style="{col}"/>')
    return f'<linearGradient id="{gid}" x1="0" y1="0" x2="0.25" y2="1">{"".join(rows)}</linearGradient>'


# Composition horizontale : monogramme 120 de haut, lettrage capitale 58, centré.
MARK_H = 120.0
ms = MARK_H / MH
mark_w = MW * ms
GAP = 30.0
ws = 58.0 / word['height']
word_x = mark_w + GAP
word_y = (MARK_H - 58.0) / 2
TOTAL_W = word_x + word['width'] * ws


def logo_svg(inline=False):
    gid = 'yaG' if inline else 'g'
    sid = 'yaS' if inline else 's'
    defs = grad(gid, GOLD, var='ya-g' if inline else None) + grad(sid, SILVER, var='ya-s' if inline else None)
    edge = ' stroke="var(--ya-edge, rgba(0,0,0,.35))" stroke-width="1.2" stroke-linejoin="round"' if inline else ''
    attrs = ('class="brand-logo" role="img" aria-label="YAN AGENCY" focusable="false"' if inline
             else 'xmlns="http://www.w3.org/2000/svg"')
    return (f'<svg {attrs} viewBox="-2 -2 {TOTAL_W + 4:.0f} {MARK_H + 4:.0f}">'
            f'<defs>{defs}</defs>'
            f'<path fill="url(#{gid})"{edge} d="{mono_d(ms, 0, 0, "gold")}"/>'
            f'<path fill="url(#{sid})"{edge} d="{mono_d(ms, 0, 0, "silver")}"/>'
            f'<path fill="url(#{gid})"{edge} d="{word_d(ws, word_x, word_y, "gold")}"/>'
            f'<path fill="url(#{sid})"{edge} d="{word_d(ws, word_x, word_y, "silver")}"/>'
            '</svg>')


brand = SITE / 'assets/brand'
brand.mkdir(parents=True, exist_ok=True)
(brand / 'ya-logo.svg').write_text(logo_svg() + '\n', encoding='utf-8')
(brand / 'ya-mark.svg').write_text(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 {MW + 4:.0f} {MH + 4:.0f}"><defs>'
    + grad('g', GOLD) + grad('s', SILVER) + '</defs>'
    f'<path fill="url(#g)" d="{mono_d(1, 0, 0, "gold")}"/><path fill="url(#s)" d="{mono_d(1, 0, 0, "silver")}"/></svg>\n',
    encoding='utf-8')

# Variante pour fonds clairs (ivoire) : or plus soutenu, argent graphite.
GOLD_LIGHT = [(0, '#f3cf5c'), (0.34, '#dba22a'), (0.6, '#a06a10'), (0.8, '#d39a24'), (1, '#7a4e0c')]
SILVER_LIGHT = [(0, '#a3aab4'), (0.4, '#6b717b'), (0.62, '#3a3f47'), (0.82, '#7d848e'), (1, '#2b3038')]
(brand / 'ya-mark-clair.svg').write_text(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 {MW + 4:.0f} {MH + 4:.0f}"><defs>'
    + grad('g', GOLD_LIGHT) + grad('s', SILVER_LIGHT) + '</defs>'
    f'<path fill="url(#g)" d="{mono_d(1, 0, 0, "gold")}"/><path fill="url(#s)" d="{mono_d(1, 0, 0, "silver")}"/></svg>\n',
    encoding='utf-8')

# Header : SVG inline entre deux marqueurs (relançable).
inline = '<!--ya-logo-->' + logo_svg(inline=True) + '<!--/ya-logo-->'
for page in [SITE / 'index.html', *sorted(SITE.glob('a-*.html'))]:
    html = page.read_text(encoding='utf-8')
    if '<!--ya-logo-->' in html:
        html = re.sub(r'<!--ya-logo-->[\s\S]*?<!--/ya-logo-->', lambda m: inline, html)
    else:
        html = re.sub(r'<img class="brand-logo"[^>]*>', lambda m: inline, html, count=1)
    page.write_text(html, encoding='utf-8')


# ---- Rendus raster (favicons) -------------------------------------------------
def hex_bgr(h):
    h = h.lstrip('#')
    return np.array([int(h[4:6], 16), int(h[2:4], 16), int(h[0:2], 16)], np.float32)


def gradient_image(stops, w, h):
    t = np.clip((np.arange(h)[:, None] / max(h - 1, 1)) + (np.arange(w)[None, :] / max(w - 1, 1)) * 0.25, 0, 1.25) / 1.25
    out = np.zeros((h, w, 3), np.float32)
    for (o0, c0), (o1, c1) in zip(stops, stops[1:]):
        m = (t >= o0) & (t <= o1)
        k = ((t - o0) / max(o1 - o0, 1e-6))[..., None]
        out = np.where(m[..., None], hex_bgr(c0) * (1 - k) + hex_bgr(c1) * k, out)
    return out


def render_icon(size, ring=True):
    S = 4
    N = size * S
    img = np.zeros((N, N, 3), np.float32)
    alpha = np.zeros((N, N), np.uint8)
    cv2.circle(alpha, (N // 2, N // 2), N // 2 - S, 255, -1, cv2.LINE_AA)
    img[:] = hex_bgr('#05070d')
    if ring:
        ringmask = np.zeros((N, N), np.uint8)
        cv2.circle(ringmask, (N // 2, N // 2), int(N * 0.455), 255, max(S, int(N * 0.035)), cv2.LINE_AA)
        g = gradient_image(GOLD, N, N)
        img = np.where(ringmask[..., None] > 0, g * (ringmask[..., None] / 255) + img * (1 - ringmask[..., None] / 255), img)
    inner = N * 0.70
    sc = inner / MW
    ox, oy = (N - MW * sc) / 2, (N - MH * sc) / 2 - N * 0.01
    for metal, stops in (('gold', GOLD), ('silver', SILVER)):
        m = np.zeros((N, N), np.uint8)
        for piece in mono['pieces']:
            if piece['metal'] != metal:
                continue
            pts = np.array([[(x - minx) * sc + ox, (y - miny) * sc + oy] for x, y in piece['points']]) * 16
            cv2.fillPoly(m, [pts.astype(np.int32)], 255, cv2.LINE_AA, shift=4)
        g = gradient_image(stops, N, N)
        k = m[..., None] / 255
        img = g * k + img * (1 - k)
    rgba = np.dstack([img.clip(0, 255).astype(np.uint8), alpha])
    return cv2.resize(rgba, (size, size), interpolation=cv2.INTER_AREA)


assets = SITE / 'assets'
cv2.imwrite(str(assets / 'favicon-32.png'), render_icon(32, ring=False))
cv2.imwrite(str(assets / 'favicon-192.png'), render_icon(192))
cv2.imwrite(str(assets / 'favicon.png'), render_icon(512))
touch = render_icon(180)
bg = np.zeros((180, 180, 3), np.uint8)
bg[:] = (13, 7, 5)
k = touch[..., 3:4] / 255
cv2.imwrite(str(assets / 'apple-touch-icon.png'), (touch[..., :3] * k + bg * (1 - k)).astype(np.uint8))

# Image de partage : la bannière Nosy Be de la charte, recadrée en 1200 x 630.
banner = cv2.imread(str(HERE / 'source/banniere-nosy-be.webp'))
h, w = banner.shape[:2]
scale = 1200 / w
banner = cv2.resize(banner, (1200, round(h * scale)), interpolation=cv2.INTER_AREA)
top = max(0, (banner.shape[0] - 630) // 2 - 10)
cv2.imwrite(str(assets / 'og-image-ya.jpg'), banner[top:top + 630], [cv2.IMWRITE_JPEG_QUALITY, 86])
print(f'logo {TOTAL_W:.0f}x{MARK_H:.0f}, favicons + og-image-ya.jpg écrits dans {assets}')
