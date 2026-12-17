(function () {
  'use strict';
  var flavors = ['strawberry', 'watermelon', 'blue-raspberry', 'pina-colada', 'sour-apple'];
  var query = new URLSearchParams(location.search).get('hydration');
  document.querySelectorAll('#hydration-home, #hydration-info').forEach(function (section) {
    var image = section.querySelector('[data-hydration-image]');
    var name = section.querySelector('[data-hydration-name]');
    var buttons = section.querySelectorAll('[data-hydration-flavor]');
    function select(button) {
      if (!button || flavors.indexOf(button.dataset.hydrationFlavor) < 0) return;
      var flavor = button.dataset.hydrationFlavor, label = button.textContent.trim();
      image.src = 'img/hydration/' + flavor + '.png?v=7';
      image.alt = 'Lovely Health + Hydration Gummies concept, ' + label + ', 50 gummies';
      name.textContent = label;
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b === button)); });
      if (section.id === 'hydration-home') section.querySelectorAll('a[data-hydration-link]').forEach(function (a) { a.href = 'products.html?hydration=' + flavor + '#hydration-info'; });
    }
    buttons.forEach(function (button) { button.addEventListener('click', function () { select(button); }); });
    if (section.id === 'hydration-info' && flavors.indexOf(query) >= 0) select(section.querySelector('[data-hydration-flavor="' + query + '"]'));
  });
  document.addEventListener('click', function (event) {
    var button = event.target.closest('[data-hydration-card] .st-sw button[data-k]');
    if (!button || flavors.indexOf(button.dataset.k) < 0) return;
    button.closest('[data-hydration-card]').querySelectorAll('a[href*="hydration-info"]').forEach(function (a) {
      a.href = 'products.html?hydration=' + button.dataset.k + '#hydration-info';
    });
  }, true);
}());
