// Blog : recherche instantanée et filtre par rubrique (sans rechargement), sommaire actif sur les articles.
(function () {
    'use strict';
    var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };
    var norm = function (s) { return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };

    var grid = document.getElementById('blGrid');
    if (grid) {
        var cards = grid.querySelectorAll('.bl-card');
        var input = document.getElementById('blSearch');
        var count = document.getElementById('blCount');
        var empty = document.getElementById('blEmpty');
        var chips = document.querySelectorAll('.bl-chip[data-cat]');
        var onIndex = !!document.querySelector('.bl-chip[data-cat=""][href="./"]');
        var cat = '';
        each(cards, function (c) { c.setAttribute('data-n', norm(c.getAttribute('data-q') + ' ' + c.textContent)); });

        var apply = function () {
            var words = norm(input ? input.value : '').split(/\s+/).filter(Boolean);
            var shown = 0;
            each(cards, function (c) {
                var ok = (!cat || c.getAttribute('data-cat') === cat) &&
                    words.every(function (w) { return c.getAttribute('data-n').indexOf(w) !== -1; });
                c.hidden = !ok;
                if (ok) { shown += 1; c.classList.add('is-in'); }
            });
            if (count) count.textContent = shown + (shown > 1 ? ' articles' : ' article');
            if (empty) empty.hidden = shown > 0;
        };
        if (input) input.addEventListener('input', apply);
        // Sur l'index, les rubriques filtrent sur place ; leurs liens restent de vraies pages pour Google.
        if (onIndex) {
            each(chips, function (chip) {
                chip.addEventListener('click', function (e) {
                    e.preventDefault();
                    cat = chip.getAttribute('data-cat');
                    each(chips, function (c) { c.classList.toggle('is-active', c === chip); });
                    apply();
                });
            });
        }
        apply();
    }

    // Sommaire : surligne la partie en cours de lecture.
    var links = document.querySelectorAll('.bl-toc a');
    if (links.length && 'IntersectionObserver' in window) {
        var map = {};
        each(links, function (a) { map[a.getAttribute('href').slice(1)] = a; });
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (!en.isIntersecting) return;
                each(links, function (a) { a.classList.remove('is-on'); });
                if (map[en.target.id]) map[en.target.id].classList.add('is-on');
            });
        }, { rootMargin: '-15% 0px -75% 0px' });
        each(document.querySelectorAll('.bl-prose h2[id]'), function (h) { io.observe(h); });
    }
})();
