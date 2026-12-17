(function () {
  'use strict';

  // Keep the product card, detail, and links on the same flavor.
  var query = new URLSearchParams(location.search);
  var groups = {
    'protein-gummies': { key: 'pg', param: 'protein-gummies', id: 'protein-gummies-info' },
    caffeine: { key: 'caff', param: 'energy', id: 'caffeine-info' },
    hydration: { key: 'hydration', param: 'hydration', id: 'hydration-info' }
  };
  document.querySelectorAll('.st-card[data-gum]').forEach(function (card) {
    var group = groups[card.dataset.cat];
    var options = card.querySelectorAll('.st-sw button[data-k]');
    var panel = group && document.getElementById(group.id);
    if (!panel && card.dataset.cat === 'hydration') panel = document.getElementById('hydration-home');

    function select(option) {
      var slug = option.dataset.k;
      var flavor = option.dataset.v;
      var src = card.dataset.gum.replace('{k}', slug);
      var alt = card.dataset.gname + ', ' + flavor + ', ' + card.querySelector('[data-cnt]').textContent;

      function show(img, name) {
        if (img.getAttribute('src') !== src) img.src = src;
        img.alt = alt;
        name.textContent = flavor;
      }
      options.forEach(function (b) { b.setAttribute('aria-pressed', String(b === option)); });
      show(card.querySelector('.st-img img'), card.querySelector('[data-var]'));
      if (!group) return; // Super Greens manages its own detail links.
      var url = 'products.html?' + group.param + '=' + slug + '#' + group.id;
      card.querySelectorAll('a[href]').forEach(function (a) { a.href = url; });
      if (panel) {
        show(panel.querySelector('[data-' + group.key + '-image]'), panel.querySelector('[data-' + group.key + '-name]'));
        panel.querySelectorAll('[data-' + group.key + '-flavor]').forEach(function (b) {
          b.setAttribute('aria-pressed', String(b.getAttribute('data-' + group.key + '-flavor') === slug));
        });
        panel.querySelectorAll('[data-hydration-link]').forEach(function (a) { a.href = url; });
      }
    }

    // These cards use their own artwork instead of the shake grid's data-img.
    card.querySelector('.st-sw').addEventListener('click', function (event) {
      var option = event.target.closest('button[data-k]');
      if (!option) return;
      event.stopPropagation();
      select(option);
    });
    if (!group) return;
    function choose(slug) {
      options.forEach(function (option) { if (option.dataset.k === slug) select(option); });
    }
    if (panel) {
      var attr = 'data-' + group.key + '-flavor';
      panel.querySelectorAll('button[' + attr + ']').forEach(function (b) {
        b.addEventListener('click', function () { choose(b.getAttribute(attr)); });
      });
    }
    choose(query.get(group.param));
  });
}());
