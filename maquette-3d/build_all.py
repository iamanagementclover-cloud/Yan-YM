"""Reconstruit tout le site de la copie : template patché, build, application à la racine.

    python -X utf8 maquette-3d/build_all.py
"""
import os as _os, sys as _sys
if _os.environ.get('YAN_FORCE_OLD_PIPELINE') != '1':
    _sys.exit("Script obsolète, arrêté pour protéger le site : depuis décembre 2026, la source du site "
              "est la racine du dépôt (index.html, a-propos.html, tarifs.html, lemon.html, css/, js/, vendor/). "
              "Ce script écraserait la racine avec une ancienne version (sans charte or, tarifs, blog ni Lemon). "
              "Modifiez la racine directement, puis lancez maquette-3d/build_public.py. "
              "Pour forcer malgré tout : YAN_FORCE_OLD_PIPELINE=1.")

import datetime
import json
import pathlib
import subprocess
import sys
import tempfile

HERE = pathlib.Path(__file__).resolve().parent
# Version horodatée (?v=...) : chaque build invalide le cache du navigateur, même plusieurs fois par jour.
brief = json.loads((HERE / 'site.json').read_text(encoding='utf-8'))
brief['version'] = datetime.datetime.now().strftime('%Y%m%d%H%M%S')
tmp = pathlib.Path(tempfile.gettempdir()) / 'yan-site-build.json'
tmp.write_text(json.dumps(brief, ensure_ascii=False), encoding='utf-8')
steps = [
    [sys.executable, '-X', 'utf8', str(HERE / 'patch_template.py')],
    [sys.executable, '-X', 'utf8', str(HERE / 'template/tools/build_site.py'), str(tmp), '--out', str(HERE / 'site')],
    [sys.executable, '-X', 'utf8', str(HERE / 'apply_to_site.py')],
]
for step in steps:
    r = subprocess.run(step, cwd=HERE.parent)
    if r.returncode:
        sys.exit(f'échec : {" ".join(step[3:4])}')
print('site reconstruit')
