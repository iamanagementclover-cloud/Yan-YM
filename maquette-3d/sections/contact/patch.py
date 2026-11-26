# Contact et pied de page (préfixe ct-) : la section appartient au moteur 3D.
# Remplacements exacts appliqués à index.html (motif copié depuis sections/_ref/index.base.html)
# et au moteur app.js (motifs copiés depuis sections/_ref/app.base.js).
#
# Contraintes du moteur respectées :
# - <section class="contact" id="contact"> conservée (le moteur calcule la progression du chapitre contact).
# - .contact-card conservée, rayon 30 px (CARD_RADIUS_PX) : la carte en verre 3D du thème sombre
#   se cale sur son rectangle à chaque image, y compris quand la confirmation change sa hauteur.
# - #contact-title garde la structure <span class="line"><span class="line-inner">…</span></span>.
# - .footer-top conservé (le moteur le branche sur le retour en haut).
# - data-email et le champ name="project" restent compatibles avec buildMailto (crochet de test).
# - setupContactForm est neutralisé : script.js gère validation, envoi et confirmation.
# Les textes sont écrits en dur, sauf la mention du pied de page : {{YEAR}} et {{BRAND}} sont remplis
# par build_site.py (année de la construction), puis script.js affiche l'année courante.

OLD_SECTION = '''<section class="contact" id="contact" aria-labelledby="contact-title">
  <div class="contact-inner">
    <div class="contact-intro">
      <p class="contact-eyebrow"><span class="eyebrow-dot"></span>{{NAV_CONTACT}} / 05</p>
      <h2 class="contact-title" id="contact-title"><span class="line"><span class="line-inner">{{CT_A}}</span></span><span class="line muted"><span class="line-inner">{{CT_B}}</span></span></h2>
      <p class="contact-lead">{{CONTACT_LEAD}}</p>
      <a class="contact-mail" href="mailto:{{EMAIL}}">{{EMAIL}} <span class="arrow">&#8599;</span></a>
      <a class="yx-btn yx-btn-wa contact-wa" href="https://wa.me/261321926659?text=Bonjour%20YAN%20AGENCY%2C%20je%20souhaite%20discuter%20d%27un%20projet." target="_blank" rel="noopener"><svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M16.004 3C9.377 3 4 8.373 4 15c0 2.34.64 4.53 1.75 6.41L4 29l7.78-1.7A11.94 11.94 0 0 0 16.004 27C22.63 27 28 21.63 28 15S22.63 3 16.004 3zm0 21.8c-1.98 0-3.830-.55-5.410-1.5l-.39-.23-4.62 1.01 1-4.5-.25-.4A9.77 9.77 0 0 1 5.2 15c0-5.96 4.85-10.8 10.8-10.8S26.8 9.04 26.8 15 21.96 24.8 16.004 24.8zm5.98-8.13c-.33-.16-1.93-.95-2.23-1.06-.3-.11-.52-.16-.74.16-.22.33-.85 1.06-1.04 1.270-.19.22-.38.24-.71.08-.33-.16-1.38-.51-2.63-1.63-.97-.87-1.63-1.94-1.82-2.27-.19-.33-.02-.5.14-.67.14-.14.33-.38.49-.57.16-.19.22-.33.33-.55.11-.22.05-.41-.03-.57-.08-.16-.74-1.78-1.01-2.44-.27-.64-.54-.55-.74-.56h-.63c-.22 0-.57.08-.87.41-.3.33-1.14 1.11-1.14 2.72s1.17 3.15 1.33 3.37c.16.22 2.3 3.51 5.57 4.92.78.34 1.39.54 1.86.69.78.25 1.490.21 2.050.13.63-.09 1.93-.79 2.2-1.55.27-.76.27-1.41.19-1.55-.08-.14-.3-.22-.63-.38z"/></svg>Écrire sur WhatsApp</a>
      <dl class="contact-facts"><div><dt>Intervention</dt><dd>International, à distance</dd></div><div><dt>Réponse</dt><dd>Sous 2 h en semaine</dd></div><div><dt>Langues</dt><dd>Français · English</dd></div></dl>
    </div>
    <form class="contact-card" id="contact-form" data-email="{{EMAIL}}">
      <div class="card-head"><span>{{FORM_TITLE}}</span><span class="arrow">&#8599;</span></div>
      <div class="field-grid">
        <label class="field"><span class="field-label">{{F_NAME}} <em>*</em></span><input type="text" name="name" placeholder="{{F_NAME_PLACEHOLDER}}" autocomplete="name" required></label>
        <label class="field"><span class="field-label">{{F_EMAIL}} <em>*</em></span><input type="email" name="email" placeholder="{{F_EMAIL_PLACEHOLDER}}" autocomplete="email" required></label>
        <label class="field field-wide"><span class="field-label">{{F_COMPANY}} <small>{{F_OPTIONAL}}</small></span><input type="text" name="company" placeholder="{{F_COMPANY_PLACEHOLDER}}" autocomplete="organization"></label>
        <label class="field field-wide"><span class="field-label">{{F_PROJECT}} <em>*</em></span><textarea name="project" rows="4" placeholder="{{F_PROJECT_PLACEHOLDER}}" required></textarea></label>
      </div>
      <div class="card-foot">
        <p class="card-note">{{FORM_NOTE}}</p>
        <button type="submit" class="pill-btn"><span class="btn-label">{{FORM_BUTTON}}</span> <span class="arrow">&#8599;</span></button>
      </div>
    </form>
  </div>
  <footer class="contact-footer">
    <span>&copy; {{YEAR}} &mdash; {{BRAND}}</span>
    <span class="footer-spec">{{FOOTER_SPEC}}</span>
    <a href="#slide-1" class="footer-top">{{FOOTER_TOP}} <span aria-hidden="true">&uarr;</span></a>
  </footer>
</section>'''

_i = OLD_SECTION.index('<svg viewBox="0 0 32 32"')
WA_ICON = OLD_SECTION[_i:OLD_SECTION.index('</svg>', _i) + len('</svg>')]
WA_HREF = 'https://wa.me/261321926659?text=Bonjour%20YAN%20AGENCY%2C%20je%20souhaite%20discuter%20d%27un%20projet.'
EMAIL = 'ia.management.clover@gmail.com'
MAIL_ICON = ('<svg class="ct-i-mail" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" '
             'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
             '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4.5 7.5l7.5 5.5 7.5-5.5"/></svg>')
TICK = '<svg class="ct-tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
EDIT_ICON = ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" '
             'stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z"/>'
             '<path d="M13.5 6.5l4 4"/></svg>')
SPARK = ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" '
         'aria-hidden="true"><path d="M12 3.5l1.9 5.1L19 10.5l-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9L12 3.5z"/></svg>')


def pill(kind, name, value, label):
    return (f'<label class="ct-pill"><input type="{kind}" name="{name}" value="{value}" data-label="{label}">'
            f'<span class="ct-pill-box">{TICK}<span>{label}</span></span></label>')


NEEDS = [('site', 'Site web'), ('boutique', 'Boutique / réservation'), ('logiciel', 'Logiciel de gestion'),
         ('marketing', 'Réseaux sociaux &amp; publicité'), ('ia', 'IA &amp; automatisation'), ('formation', 'Formation IA'), ('autre', 'Autre')]
TIMINGS = [('asap', 'Dès que possible'), ('mois', 'Dans 1 à 3 mois'), ('veille', 'Je me renseigne')]
NEED_PILLS = '\n            '.join(pill('checkbox', 'besoin', v, l) for v, l in NEEDS)
TIMING_PILLS = '\n            '.join(pill('radio', 'echeance', v, l) for v, l in TIMINGS)

NEW_SECTION = '''<section class="contact ct" id="contact" aria-labelledby="contact-title">
  <div class="contact-inner ct-inner">
    <div class="contact-intro ct-intro">
      <p class="contact-eyebrow"><span class="eyebrow-dot"></span>Contact</p>
      <h2 class="contact-title" id="contact-title"><span class="line"><span class="line-inner">Parlons de</span></span><span class="line muted"><span class="line-inner">votre projet.</span></span></h2>
      <p class="contact-lead ct-lead">Décrivez votre besoin en quelques lignes&nbsp;: le premier échange est gratuit et sans engagement.</p>
      <div class="ct-direct">
        <a class="yx-btn yx-btn-wa contact-wa" href="[[WA_HREF]]" target="_blank" rel="noopener" data-from="contact-intro">[[WA_ICON]]Écrire sur WhatsApp</a>
        <a class="contact-mail ct-mail" href="mailto:[[EMAIL]]" data-ct-track="contact-email">[[EMAIL]] <span class="arrow" aria-hidden="true">&#8599;</span></a>
      </div>
      <dl class="contact-facts ct-facts">
        <div><dt>Intervention</dt><dd>International, à distance</dd></div>
        <div><dt>Réponse</dt><dd>Sous 2&nbsp;h en semaine</dd></div>
        <div><dt>Langues</dt><dd>Français · English</dd></div>
      </dl>
    </div>
    <form class="contact-card ct-card" id="contact-form" data-email="[[EMAIL]]" novalidate aria-labelledby="ct-form-title">
      <span class="ct-pulse" aria-hidden="true"></span>
      <div class="ct-body" id="ct-body">
        <div class="ct-head">
          <div class="ct-head-txt">
            <h3 class="ct-card-title" id="ct-form-title">Votre demande</h3>
            <p class="ct-card-sub">Les champs marqués <span class="ct-req" aria-hidden="true">*</span><span class="ct-sr">d'un astérisque</span> sont obligatoires.</p>
          </div>
          <div class="ct-meter" aria-hidden="true"><span class="ct-meter-bar" id="ct-meter-bar"><i></i></span><span class="ct-meter-txt" id="ct-meter-txt">2 champs requis</span></div>
        </div>
        <p class="ct-prefill" id="ct-prefill" hidden>[[SPARK]]<span>Prérempli avec vos réponses&nbsp;: vérifiez, complétez, envoyez.</span></p>
        <div class="ct-grid">
          <div class="ct-field">
            <label class="ct-label" for="ct-name">Nom <span class="ct-req" aria-hidden="true">*</span>[[TICK]]</label>
            <input class="ct-input" id="ct-name" type="text" name="name" placeholder="Prénom et nom" autocomplete="name" maxlength="80" required aria-describedby="ct-name-err">
            <p class="ct-error" id="ct-name-err"></p>
          </div>
          <div class="ct-field">
            <label class="ct-label" for="ct-email">E-mail <span class="ct-opt">obligatoire pour l'envoi par e-mail</span>[[TICK]]</label>
            <input class="ct-input" id="ct-email" type="email" name="email" placeholder="vous@exemple.com" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" maxlength="120" aria-describedby="ct-email-err">
            <p class="ct-error" id="ct-email-err"></p>
          </div>
          <div class="ct-field">
            <label class="ct-label" for="ct-phone">Téléphone WhatsApp <span class="ct-opt">optionnel</span></label>
            <input class="ct-input" id="ct-phone" type="tel" name="phone" placeholder="+261 34 00 000 00" autocomplete="tel" inputmode="tel" maxlength="24" aria-describedby="ct-phone-err">
            <p class="ct-error" id="ct-phone-err"></p>
          </div>
          <div class="ct-field">
            <label class="ct-label" for="ct-company">Entreprise <span class="ct-opt">optionnel</span></label>
            <input class="ct-input" id="ct-company" type="text" name="company" placeholder="Nom de votre activité" autocomplete="organization" maxlength="80">
            <p class="ct-error" aria-hidden="true"></p>
          </div>
        </div>
        <fieldset class="ct-group">
          <legend class="ct-legend">Votre besoin <span class="ct-opt">plusieurs choix possibles</span></legend>
          <div class="ct-pills">
            [[NEED_PILLS]]
          </div>
        </fieldset>
        <fieldset class="ct-group">
          <legend class="ct-legend">Échéance <span class="ct-opt">optionnel</span></legend>
          <div class="ct-pills">
            [[TIMING_PILLS]]
          </div>
        </fieldset>
        <div class="ct-field ct-field-msg">
          <div class="ct-label-row">
            <label class="ct-label" for="ct-msg">Votre projet en quelques mots <span class="ct-req" aria-hidden="true">*</span>[[TICK]]</label>
            <span class="ct-count" id="ct-count" aria-hidden="true">0 / 1500</span>
          </div>
          <textarea class="ct-input ct-textarea" id="ct-msg" name="project" rows="4" maxlength="1500" placeholder="Votre activité, ce que vous voulez obtenir, un site que vous aimez…" required aria-describedby="ct-msg-err"></textarea>
          <p class="ct-error" id="ct-msg-err"></p>
        </div>
        <div class="ct-actions" id="ct-actions">
          <button type="submit" class="ct-btn ct-btn-wa" data-channel="whatsapp">[[WA_ICON]]<span>Envoyer sur WhatsApp</span></button>
          <button type="submit" class="ct-btn ct-btn-mail" data-channel="email">[[MAIL_ICON]]<span>Envoyer par e-mail</span></button>
        </div>
        <p class="ct-note">Votre demande s'ouvre déjà rédigée dans WhatsApp ou votre messagerie&nbsp;: il ne reste qu'à l'envoyer. <button type="button" class="ct-textlink" data-ct-privacy aria-haspopup="dialog">Confidentialité</button></p>
      </div>
      <div class="ct-done" id="ct-done" role="group" tabindex="-1" aria-labelledby="ct-done-title" aria-describedby="ct-done-lead ct-done-step" hidden>
        <span class="ct-done-badge" aria-hidden="true"><svg viewBox="0 0 52 52"><path class="ct-done-tick" d="M15 27.5l7.5 7.5L38 18.5"/></svg></span>
        <h3 class="ct-done-title" id="ct-done-title">Plus qu'une étape<span id="ct-done-name"></span>.</h3>
        <p class="ct-done-lead" id="ct-done-lead">Dès réception de votre message, nous vous répondons sous 2&nbsp;h en semaine.</p>
        <p class="ct-done-step" id="ct-done-step"></p>
        <p class="ct-done-recap" id="ct-done-recap" hidden></p>
        <div class="ct-done-help">
          <span class="ct-done-q" id="ct-done-q">WhatsApp ne s'est pas ouvert&nbsp;?</span>
          <a class="ct-textlink" id="ct-done-open" href="[[WA_HREF]]" target="_blank" rel="noopener" data-from="contact-confirmation">Ouvrir WhatsApp</a>
          <button type="button" class="ct-textlink" id="ct-done-copy" data-ct-copy>Copier mon message</button>
          <span class="ct-done-mailto" id="ct-done-mailto" hidden>puis envoyez-le à <strong>[[EMAIL]]</strong></span>
        </div>
        <div class="ct-done-actions">
          <button type="button" class="ct-btn ct-btn-ghost" id="ct-done-alt" data-ct-alt data-alt="email">[[WA_ICON_ALT]][[MAIL_ICON]]<span id="ct-done-alt-txt">Envoyer par e-mail</span></button>
          <button type="button" class="ct-btn ct-btn-plain" data-ct-edit>[[EDIT_ICON]]<span>Modifier ma demande</span></button>
        </div>
      </div>
      <p class="ct-sr" id="ct-status" role="status" aria-live="polite"></p>
    </form>
  </div>
  <footer class="ct-footer">
    <div class="ct-foot-main">
      <div class="ct-foot-brand">
        <p class="ct-foot-logo"><span class="ct-foot-mark" aria-hidden="true"></span>YAN AGENCY</p>
        <p class="ct-foot-tag">Sites web, marketing digital, logiciels de gestion et automatisations IA, conçus pour faire avancer votre activité.</p>
      </div>
      <nav class="ct-foot-col" aria-label="Plan du site">
        <p class="ct-foot-title">Explorer</p>
        <ul class="ct-foot-list">
          <li><a class="ct-foot-link" href="#offres" data-go>Offres</a></li>
          <li><a class="ct-foot-link" href="#realisations" data-go>Réalisations</a></li>
          <li><a class="ct-foot-link" href="#methode" data-go>Méthode</a></li>
          <li><a class="ct-foot-link" href="#apropos" data-go>À propos</a></li>
          <li><a class="ct-foot-link" href="#faq" data-go>FAQ</a></li>
        </ul>
      </nav>
      <div class="ct-foot-col">
        <p class="ct-foot-title">Nous écrire</p>
        <ul class="ct-foot-list">
          <li><a class="ct-foot-link ct-foot-contact ct-foot-wa" href="[[WA_HREF]]" target="_blank" rel="noopener" data-from="footer">[[WA_ICON]]<span>WhatsApp<small>+261 32 19 266 59</small></span></a></li>
          <li><a class="ct-foot-link ct-foot-contact" href="mailto:[[EMAIL]]" data-ct-track="footer-email">[[MAIL_ICON]]<span>E-mail<small>[[EMAIL]]</small></span></a></li>
        </ul>
      </div>
    </div>
    <div class="ct-foot-bottom">
      <p class="ct-foot-copy">&copy; <span id="ct-year">{{YEAR}}</span> {{BRAND}}</p>
      <button type="button" class="ct-foot-btn" data-ct-privacy aria-haspopup="dialog">Confidentialité</button>
      <a href="#slide-1" class="footer-top ct-top">Haut de page <span class="ct-top-arrow" aria-hidden="true">&uarr;</span></a>
    </div>
  </footer>
</section>'''

NEW_SECTION = (NEW_SECTION
               .replace('[[NEED_PILLS]]', NEED_PILLS)
               .replace('[[TIMING_PILLS]]', TIMING_PILLS)
               .replace('[[WA_ICON_ALT]]', WA_ICON.replace('<svg ', '<svg class="ct-i-wa" ', 1))
               .replace('[[WA_ICON]]', WA_ICON)
               .replace('[[WA_HREF]]', WA_HREF)
               .replace('[[MAIL_ICON]]', MAIL_ICON)
               .replace('[[EDIT_ICON]]', EDIT_ICON)
               .replace('[[SPARK]]', SPARK)
               .replace('[[TICK]]', TICK)
               .replace('[[EMAIL]]', EMAIL))

HTML_REPS = [
    (OLD_SECTION, NEW_SECTION),
]

# Le formulaire n'ouvre plus seulement la messagerie : script.js valide, laisse choisir
# WhatsApp ou e-mail et confirme dans la carte. buildMailto reste pour window.__glassSite.mailto().
SETUP_FORM_OLD = (
    "function setupContactForm() {\n"
    "    const form = document.querySelector('#contact-form');\n"
    "    if (!form) return;\n"
    "    form.addEventListener('submit', (e) => {\n"
    "        e.preventDefault();\n"
    "        window.location.href = buildMailto(form);\n"
    "    });\n"
    "}"
)
SETUP_FORM_NEW = (
    "function setupContactForm() {\n"
    "    // Handled by the contact section (maquette-3d/sections/contact/script.js): inline validation,\n"
    "    // WhatsApp or e-mail, confirmation inside the card. Nothing to wire here.\n"
    "}"
)

# Réticule : il s'agrandit aussi au survol des pastilles du formulaire (labels, pas des liens).
CURSOR_OLD = "    document.body.classList.toggle('cursor-hover', Boolean(target && target.closest('a, button')));"
CURSOR_NEW = "    document.body.classList.toggle('cursor-hover', Boolean(target && target.closest('a, button, .ct-pill')));"

APP_REPS = [
    (SETUP_FORM_OLD, SETUP_FORM_NEW),
    (CURSOR_OLD, CURSOR_NEW),
]
