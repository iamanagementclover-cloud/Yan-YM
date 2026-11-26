"""Vérifie les sections SANS rien écrire dans le template ni le site.

    python -X utf8 maquette-3d/check_sections.py            # toutes les sections
    python -X utf8 maquette-3d/check_sections.py offres     # une seule
    python -X utf8 maquette-3d/check_sections.py --ref      # régénère sections/_ref/

Contrôles : remplacements HTML_REPS / APP_REPS trouvés, script.js valide (node --check),
section.html présente pour les sections de ORDER, balises de section équilibrées.
"""
import html.parser
import pathlib
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import patch_template as pt  # noqa: E402

args = [a for a in sys.argv[1:] if not a.startswith('--')]
only = args[0] if args else None

if '--ref' in sys.argv:
    ref = pt.SECTIONS / '_ref'
    ref.mkdir(parents=True, exist_ok=True)
    (ref / 'index.base.html').write_text(pt.base_html(), encoding='utf-8')
    keep = pt.apply_reps
    pt.apply_reps = lambda text, attr, label: text
    (ref / 'app.base.js').write_text(pt.patch_app(), encoding='utf-8')
    pt.apply_reps = keep
    print('références écrites dans', ref)
    sys.exit(0)

pt.STRICT = False
pt.patch_html()
pt.patch_app()
problems = [(n, m) for n, m in pt.ERRORS if not only or n == only]


class Balance(html.parser.HTMLParser):
    VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr', 'path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'ellipse', 'stop', 'use'}

    def __init__(self):
        super().__init__()
        self.stack, self.errors = [], []

    def handle_starttag(self, tag, attrs):
        if tag not in self.VOID:
            self.stack.append(tag)

    def handle_startendtag(self, tag, attrs):
        pass

    def handle_endtag(self, tag):
        if tag in self.VOID:
            return
        if not self.stack or self.stack[-1] != tag:
            self.errors.append(f'</{tag}> inattendu (ouvert : {self.stack[-3:]})')
            if tag in self.stack:
                while self.stack and self.stack.pop() != tag:
                    pass
        else:
            self.stack.pop()


for d in pt.section_dirs():
    if only and d.name != only:
        continue
    for part in ('section.html', 'overlay.html'):
        text = pt.read_part(d, part)
        if text:
            b = Balance()
            b.feed(text)
            if b.errors or b.stack:
                problems.append((d.name, f'{part} déséquilibré : {b.errors[:3]} non fermés : {b.stack[:5]}'))
    if d.name in pt.ORDER and not (d / 'section.html').exists():
        problems.append((d.name, 'section.html manquant'))
    js = d / 'script.js'
    if js.exists():
        r = subprocess.run(['node', '--check', str(js)], capture_output=True, text=True, encoding='utf-8')
        if r.returncode:
            problems.append((d.name, 'script.js invalide : ' + (r.stderr or r.stdout).strip()[-400:]))

for name, message in problems:
    print(f'✗ [{name}] {message}')
print('OK' if not problems else f'{len(problems)} problème(s)')
sys.exit(1 if problems else 0)
