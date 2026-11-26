/* Contact (#contact) : validation en ligne, envoi sur WhatsApp ou par e-mail avec un message structuré,
   confirmation dans la carte, préremplissage depuis le configurateur (événement yan:brief),
   modale Confidentialité (overlay.html). Le submit d'origine du moteur est neutralisé dans patch.py. */
(function () {
    'use strict';
    var form = document.getElementById('contact-form');
    if (!form) return;

    var Y = window.YAN || {};
    var EMAIL = form.getAttribute('data-email') || 'ia.management.clover@gmail.com';
    var PHONE = '261321926659';
    var MAX = 1500;
    var motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    function reduced() { return !!(motionQuery && motionQuery.matches); }
    function byId(id) { return document.getElementById(id); }
    function each(list, fn) { Array.prototype.forEach.call(list, fn); }
    function track(name, data) { if (typeof Y.track === 'function') Y.track(name, data || {}); }
    function waLink(text) {
        return typeof Y.waLink === 'function' ? Y.waLink(text) : 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text);
    }
    function clean(value) { return String(value || '').replace(/\s+/g, ' ').trim(); }
    function focusEl(el) {
        if (!el) return;
        try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
    }
    function scrollIntoViewIfNeeded(el) {
        if (!el) return;
        var rect = el.getBoundingClientRect();
        if (rect.top >= 70 && rect.top < window.innerHeight * 0.6) return;
        if (typeof Y.scrollTo === 'function') Y.scrollTo(el);
        else el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
    }

    var bodyEl = byId('ct-body');
    var doneEl = byId('ct-done');
    var statusEl = byId('ct-status');
    var actions = byId('ct-actions');
    var meter = form.querySelector('.ct-meter');
    var meterBar = byId('ct-meter-bar');
    var meterTxt = byId('ct-meter-txt');
    var countEl = byId('ct-count');
    var prefillEl = byId('ct-prefill');
    if (!bodyEl || !doneEl) return;

    // ── Champs et règles ────────────────────────────────────────────────
    var FIELDS = [
        { key: 'name', id: 'ct-name', label: 'Nom', required: true, check: function (v) {
            if (!v) return 'Indiquez votre nom, pour savoir à qui nous répondons.';
            if (v.length < 2) return 'Votre nom semble incomplet.';
            return '';
        } },
        // E-mail obligatoire seulement pour l'envoi par e-mail : sur WhatsApp, nous répondons au numéro
        // d'où part le message. Rempli, il doit être valide quel que soit le canal.
        { key: 'email', id: 'ct-email', label: 'E-mail', required: false, check: function (v, channel) {
            if (!v) return channel === 'email' ? 'Indiquez votre e-mail\u00a0: nous vous répondons à cette adresse.' : '';
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Cet e-mail semble incomplet. Exemple\u00a0: vous@exemple.com';
            return '';
        } },
        { key: 'phone', id: 'ct-phone', label: 'Téléphone WhatsApp', required: false, check: function (v) {
            if (!v) return '';
            var digits = v.replace(/\D/g, '');
            if (!/^\+?[\d\s().\-]+$/.test(v) || digits.length < 8 || digits.length > 15) {
                return "Ce numéro semble incomplet. Indiquez-le avec l'indicatif, par exemple +261 34 00 000 00.";
            }
            return '';
        } },
        { key: 'company', id: 'ct-company', label: 'Entreprise', required: false, check: function () { return ''; } },
        { key: 'project', id: 'ct-msg', label: 'Votre projet', required: true, check: function (v) {
            if (!v) return 'Décrivez votre projet en quelques mots.';
            if (v.replace(/\s/g, '').length < 10) return 'Ajoutez quelques mots\u00a0: votre activité et ce que vous souhaitez obtenir.';
            return '';
        } }
    ];
    FIELDS.forEach(function (f) {
        f.input = byId(f.id);
        f.wrap = f.input && f.input.closest('.ct-field');
        f.error = f.input && byId(f.id + '-err');
        f.touched = false;
    });
    FIELDS = FIELDS.filter(function (f) { return f.input; });
    function fieldOf(input) { return FIELDS.filter(function (f) { return f.input === input; })[0]; }
    function valueOf(f) { return f.key === 'project' ? String(f.input.value || '').trim() : clean(f.input.value); }

    var tried = '';           // canal du dernier envoi tenté (règle de l'e-mail)

    function setState(f, show) {
        var msg = f.check(valueOf(f), tried);
        var filled = valueOf(f) !== '';
        if (f.wrap) f.wrap.classList.toggle('is-valid', !msg && filled);
        if (show) {
            if (f.error) f.error.textContent = msg;
            if (f.wrap) f.wrap.classList.toggle('is-invalid', !!msg);
            if (msg) f.input.setAttribute('aria-invalid', 'true'); else f.input.removeAttribute('aria-invalid');
        }
        return msg;
    }

    function updateMeter() {
        // Nom et projet suffisent pour WhatsApp ; l'e-mail compte dès qu'il est saisi ou demandé.
        var required = FIELDS.filter(function (f) {
            return f.required || (f.key === 'email' && (valueOf(f) !== '' || tried === 'email'));
        });
        var ok = required.filter(function (f) { return !f.check(valueOf(f), tried); }).length;
        var left = required.length - ok;
        if (meterBar) meterBar.style.setProperty('--ct-p', String(required.length ? ok / required.length : 0));
        if (meterTxt) {
            meterTxt.textContent = !ok ? required.length + ' champs requis'
                : left ? 'Encore ' + left + (left > 1 ? ' champs' : ' champ') : 'Prêt à envoyer';
        }
        if (meter) meter.classList.toggle('is-ready', !left);
    }

    function updateCount() {
        var area = byId('ct-msg');
        if (!countEl || !area) return;
        var n = area.value.length;
        countEl.textContent = n + ' / ' + MAX;
        countEl.classList.toggle('is-near', n > MAX * 0.9);
    }

    FIELDS.forEach(function (f) {
        f.input.addEventListener('input', function () {
            // Erreur affichée : on la retire dès que la saisie devient correcte.
            setState(f, f.touched || (f.wrap && f.wrap.classList.contains('is-invalid')));
            updateMeter();
            if (f.key === 'project') updateCount();
        });
        f.input.addEventListener('blur', function () {
            if (valueOf(f) !== '' || f.touched) { f.touched = true; setState(f, true); }
        });
    });

    function announce(text) {
        if (!statusEl) return;
        statusEl.textContent = '';
        setTimeout(function () { statusEl.textContent = text; }, 60);
    }

    // ── Données du formulaire et messages ───────────────────────────────
    function checkedLabels(name) {
        var out = [];
        each(form.querySelectorAll('input[name="' + name + '"]:checked'), function (input) {
            out.push(input.getAttribute('data-label') || input.value);
        });
        return out;
    }
    function collect() {
        var data = {};
        FIELDS.forEach(function (f) { data[f.key] = valueOf(f); });
        data.project = data.project.slice(0, MAX);
        data.needs = checkedLabels('besoin');
        data.timing = checkedLabels('echeance')[0] || '';
        data.first = data.name.split(' ')[0] || '';
        return data;
    }
    function lines(data, bold) {
        var b = function (t) { return bold ? '*' + t + '*' : t; };
        var out = [];
        out.push(b('Nom') + '\u00a0: ' + data.name);
        if (data.company) out.push(b('Entreprise') + '\u00a0: ' + data.company);
        if (data.email) out.push(b('E-mail') + '\u00a0: ' + data.email);
        if (data.phone) out.push(b('WhatsApp') + '\u00a0: ' + data.phone);
        if (data.needs.length) out.push(b('Besoin') + '\u00a0: ' + data.needs.join(', '));
        if (data.timing) out.push(b('Échéance') + '\u00a0: ' + data.timing);
        return out;
    }
    function waText(data) {
        return ['Bonjour YAN AGENCY, voici ma demande de projet.', '']
            .concat(lines(data, true))
            .concat(['', '*Mon projet*', data.project])
            .join('\n');
    }
    function mailSubject(data) {
        return 'Demande de projet\u00a0: ' + data.name + (data.company ? ' (' + data.company + ')' : '');
    }
    function mailBody(data) {
        return ['Bonjour YAN AGENCY,', '', 'Voici ma demande de projet.', '']
            .concat(lines(data, false))
            .concat(['', 'Mon projet\u00a0:', data.project, '', 'Bien à vous,', data.name])
            .join('\n');
    }
    function mailto(data) {
        return 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(mailSubject(data)) + '&body=' + encodeURIComponent(mailBody(data));
    }

    // ── Envoi ────────────────────────────────────────────────────────────
    var last = null;          // dernier envoi : { channel, url, copy }
    var pressed = '';         // canal du bouton cliqué (repli si event.submitter manque)

    function open(channel, url) {
        if (channel === 'whatsapp') {
            var win = null;
            try { win = window.open(url, '_blank', 'noopener'); } catch (e) { win = null; }
            // Avec noopener, window.open renvoie null même quand l'onglet s'ouvre : le lien de secours
            // de la confirmation couvre le cas d'un blocage.
            return win;
        }
        window.location.href = url;
        return null;
    }

    function send(channel) {
        var data = collect();
        var url = channel === 'whatsapp' ? waLink(waText(data)) : mailto(data);
        last = {
            channel: channel, url: url,
            copy: channel === 'whatsapp' ? waText(data).replace(/\*/g, '') : 'À\u00a0: ' + EMAIL + '\nObjet\u00a0: ' + mailSubject(data) + '\n\n' + mailBody(data)
        };
        open(channel, url);
        track('form_submit', { channel: channel });
        showDone(channel, data);
    }

    form.addEventListener('click', function (e) {
        var btn = e.target.closest && e.target.closest('button[type="submit"][data-channel]');
        if (btn) pressed = btn.getAttribute('data-channel');
    });

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!doneEl.hidden) return;
        var channel = (e.submitter && e.submitter.getAttribute('data-channel')) || pressed || 'whatsapp';
        pressed = '';
        channel = channel === 'email' ? 'email' : 'whatsapp';
        tried = channel;
        var invalid = [];
        FIELDS.forEach(function (f) {
            f.touched = true;
            if (setState(f, true)) invalid.push(f);
        });
        updateMeter();
        if (invalid.length) {
            focusEl(invalid[0].input);
            scrollIntoViewIfNeeded(invalid[0].wrap || invalid[0].input);
            announce(invalid.length === 1
                ? 'Un champ est à corriger\u00a0: ' + invalid[0].label + '.'
                : invalid.length + ' champs sont à corriger, à commencer par\u00a0: ' + invalid[0].label + '.');
            if (actions && !reduced()) {
                actions.classList.remove('is-shake');
                void actions.offsetWidth;
                actions.classList.add('is-shake');
            }
            return;
        }
        send(channel);
    });
    if (actions) actions.addEventListener('animationend', function () { actions.classList.remove('is-shake'); });

    // ── Confirmation ─────────────────────────────────────────────────────
    var doneName = byId('ct-done-name');
    var doneStep = byId('ct-done-step');
    var doneRecap = byId('ct-done-recap');
    var doneQ = byId('ct-done-q');
    var doneOpen = byId('ct-done-open');
    var doneCopy = byId('ct-done-copy');
    var doneMailto = byId('ct-done-mailto');
    var doneAlt = byId('ct-done-alt');
    var doneAltTxt = byId('ct-done-alt-txt');
    var COPY_LABEL = doneCopy ? doneCopy.textContent : 'Copier mon message';

    function showDone(channel, data) {
        var wa = channel === 'whatsapp';
        if (doneName) doneName.textContent = data.first ? ', ' + data.first : '';
        if (doneStep) {
            doneStep.textContent = wa
                ? 'Dernière étape\u00a0: appuyez sur Envoyer dans WhatsApp, votre message est déjà rédigé.'
                : 'Dernière étape\u00a0: envoyez le message préparé dans votre messagerie.';
        }
        if (doneRecap) {
            var recap = [];
            if (data.needs.length) recap.push('Besoin\u00a0: ' + data.needs.join(', '));
            if (data.timing) recap.push('Échéance\u00a0: ' + data.timing);
            doneRecap.textContent = recap.join(' · ');
            doneRecap.hidden = !recap.length;
        }
        if (doneQ) doneQ.textContent = wa ? "WhatsApp ne s'est pas ouvert\u00a0?" : "Votre messagerie ne s'est pas ouverte\u00a0?";
        if (doneOpen) {
            doneOpen.href = last.url;
            doneOpen.textContent = wa ? 'Ouvrir WhatsApp' : 'Ouvrir la messagerie';
            if (wa) { doneOpen.target = '_blank'; doneOpen.rel = 'noopener'; }
            else { doneOpen.removeAttribute('target'); doneOpen.removeAttribute('rel'); }
        }
        if (doneMailto) doneMailto.hidden = wa;
        if (doneCopy) doneCopy.textContent = COPY_LABEL;
        if (doneAlt) doneAlt.setAttribute('data-alt', wa ? 'email' : 'whatsapp');
        if (doneAltTxt) doneAltTxt.textContent = wa ? 'Envoyer plutôt par e-mail' : 'Envoyer plutôt sur WhatsApp';

        bodyEl.hidden = true;
        doneEl.hidden = false;
        form.classList.add('is-done');
        scrollIntoViewIfNeeded(form);
        focusEl(doneEl);
        announce('Plus qu\'une étape' + (data.first ? ', ' + data.first : '') + '. ' + (doneStep ? doneStep.textContent : ''));
    }

    function showForm(focusTarget) {
        doneEl.hidden = true;
        bodyEl.hidden = false;
        form.classList.remove('is-done');
        if (focusTarget) focusEl(focusTarget);
    }

    function copyText(text, done) {
        function fallback() {
            var area = document.createElement('textarea');
            area.value = text;
            area.setAttribute('readonly', '');
            area.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;';
            document.body.appendChild(area);
            area.select();
            var ok = false;
            try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
            document.body.removeChild(area);
            done(ok);
        }
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(text).then(function () { done(true); }, fallback);
        } else {
            fallback();
        }
    }

    doneEl.addEventListener('click', function (e) {
        var t = e.target.closest ? e.target : null;
        if (!t) return;
        if (t.closest('[data-ct-edit]')) {
            track('cta_click', { id: 'contact-edit' });
            showForm(byId('ct-msg'));
            return;
        }
        if (t.closest('[data-ct-alt]')) {
            var channel = doneAlt && doneAlt.getAttribute('data-alt') === 'whatsapp' ? 'whatsapp' : 'email';
            send(channel);
            return;
        }
        if (t.closest('[data-ct-copy]') && last) {
            copyText(last.copy, function (ok) {
                if (doneCopy) doneCopy.textContent = ok ? 'Message copié' : COPY_LABEL;
                announce(ok ? 'Votre message est copié.' : 'La copie a échoué\u00a0: sélectionnez le texte du formulaire.');
                track('cta_click', { id: 'contact-copy' });
                if (ok) setTimeout(function () { if (doneCopy) doneCopy.textContent = COPY_LABEL; }, 2600);
            });
        }
    });

    // ── Préremplissage depuis le configurateur (yan:brief) ───────────────
    var SLUG_NEED = {
        'site-web-madagascar': 'site', 'site-hotel': 'site', 'boutique-en-ligne': 'boutique',
        'lemon': 'logiciel', 'orbit': 'logiciel', 'jarvis': 'ia', 'automatisation': 'ia', 'mahay-ia': 'formation',
        'reseaux-sociaux': 'marketing', 'publicite': 'marketing', 'emailing': 'marketing'
    };
    var PRIORITY_NEED = { visible: 'site', vendre: 'boutique', connaitre: 'marketing', gerer: 'logiciel', temps: 'ia', former: 'formation' };
    var TIMING_CODES = ['asap', 'mois', 'veille'];
    function guessNeed(text) {
        var t = String(text || '').toLowerCase();
        if (/réserv|reserv|vend|boutique|commande/.test(t)) return 'boutique';
        if (/gér|ger\b|gestion|caisse|stock|factur/.test(t)) return 'logiciel';
        if (/réseau|reseau|publicit|marketing|newsletter|connaître|connaitre/.test(t)) return 'marketing';
        if (/form/.test(t)) return 'formation';
        if (/\bia\b|automat|temps/.test(t)) return 'ia';
        if (/site|trouv|visib|confiance/.test(t)) return 'site';
        return '';
    }
    function guessTiming(text) {
        var t = String(text || '').toLowerCase();
        if (/possible|vite|urgent/.test(t)) return 'asap';
        if (/mois/.test(t)) return 'mois';
        if (/renseign/.test(t)) return 'veille';
        return '';
    }
    var lastAuto = '';        // dernier résumé écrit dans le message par le configurateur
    var autoNeeds = [];       // cases « besoin » cochées par le dernier brief
    var autoTiming = null;    // pastille « échéance » choisie par le dernier brief
    var card = form;
    var pulseTimer = 0;
    function pulse() {
        card.classList.remove('is-pulse');
        void card.offsetWidth;
        card.classList.add('is-pulse');
        clearTimeout(pulseTimer);
        pulseTimer = setTimeout(function () { card.classList.remove('is-pulse'); }, reduced() ? 2600 : 4400);
    }

    window.addEventListener('yan:brief', function (e) {
        var d = (e && e.detail) || {};
        var codes = d.codes || {};
        var needs = {};
        (d.slugs || []).forEach(function (slug) { if (SLUG_NEED[slug]) needs[SLUG_NEED[slug]] = true; });
        if (PRIORITY_NEED[codes.priorite]) needs[PRIORITY_NEED[codes.priorite]] = true;
        if (Array.isArray(d.besoins)) d.besoins.forEach(function (v) { needs[v] = true; });
        if (!Object.keys(needs).length) {
            var guess = guessNeed(d.priorite) || guessNeed(d.solution);
            if (guess) needs[guess] = true;
        }
        // Questionnaire refait : on retire ce que le brief précédent avait coché (pas les choix du visiteur).
        autoNeeds.forEach(function (box) { box.checked = false; });
        autoNeeds = [];
        Object.keys(needs).forEach(function (value) {
            var box = form.querySelector('input[name="besoin"][value="' + value + '"]');
            if (box && !box.checked) { box.checked = true; autoNeeds.push(box); }
        });
        var timing = TIMING_CODES.indexOf(codes.echeance) !== -1 ? codes.echeance : guessTiming(d.echeance);
        var radio = timing && form.querySelector('input[name="echeance"][value="' + timing + '"]');
        if (radio) radio.checked = true;
        else if (autoTiming && autoTiming.checked) autoTiming.checked = false;
        autoTiming = radio || null;

        var area = byId('ct-msg');
        if (area) {
            // L'échéance est déjà portée par sa pastille : le message ne la répète pas.
            var resume = [
                d.activite ? 'Activité\u00a0: ' + d.activite : '',
                d.priorite ? 'Priorité\u00a0: ' + d.priorite : '',
                d.solution ? 'Solution recommandée\u00a0: ' + d.solution : ''
            ].filter(Boolean).join('\n') || String(d.resume || '');
            // Le résumé précédent est remplacé ; le texte écrit après « Précisions : » est conservé.
            // Un message rédigé ou retouché par le visiteur n'est jamais écrasé.
            var cur = area.value;
            var own = !!lastAuto && cur.indexOf(lastAuto) === 0;
            if (!cur.trim() || own) {
                var tail = own ? cur.slice(lastAuto.length) : '';
                var head = resume ? (resume + '\n\nPrécisions\u00a0: ').slice(0, MAX) : '';
                area.value = (head + tail).slice(0, MAX);
                lastAuto = head;
            }
        }
        if (!doneEl.hidden) showForm(null);
        if (prefillEl) prefillEl.hidden = false;
        FIELDS.forEach(function (f) { setState(f, f.touched); });
        updateMeter();
        updateCount();
        pulse();
    });

    // ── Suivi des liens directs (e-mail, liens du pied de page) ──────────
    document.addEventListener('click', function (e) {
        var t = e.target.closest ? e.target : null;
        if (!t) return;
        var tracked = t.closest('#contact [data-ct-track]');
        if (tracked) track('cta_click', { id: tracked.getAttribute('data-ct-track') });
        var navLink = t.closest('.ct-footer a[data-go]');
        if (navLink) track('nav_click', { target: (navLink.getAttribute('href') || '').replace('#', ''), from: 'footer' });
    });

    // ── Modale Confidentialité ───────────────────────────────────────────
    var modal = byId('ctPrivacy');
    var modalCard = modal && modal.querySelector('.ct-modal-card');
    var lastFocus = null;
    function focusables() {
        return Array.prototype.filter.call(modalCard.querySelectorAll('a[href], button:not([disabled])'), function (el) {
            return el.getClientRects().length > 0;
        });
    }
    function openPrivacy() {
        if (!modal || !modal.hidden) return;
        lastFocus = document.activeElement;
        modal.hidden = false;
        modalCard.scrollTop = 0;
        focusEl(modalCard);
        track('cta_click', { id: 'contact-privacy' });
    }
    function closePrivacy() {
        if (!modal || modal.hidden) return;
        modal.hidden = true;
        if (lastFocus && document.contains(lastFocus)) focusEl(lastFocus);
        lastFocus = null;
    }
    if (modal && modalCard) {
        document.addEventListener('click', function (e) {
            var t = e.target.closest ? e.target : null;
            if (!t) return;
            if (t.closest('[data-ct-privacy]')) { e.preventDefault(); openPrivacy(); return; }
            if (t.closest('[data-ct-close]') && modal.contains(t)) closePrivacy();
        });
        document.addEventListener('keydown', function (e) {
            if (modal.hidden) return;
            if (e.key === 'Escape' || e.key === 'Esc') { e.preventDefault(); closePrivacy(); return; }
            if (e.key !== 'Tab') return;
            var items = focusables();
            if (!items.length) return;
            var first = items[0], lastItem = items[items.length - 1];
            if (e.shiftKey && (document.activeElement === first || document.activeElement === modalCard)) { e.preventDefault(); lastItem.focus(); }
            else if (!e.shiftKey && document.activeElement === lastItem) { e.preventDefault(); first.focus(); }
        });
    }

    // Année du pied de page : celle de la construction ({{YEAR}}), remplacée par l'année en cours.
    var yearEl = byId('ct-year');
    var nowYear = new Date().getFullYear();
    if (yearEl && nowYear > (parseInt(yearEl.textContent, 10) || 0)) yearEl.textContent = String(nowYear);

    // État initial (champs préremplis par le navigateur au rechargement).
    FIELDS.forEach(function (f) { if (valueOf(f)) { f.touched = true; setState(f, true); } });
    updateMeter();
    updateCount();
})();
