# Charte or + argent — YAN AGENCY

Logo YA (Y et arc en or, A en argent), lettrage « YAN AGENCY », objet 3D en métal et palette du site, tirés des visuels de `source/`.

## Fichiers

| Fichier | Rôle |
|---|---|
| `source/logo-ya-rond.webp`, `source/banniere-nosy-be.webp` | Visuels de la charte fournis par Yan |
| `make_monogram.py` | Monogramme YA en 7 pièces → `ya-pieces.json`, `assets/shapes/ya.svg` (objet 3D) |
| `make_wordmark.py` | Lettrage « YAN AGENCY » (Λ sans barre) → `wordmark.json` |
| `make_brand.py` | Logo du header (SVG inline dans `index.html` et `a-*.html`), `assets/brand/ya-*.svg`, favicons, `og-image-ya.jpg` |
| `patch_app.py` | Remplace l'objet en verre de `js/app.js` par le YA en métal (appliqué une fois) |
| `patch_colors.py` | Cyan, bleu, violet → or, ambre, argent dans les CSS (appliqué une fois) |
| `apply_charte.py` | Bascule de la copie `nouvelle-charte/` vers la racine (sans le blog) |
| `segment.py` | Aide : masques or / argent du logo source |

Styles propres à la charte : `css/charte.css` (jetons, logo, boutons or) et `css/page.css` (pages intérieures comme `a-propos.html`).

## Régénérer le logo et les icônes

```bash
python -X utf8 maquette-3d/charte-or/make_monogram.py
python -X utf8 maquette-3d/charte-or/make_wordmark.py
python -X utf8 maquette-3d/charte-or/make_brand.py
python -X utf8 maquette-3d/build_public.py
```

## Attention

Le pipeline `maquette-3d/patch_template.py` → `build_site.py` → `apply_to_site.py` n'est pas encore synchronisé avec cette charte : le relancer remettrait l'ancien design à la racine.

[Retour à la maquette 3D](../README.md)
