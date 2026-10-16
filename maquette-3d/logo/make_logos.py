"""Propositions de logo YAN AGENCY + étincelle. Génère logo-a/b/c.svg et propositions.html.

    python -X utf8 maquette-3d/logo/make_logos.py
"""
import pathlib

HERE = pathlib.Path(__file__).resolve().parent
SPARK = (HERE / 'spark-path.txt').read_text().strip()      # centrée en 0,0, rayon ~100

GRAD = ('<linearGradient id="g{n}" x1="0" y1="0" x2="1" y2="0.35">'
        '<stop offset="0" stop-color="#17d3f2"/><stop offset="0.5" stop-color="#3b6bfd"/>'
        '<stop offset="1" stop-color="#c74bf5"/></linearGradient>')
STROKE = 'fill="none" stroke="url(#g{n})" stroke-width="30" stroke-linejoin="miter" stroke-miterlimit="10"'

# Tracés prolongés au-delà de la bande 20..160 puis coupés à plat par un clip, comme le logo d'origine
Y = 'M-21.2 -10 L48 88 L117.2 -10 M48 82 V190'
A = 'M-10.7 190 L50 20 L110.7 190'
N = 'M0 190 V20 L90 160 V-10'


def wordmark(n, x, y, scale=1.0, apex_spark=False):
    s = STROKE.format(n=n)
    a_path = 'M-10.7 190 L36 60 M64 60 L110.7 190' if apex_spark else A
    parts = [f'<path d="{Y}" {s}/>', f'<path d="{a_path}" transform="translate(140 0)" {s}/>',
             f'<path d="{N}" transform="translate(290 0)" {s}/>']
    band = (f'<clipPath id="band{n}"><rect x="-40" y="20" width="480" height="140"/></clipPath>')
    parts = [band, f'<g clip-path="url(#band{n})">{"".join(parts)}</g>']
    if apex_spark:
        parts.append(f'<path d="{SPARK}" transform="translate(190 40) scale(0.36)" fill="url(#g{n})"/>')
    return f'<g transform="translate({x} {y}) scale({scale})">{"".join(parts)}</g>'


def agency(n, cx, y, width, ink):
    half = width / 2
    return (f'<rect x="{cx - half}" y="{y - 3}" width="{half - 150}" height="6" rx="3" fill="url(#g{n})"/>'
            f'<rect x="{cx + 150}" y="{y - 3}" width="{half - 150}" height="6" rx="3" fill="url(#g{n})"/>'
            f'<text x="{cx}" y="{y + 11}" text-anchor="middle" font-family="Space Grotesk, Arial, sans-serif" '
            f'font-size="30" font-weight="600" letter-spacing="15" fill="{ink}">AGENCY</text>')


def logo_a(ink):
    """Étincelle à gauche, monogramme YAN, AGENCY dessous."""
    n = 'a'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 300"><defs>{GRAD.format(n=n)}</defs>'
            f'<path d="{SPARK}" transform="translate(130 125) scale(0.95)" fill="url(#g{n})"/>'
            f'{wordmark(n, 270, 40)}{agency(n, 480, 250, 420, ink)}</svg>')


def logo_b(ink):
    """L'étincelle remplace la pointe du A : le symbole fait partie du nom."""
    n = 'b'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 300"><defs>{GRAD.format(n=n)}</defs>'
            f'{wordmark(n, 72, 30, apex_spark=True)}{agency(n, 280, 250, 480, ink)}</svg>')


def logo_c(ink):
    """Icône d'app : étincelle blanche sur pastille dégradée, nom à droite."""
    n = 'c'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 260"><defs>{GRAD.format(n=n)}</defs>'
            f'<rect x="20" y="30" width="200" height="200" rx="58" fill="url(#g{n})"/>'
            f'<path d="{SPARK}" transform="translate(120 130) scale(0.78)" fill="#ffffff"/>'
            f'{wordmark(n, 270, 46, scale=0.78)}'
            f'<text x="272" y="222" font-family="Space Grotesk, Arial, sans-serif" font-size="27" font-weight="600" '
            f'letter-spacing="14" fill="{ink}">AGENCY</text></svg>')


LOGOS = [('A', 'Étincelle + monogramme', "Le symbole vit seul (favicon, avatar) et le nom reste lisible à côté.", logo_a),
         ('B', 'Étincelle intégrée au A', "L'étincelle remplace la pointe du A : une seule silhouette mémorable.", logo_b),
         ('C', "Icône d'app + nom", "Pastille dégradée réutilisable telle quelle pour les icônes iOS, Android et le web.", logo_c)]

for key, _, _, fn in LOGOS:
    (HERE / f'logo-{key.lower()}.svg').write_text(fn('#eef2fa'), encoding='utf-8')

cards = ''.join(
    f'<section class="row"><header><span class="k">{key}</span><h2>{title}</h2><p>{why}</p></header>'
    f'<div class="pair"><div class="tile dark">{fn("#eef2fa")}</div><div class="tile light">{fn("#151b2b")}</div></div></section>'
    for key, title, why, fn in LOGOS)

page = f'''<!doctype html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>Logo YAN AGENCY</title>
<link rel="stylesheet" href="../../css/fonts.css">
<style>
body{{margin:0;background:#070a14;color:#eef2fa;font-family:'Space Grotesk',Arial,sans-serif;padding:48px 24px}}
h1{{font-weight:400;font-size:40px;letter-spacing:-.02em;margin:0 0 8px}}
.lead{{color:#9aa4ba;margin:0 0 40px}}
.row{{max-width:1200px;margin:0 auto 48px}}
header{{display:flex;align-items:baseline;gap:14px;flex-wrap:wrap;margin-bottom:16px}}
.k{{width:30px;height:30px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:linear-gradient(90deg,#17d3f2,#3b6bfd,#c74bf5);color:#04101a;font-weight:600}}
h2{{font-weight:500;font-size:22px;margin:0}} header p{{color:#9aa4ba;margin:0;flex-basis:100%}}
.pair{{display:grid;grid-template-columns:1fr 1fr;gap:16px}}
.tile{{border-radius:22px;padding:28px;display:flex;align-items:center;justify-content:center;min-height:220px}}
.tile svg{{width:100%;max-width:480px;height:auto}}
.dark{{background:#050b16;border:1px solid rgba(255,255,255,.1)}} .light{{background:#f3f5fa}}
@media(max-width:760px){{.pair{{grid-template-columns:1fr}}}}
</style></head><body>
<div class="row"><h1>Logo YAN AGENCY</h1><p class="lead">Trois propositions, chacune sur fond sombre (site) et sur fond clair (documents).</p></div>
{cards}</body></html>'''
(HERE / 'propositions.html').write_text(page, encoding='utf-8')
print('ok')
