"""Construit le blog de YAN AGENCY à partir des lots d'articles Markdown.

    python -X utf8 maquette-3d/blog/build_blog.py [dossier_du_site]

Sources : maquette-3d/blog/articles/lot-*.md. Un lot contient plusieurs articles séparés par
une ligne « ===== ». Chaque article commence par un en-tête :

    ---
    titre: Titre affiché (H1)
    seo: Titre de l'onglet et de Google (60 caractères max)
    slug: url-de-l-article
    categorie: Sites web
    mot_cle: mot-clé principal
    mots_cles: secondaire 1, secondaire 2
    description: Méta-description (155 caractères max)
    ---
    Chapô (premier paragraphe), puis le corps en Markdown (## sous-titres).

Liens internes : [texte](article:slug-cible).
Écrit dans <site> : blog/index.html, blog/<slug>.html, blog/categorie/<cat>.html,
sitemap.xml, robots.txt, et maquette-3d/blog/PLAN-SEO.md (le plan éditorial).
"""
import datetime as dt
import html
import json
import pathlib
import re
import sys
import unicodedata

import markdown

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SITE = ROOT / (sys.argv[1] if len(sys.argv) > 1 else '.')
BLOG = SITE / 'blog'
URL = 'https://yanagency.web.app'
TODAY = dt.date(2026, 12, 2)
V = '20261202c'
WA = 'https://wa.me/261321926659?text=Bonjour%20YAN%20AGENCY%2C%20je%20souhaite%20discuter%20d%27un%20projet.'
MAIL = 'yanagency-nosybe@proton.me'

CATEGORIES = [
    ('Nosy Be & tourisme', 'Hôtels, villas, excursions et commerces de l\'île : se faire trouver et réserver en direct.'),
    ('Sites web', 'Créer, refondre et faire vivre un site qui transforme les visites en demandes.'),
    ('Référencement (SEO)', 'Apparaître sur Google, dans votre ville comme à l\'international.'),
    ('Réseaux sociaux', 'Community management, contenus et communauté : Facebook, Instagram, TikTok, WhatsApp.'),
    ('Publicité & marketing', 'Publicité en ligne, e-mails, stratégie et budget : faire connaître votre activité.'),
    ('Agence digitale', 'Choisir un prestataire, préparer son projet, travailler ensemble.'),
    ('E-commerce & paiement', 'Vendre en ligne à Madagascar : boutique, mobile money, livraison.'),
    ('Logiciels, IA & automatisation', 'Gestion, réservations, IA et automatisations pour gagner du temps.'),
]


def slugify(text):
    text = unicodedata.normalize('NFKD', text).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', '-', text.lower()).strip('-')


CAT_SLUG = {name: slugify(name) for name, _ in CATEGORIES}
CAT_DESC = dict(CATEGORIES)
esc = lambda s: html.escape(s, quote=True)


# ---- Lecture des articles ------------------------------------------------------
def parse_lot(text, source):
    out = []
    for chunk in re.split(r'\n=====+\s*\n', text):
        chunk = chunk.strip()
        if not chunk:
            continue
        m = re.match(r'---\n(.*?)\n---\n(.*)', chunk, re.S)
        if not m:
            raise SystemExit(f'{source} : en-tête manquant dans « {chunk[:60]} »')
        meta = {}
        for line in m.group(1).splitlines():
            key, _, value = line.partition(':')
            meta[key.strip()] = value.strip()
        for key in ('titre', 'slug', 'categorie', 'mot_cle', 'description'):
            if not meta.get(key):
                raise SystemExit(f'{source} : « {key} » manquant ({meta.get("slug") or chunk[:40]})')
        if meta['categorie'] not in CAT_SLUG:
            raise SystemExit(f'{source} : catégorie inconnue « {meta["categorie"]} »')
        meta['seo'] = meta.get('seo') or meta['titre']
        meta['mots_cles'] = [k.strip() for k in meta.get('mots_cles', '').split(',') if k.strip()]
        meta['body'] = m.group(2).strip()
        meta['source'] = source
        out.append(meta)
    return out


articles = []
for lot in sorted((HERE / 'articles').glob('lot-*.md')):
    articles += parse_lot(lot.read_text(encoding='utf-8'), lot.name)
slugs = [a['slug'] for a in articles]
dupes = {s for s in slugs if slugs.count(s) > 1}
if dupes:
    raise SystemExit(f'slugs en double : {sorted(dupes)}')
by_slug = {a['slug']: a for a in articles}

warnings = []
md = markdown.Markdown(extensions=['tables', 'sane_lists', 'toc', 'fenced_code'],
                       extension_configs={'toc': {'slugify': lambda v, sep: slugify(v), 'toc_depth': '2'}})
for a in articles:
    def link(m):
        target = m.group(2)
        if target not in by_slug:
            warnings.append(f'{a["slug"]} : lien vers « {target} » introuvable')
            return m.group(1)
        return f'[{m.group(1)}]({target}.html)'
    body = re.sub(r'\[([^\]]+)\]\(article:([a-z0-9-]+)\)', link, a['body'])
    lead, _, rest = body.partition('\n\n')
    md.reset()
    a['lead'] = md.convert(lead)
    md.reset()
    a['html'] = md.convert(rest)
    a['toc'] = md.toc_tokens
    words = len(re.findall(r'\w+', re.sub(r'<[^>]+>', ' ', a['lead'] + a['html'])))
    a['words'] = words
    a['minutes'] = max(2, round(words / 220))
    a['excerpt'] = re.sub(r'<[^>]+>', '', a['lead']).strip()
    a['url'] = f'{URL}/blog/{a["slug"]}.html'
    a['links_out'] = re.findall(r'href="([a-z0-9-]+)\.html"', a['html'])
    a['faq'] = []
    faq = re.search(r'<h2[^>]*>Questions fréquentes</h2>(.*?)(?=<h2|\Z)', a['html'], re.S)
    if faq:
        for q, ans in re.findall(r'<h3[^>]*>(.*?)</h3>\s*(.*?)(?=<h3|\Z)', faq.group(1), re.S):
            a['faq'].append((re.sub(r'<[^>]+>', '', q).strip(), re.sub(r'<[^>]+>', '', ans).strip()))
    if len(a['seo']) > 62:
        warnings.append(f'{a["slug"]} : titre SEO de {len(a["seo"])} caractères')
    if len(a['description']) > 160:
        warnings.append(f'{a["slug"]} : description de {len(a["description"])} caractères')
    if words < 450:
        warnings.append(f'{a["slug"]} : seulement {words} mots')


# ---- Gabarit commun ----------------------------------------------------------------
def logo():
    src = (SITE / 'index.html').read_text(encoding='utf-8')
    m = re.search(r'<!--ya-logo-->[\s\S]*?<!--/ya-logo-->', src)
    return m.group(0) if m else 'YAN AGENCY'


LOGO = logo()


def shell(*, base, title, description, canonical, body, schema, og_type='website', current='blog'):
    nav = [('Offres', f'{base}index.html#offres'), ('Réalisations', f'{base}index.html#realisations'),
           ('Méthode', f'{base}index.html#methode'), ('À propos', f'{base}a-propos.html'),
           ('Blog', f'{base}blog/')]
    navlinks = '\n      '.join(
        f'<a class="nav-x hd-link{" is-current" if n == "Blog" and current == "blog" else ""}" href="{h}"'
        f'{" aria-current=\"page\"" if n == "Blog" and current == "blog" else ""}>{n}</a>' for n, h in nav)
    menulinks = '\n        '.join(
        f'<li><a class="hd-menu-link" href="{h}"><span class="hd-menu-txt"><span class="hd-menu-name">{n}</span></span></a></li>'
        for n, h in [('Accueil', f'{base}index.html')] + nav)
    footlinks = '\n          '.join(f'<li><a class="ct-foot-link" href="{h}">{n}</a></li>'
                                   for n, h in nav + [('Tarifs', f'{base}tarifs.html')])   # Tarifs : pied de page seulement
    cats = '\n          '.join(
        f'<li><a class="ct-foot-link" href="{base}blog/categorie/{CAT_SLUG[n]}.html">{esc(n)}</a></li>'
        for n, _ in CATEGORIES[:5])
    return f'''<!DOCTYPE html>
<html lang="fr" data-theme="dark">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{esc(title)}</title>
<meta name="description" content="{esc(description)}">
<script>(function(){{var t='dark';try{{t=localStorage.getItem('yan-theme-or')||'dark';}}catch(e){{}}document.documentElement.setAttribute('data-theme',t==='dark'?'dark':'light');}})();</script>
<link rel="stylesheet" href="{base}css/styles.css?v={V}">
<link rel="stylesheet" href="{base}css/yan.css?v={V}">
<link rel="stylesheet" href="{base}css/sections.css?v={V}">
<link rel="stylesheet" href="{base}css/charte.css?v={V}">
<link rel="stylesheet" href="{base}css/page.css?v={V}">
<link rel="stylesheet" href="{base}css/blog.css?v={V}">
<meta name="theme-color" content="#05070d">
<link rel="icon" type="image/png" sizes="32x32" href="{base}assets/favicon-32.png">
<link rel="icon" type="image/png" sizes="192x192" href="{base}assets/favicon-192.png">
<link rel="apple-touch-icon" href="{base}assets/apple-touch-icon.png">
<link rel="canonical" href="{canonical}">
<link rel="alternate" type="application/rss+xml" title="Blog YAN AGENCY" href="{URL}/blog/rss.xml">
<meta property="og:type" content="{og_type}">
<meta property="og:url" content="{canonical}">
<meta property="og:site_name" content="YAN AGENCY">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(description)}">
<meta property="og:image" content="{URL}/assets/og-image-ya.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="fr_FR">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(title)}">
<meta name="twitter:description" content="{esc(description)}">
<meta name="twitter:image" content="{URL}/assets/og-image-ya.jpg">
<script type="application/ld+json">
{json.dumps(schema, ensure_ascii=False, indent=1)}
</script>
</head>
<body class="pg bl">
<a class="pg-skip" href="#contenu">Aller au contenu</a>
<header class="pg-top">
  <div class="main-header" role="banner">
    <a class="brand" href="{base}index.html" aria-label="YAN AGENCY, accueil">{LOGO}</a>
    <nav class="header-nav hd-nav" aria-label="Navigation principale">
      {navlinks}
    </nav>
    <div class="header-actions">
      <button type="button" class="theme-toggle" id="themeToggle" aria-label="Passer au thème clair" aria-pressed="true"><svg class="i-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg><svg class="i-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg></button>
      <a class="hd-cta" href="{base}index.html#projet"><span class="hd-cta-label">Lancer mon projet</span><svg class="hd-cta-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
      <button type="button" class="hd-burger" aria-expanded="false" aria-controls="hdMenu" aria-label="Ouvrir le menu"><span class="hd-burger-box" aria-hidden="true"><span></span><span></span><span></span></span></button>
    </div>
  </div>
</header>

<main id="contenu" class="yx pg-main bl-main">
{body}
  <footer class="ct-footer pg-footer" role="contentinfo">
    <div class="ct-foot-main">
      <div class="ct-foot-brand">
        <p class="ct-foot-logo"><span class="ct-foot-mark" aria-hidden="true"></span>YAN AGENCY</p>
        <p class="ct-foot-tag">Agence digitale · Nosy Be. Sites web, marketing digital, logiciels de gestion et automatisations IA, conçus pour faire avancer votre activité.</p>
      </div>
      <nav class="ct-foot-col" aria-label="Plan du site">
        <p class="ct-foot-title">Explorer</p>
        <ul class="ct-foot-list">
          {footlinks}
        </ul>
      </nav>
      <nav class="ct-foot-col" aria-label="Rubriques du blog">
        <p class="ct-foot-title">Le blog</p>
        <ul class="ct-foot-list">
          {cats}
        </ul>
      </nav>
      <div class="ct-foot-col">
        <p class="ct-foot-title">Nous écrire</p>
        <ul class="ct-foot-list">
          <li><a class="ct-foot-link" href="{WA}" target="_blank" rel="noopener">WhatsApp</a></li>
          <li><a class="ct-foot-link" href="mailto:{MAIL}">{MAIL}</a></li>
        </ul>
      </div>
    </div>
    <div class="ct-foot-bottom">
      <p class="ct-foot-copy">&copy; 2026 YAN AGENCY</p>
    </div>
  </footer>
</main>

<div class="hd-menu" id="hdMenu" hidden>
  <div class="hd-menu-backdrop" data-hd-close></div>
  <div class="hd-menu-panel" role="dialog" aria-modal="true" aria-labelledby="hdMenuTitle">
    <div class="hd-menu-top">
      <p class="hd-menu-title" id="hdMenuTitle"><span class="hd-dot" aria-hidden="true"></span>Menu</p>
      <button type="button" class="hd-close" data-hd-close aria-label="Fermer le menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    </div>
    <nav class="hd-menu-nav" aria-label="Pages du site">
      <ol class="hd-menu-list">
        {menulinks}
      </ol>
    </nav>
    <div class="hd-menu-actions">
      <a class="hd-btn hd-btn-cta" href="{base}index.html#projet">Lancer mon projet<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
      <a class="hd-menu-mail" href="mailto:{MAIL}">{MAIL}</a>
    </div>
  </div>
</div>
<script src="{base}js/page.js?v={V}" defer></script>
<script src="{base}js/blog.js?v={V}" defer></script>
</body>
</html>
'''


PUBLISHER = {'@type': 'Organization', 'name': 'YAN AGENCY', 'url': URL,
             'logo': {'@type': 'ImageObject', 'url': f'{URL}/assets/favicon.png'}}


def crumbs_schema(items):
    return {'@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': u} for i, (n, u) in enumerate(items)]}


def card(a, base=''):
    return f'''<li class="bl-card pg-reveal" data-cat="{CAT_SLUG[a["categorie"]]}" data-q="{esc((a["titre"] + " " + a["mot_cle"] + " " + " ".join(a["mots_cles"])).lower())}">
  <a href="{base}{a["slug"]}.html">
    <span class="bl-card-cat">{esc(a["categorie"])}</span>
    <h3 class="bl-card-title">{esc(a["titre"])}</h3>
    <p class="bl-card-txt">{esc(a["excerpt"][:170].rsplit(" ", 1)[0])}…</p>
    <span class="bl-card-meta">{a["minutes"]} min de lecture<span class="bl-card-go" aria-hidden="true">&#8594;</span></span>
  </a>
</li>'''


CTA = '''<aside class="bl-cta" aria-label="Votre projet">
  <img class="bl-cta-mark" src="{base}assets/brand/ya-mark.svg" alt="" width="110" height="44">
  <div>
    <p class="bl-cta-title">Un projet pour votre activité&nbsp;?</p>
    <p class="bl-cta-txt">Site web, réseaux sociaux, publicité, logiciels ou automatisations&nbsp;: décrivez votre besoin, le premier échange est gratuit et sans engagement.</p>
  </div>
  <div class="bl-cta-actions">
    <a class="ch-cta ch-cta-main" href="{base}index.html#projet"><span>Lancer mon projet</span></a>
    <a class="ch-cta ch-cta-alt" href="{wa}" target="_blank" rel="noopener"><span>WhatsApp</span></a>
  </div>
</aside>'''


# ---- Articles -------------------------------------------------------------------
if BLOG.exists():
    for old in list(BLOG.glob('*.html')) + list(BLOG.glob('categorie/*.html')):
        old.unlink()
(BLOG / 'categorie').mkdir(parents=True, exist_ok=True)

for i, a in enumerate(articles):
    cat = a['categorie']
    same = [b for b in articles if b['categorie'] == cat and b is not a]
    linked = [by_slug[s] for s in a['links_out'] if s in by_slug and by_slug[s] is not a]
    related = []
    for b in same[(i % max(1, len(same))):] + same + [x for x in articles if x is not a]:
        if b not in related and b not in linked and b is not a:
            related.append(b)
        if len(related) == 3:
            break
    toc = ''.join(f'<li><a href="#{t["id"]}">{esc(t["name"])}</a></li>' for t in a['toc'])
    schema = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'BlogPosting', 'headline': a['titre'], 'description': a['description'],
         'mainEntityOfPage': a['url'], 'url': a['url'], 'inLanguage': 'fr',
         'datePublished': TODAY.isoformat(), 'dateModified': TODAY.isoformat(),
         'keywords': ', '.join([a['mot_cle']] + a['mots_cles']), 'articleSection': cat,
         'wordCount': a['words'], 'image': f'{URL}/assets/og-image-ya.jpg',
         'author': {'@type': 'Organization', 'name': 'YAN AGENCY', 'url': URL}, 'publisher': PUBLISHER},
        crumbs_schema([('Accueil', URL + '/'), ('Blog', URL + '/blog/'),
                       (cat, f'{URL}/blog/categorie/{CAT_SLUG[cat]}.html'), (a['titre'], a['url'])]),
    ]}
    if a['faq']:
        schema['@graph'].append({'@type': 'FAQPage', 'mainEntity': [
            {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': r}} for q, r in a['faq']]})
    body = f'''
  <article class="bl-article" aria-labelledby="blTitle">
    <nav class="bl-crumbs" aria-label="Fil d'Ariane"><ol>
      <li><a href="../index.html">Accueil</a></li><li><a href="./">Blog</a></li>
      <li><a href="categorie/{CAT_SLUG[cat]}.html">{esc(cat)}</a></li>
    </ol></nav>
    <header class="bl-head">
      <a class="bl-cat" href="categorie/{CAT_SLUG[cat]}.html">{esc(cat)}</a>
      <h1 class="bl-h1" id="blTitle">{esc(a["titre"])}</h1>
      <p class="bl-meta"><span>Par YAN AGENCY</span><span><time datetime="{TODAY.isoformat()}">{TODAY.day} décembre {TODAY.year}</time></span><span>{a["minutes"]} min de lecture</span></p>
      <div class="bl-lead">{a["lead"]}</div>
    </header>
    <div class="bl-layout">
      <aside class="bl-toc" aria-label="Sommaire"><p class="bl-toc-title">Sommaire</p><ol>{toc}</ol></aside>
      <div class="bl-prose">
{a["html"]}
{CTA.format(base="../", wa=WA)}
      </div>
    </div>
  </article>
  <section class="yx-sec bl-related" aria-labelledby="blRel">
    <h2 class="bl-sec-title" id="blRel">À lire ensuite</h2>
    <ul class="bl-grid">
{"".join(card(b) for b in related)}
    </ul>
    <p class="pg-more"><a class="yx-link" href="./">Tous les articles <span aria-hidden="true">&#8594;</span></a></p>
  </section>
'''
    (BLOG / f'{a["slug"]}.html').write_text(shell(
        base='../', title=f'{a["seo"]} | YAN AGENCY' if len(a['seo']) <= 46 else a['seo'],
        description=a['description'], canonical=a['url'], body=body, schema=schema, og_type='article'),
        encoding='utf-8')


# ---- Index et catégories -------------------------------------------------------------
def listing(*, base, items, active):
    chips = [f'<a class="bl-chip{" is-active" if active is None else ""}" href="{base}" data-cat="">Tous <span>{len(articles)}</span></a>']
    for name, _ in CATEGORIES:
        n = sum(1 for a in articles if a['categorie'] == name)
        chips.append(f'<a class="bl-chip{" is-active" if active == name else ""}" href="{base}categorie/{CAT_SLUG[name]}.html" '
                     f'data-cat="{CAT_SLUG[name]}">{esc(name)} <span>{n}</span></a>')
    return f'''<div class="bl-tools">
      <label class="bl-search"><span class="cf-sr">Rechercher un article</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M20 20l-4.6-4.6"/></svg>
        <input type="search" id="blSearch" placeholder="Rechercher : site web, Nosy Be, Facebook…" autocomplete="off"></label>
      <nav class="bl-chips" aria-label="Rubriques">{"".join(chips)}</nav>
    </div>
    <p class="bl-count" id="blCount" role="status" aria-live="polite"></p>
    <ul class="bl-grid" id="blGrid">
{"".join(card(a, "" if base == "./" else "../") for a in items)}
    </ul>
    <p class="bl-empty" id="blEmpty" hidden>Aucun article ne correspond. Essayez un autre mot.</p>'''


index_schema = {'@context': 'https://schema.org', '@graph': [
    {'@type': 'Blog', 'name': 'Le blog YAN AGENCY', 'url': f'{URL}/blog/', 'inLanguage': 'fr', 'publisher': PUBLISHER,
     'blogPost': [{'@type': 'BlogPosting', 'headline': a['titre'], 'url': a['url']} for a in articles]},
    crumbs_schema([('Accueil', URL + '/'), ('Blog', URL + '/blog/')])]}
index_body = f'''
  <section class="bl-hero" aria-labelledby="blHero">
    <p class="yx-eyebrow"><span class="eyebrow-dot"></span>Le blog · Agence digitale à Nosy Be</p>
    <h1 class="pg-title" id="blHero">Sites web, marketing digital<br>et <span class="pg-gold">réseaux sociaux</span>, sans jargon.</h1>
    <p class="yx-lead">{len(articles)} guides pratiques pour les hôtels, commerces et entrepreneurs de Nosy Be et de Madagascar&nbsp;: se faire trouver sur Google, attirer des clients sur les réseaux, vendre en ligne et gagner du temps.</p>
  </section>
  <section class="bl-list" aria-label="Articles">
    {listing(base="./", items=articles, active=None)}
  </section>
'''
(BLOG / 'index.html').write_text(shell(
    base='../', title='Blog marketing digital, site web et réseaux sociaux | YAN AGENCY',
    description='Guides pratiques pour hôtels, commerces et entrepreneurs de Nosy Be et Madagascar : site web, référencement, réseaux sociaux, publicité, e-commerce et IA.',
    canonical=f'{URL}/blog/', body=index_body, schema=index_schema), encoding='utf-8')

for name, desc in CATEGORIES:
    items = [a for a in articles if a['categorie'] == name]
    url = f'{URL}/blog/categorie/{CAT_SLUG[name]}.html'
    body = f'''
  <section class="bl-hero" aria-labelledby="blHero">
    <nav class="bl-crumbs" aria-label="Fil d'Ariane"><ol><li><a href="../../index.html">Accueil</a></li><li><a href="../">Blog</a></li></ol></nav>
    <p class="yx-eyebrow"><span class="eyebrow-dot"></span>Rubrique · {len(items)} articles</p>
    <h1 class="pg-title" id="blHero">{esc(name)}</h1>
    <p class="yx-lead">{esc(desc)}</p>
  </section>
  <section class="bl-list" aria-label="Articles">
    {listing(base="../", items=items, active=name)}
  </section>
'''
    page = shell(base='../../', title=f'{name} : guides et conseils | Blog YAN AGENCY', description=desc,
                 canonical=url, body=body, schema={'@context': 'https://schema.org', '@graph': [
                     {'@type': 'CollectionPage', 'name': name, 'url': url, 'description': desc},
                     crumbs_schema([('Accueil', URL + '/'), ('Blog', URL + '/blog/'), (name, url)])]})
    # les cartes d'une rubrique pointent vers ../<slug>.html
    (BLOG / 'categorie' / f'{CAT_SLUG[name]}.html').write_text(page, encoding='utf-8')

# ---- Flux RSS, plan du site, robots ----------------------------------------------------
rss_items = ''.join(f'''
  <item><title>{esc(a["titre"])}</title><link>{a["url"]}</link><guid>{a["url"]}</guid>
  <description>{esc(a["description"])}</description><category>{esc(a["categorie"])}</category>
  <pubDate>{TODAY.strftime("%a, %d %b %Y")} 08:00:00 +0300</pubDate></item>''' for a in articles)
(BLOG / 'rss.xml').write_text(f'''<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>Blog YAN AGENCY</title><link>{URL}/blog/</link>
<description>Site web, marketing digital et réseaux sociaux pour Nosy Be et Madagascar.</description><language>fr</language>{rss_items}
</channel></rss>
''', encoding='utf-8')

pages = [(f'{URL}/', '1.0'), (f'{URL}/a-propos.html', '0.7'), (f'{URL}/tarifs.html', '0.7'), (f'{URL}/blog/', '0.8')]
pages += [(f'{URL}/blog/categorie/{CAT_SLUG[n]}.html', '0.6') for n, _ in CATEGORIES]
pages += [(a['url'], '0.6') for a in articles]
(SITE / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + ''.join(f'  <url><loc>{u}</loc><lastmod>{TODAY.isoformat()}</lastmod><priority>{p}</priority></url>\n' for u, p in pages)
    + '</urlset>\n', encoding='utf-8')
(SITE / 'robots.txt').write_text(f'User-agent: *\nAllow: /\n\nSitemap: {URL}/sitemap.xml\n', encoding='utf-8')

# ---- Plan éditorial ----------------------------------------------------------------------
rows = ['| # | Titre | Mot-clé principal | Rubrique | Mots |', '|---|---|---|---|---|']
rows += [f'| {i + 1} | [{a["titre"]}](../../blog/{a["slug"]}.html) | {a["mot_cle"]} | {a["categorie"]} | {a["words"]} |'
         for i, a in enumerate(articles)]
(HERE / 'PLAN-SEO.md').write_text('# Plan éditorial du blog\n\nGénéré par `build_blog.py` à partir des lots d\'articles.\n\n'
                                  + '\n'.join(rows) + '\n', encoding='utf-8')

print(f'{len(articles)} articles, {sum(a["words"] for a in articles)} mots')
for w in warnings:
    print('  !', w)
