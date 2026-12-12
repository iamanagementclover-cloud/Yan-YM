"""Reconstruit public/ (dossier de déploiement Firebase) à partir du site à la racine.

    python -X utf8 maquette-3d/build_public.py

Copie les pages (accueil, À propos, blog, sitemap, robots), 404.html, le moteur (css, js,
vendor, licences) et uniquement les
fichiers d'assets réellement référencés, pour ne pas publier les fichiers bruts.
"""
import pathlib
import re
import shutil

ROOT = pathlib.Path(__file__).resolve().parent.parent
PUBLIC = ROOT / 'public'

keep_404 = (PUBLIC / '404.html').read_text(encoding='utf-8') if (PUBLIC / '404.html').exists() else None
if PUBLIC.exists():
    shutil.rmtree(PUBLIC)
PUBLIC.mkdir()
if keep_404:
    (PUBLIC / '404.html').write_text(keep_404, encoding='utf-8')

PAGES = ['index.html', 'a-propos.html', 'tarifs.html', 'lemon.html', 'orbit.html', 'jarvis.html', 'octo.html', 'tany3d.html', 'sitemap.xml', 'robots.txt']   # fichiers publiés à la racine
for page in PAGES:
    if (ROOT / page).exists():
        shutil.copyfile(ROOT / page, PUBLIC / page)
for rel in ['css', 'js', 'vendor', 'licenses', 'assets/fonts', 'assets/brand', 'assets/shapes', 'blog', 'admin']:   # admin : console privée (noindex)
    if (ROOT / rel).exists():
        shutil.copytree(ROOT / rel, PUBLIC / rel)

# Pages du site (accueil, À propos, blog) : on y cherche les images et vidéos référencées.
html_pages = [ROOT / 'index.html', ROOT / 'a-propos.html', ROOT / 'tarifs.html', ROOT / 'lemon.html', ROOT / 'orbit.html', ROOT / 'jarvis.html', ROOT / 'octo.html', ROOT / 'tany3d.html', *sorted((ROOT / 'blog').rglob('*.html'))]
sources = ''.join(p.read_text(encoding='utf-8') for p in html_pages if p.exists())
sources += (ROOT / 'js/yan.js').read_text(encoding='utf-8')
for extra in ['js/sections.js', 'js/blog.js', 'css/sections.css', 'css/charte.css', 'css/page.css', 'css/blog.css', 'css/tarifs.css', 'css/lemon.css', 'css/orbit.css', 'css/jarvis.css', 'css/octo.css', 'css/tany3d.css']:
    if (ROOT / extra).exists():
        sources += (ROOT / extra).read_text(encoding='utf-8')
if keep_404:
    sources += keep_404
refs = set(re.findall(r'assets/[\w./-]+\.(?:png|jpe?g|mp4|svg|webp)', sources))
refs |= {f'assets/{name}' for name in re.findall(r"L \+ '([\w.-]+)'", sources)}   # logos des solutions
missing = []
for ref in sorted(refs):
    src = ROOT / ref
    if not src.exists():
        missing.append(ref)
        continue
    dst = PUBLIC / ref
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(src, dst)

size = sum(p.stat().st_size for p in PUBLIC.rglob('*') if p.is_file())
print(f'{len(refs)} assets référencés, manquants : {missing or "aucun"}')
print(f'public/ : {size / 1e6:.1f} Mo')
