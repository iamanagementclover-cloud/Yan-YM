# Maquette 3D Glass — YAN AGENCY

> **Obsolète depuis décembre 2026.** La source du site est la racine du dépôt (`index.html`, `a-propos.html`, `tarifs.html`, `lemon.html`, `css/`, `js/`, `vendor/`). Les modèles de ce dossier n'ont plus la charte or, les tarifs, le blog ni Lemon. `build_all.py`, `apply_to_site.py` et `charte-or/apply_charte.py` refusent donc de tourner (sinon ils écraseraient la racine). Pour publier : modifier la racine, puis `python -X utf8 maquette-3d/build_public.py` et déployer. Toujours valables : `build_public.py` et `blog/build_blog.py`.

Source du site en verre 3D. Le moteur vient du skill `premium-3d-glass`, auquel s'ajoutent les sections YAN AGENCY.

## Fichiers

| Fichier | Rôle |
|---|---|
| `site.json` | Textes des chapitres 3D, palette, forme, e-mail |
| `patch_template.py` | Sections ajoutées (réalisations, solutions, logiciels…), WhatsApp, correctifs du moteur |
| `template/css/yan.css`, `template/js/yan.js` | Styles des sections, données des solutions, bandeaux, modale |
| `shapes/` | Forme en verre (`claude-spark.svg`) et son générateur |
| `apply_to_site.py` | Copie le build à la racine du dépôt et repointe les assets |

## Reconstruire et appliquer

```bash
python -X utf8 maquette-3d/patch_template.py
python -X utf8 maquette-3d/template/tools/build_site.py maquette-3d/site.json --out maquette-3d/site
python -X utf8 maquette-3d/apply_to_site.py
```

Pour un aperçu de la maquette seule : `python -X utf8 maquette-3d/site/serve.py 5180`.
