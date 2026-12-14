(function () {
  'use strict';
  var flavors = ['strawberry', 'watermelon', 'blue-raspberry', 'pina-colada', 'sour-apple'];
  var query = new URLSearchParams(location.search).get('greens');
  document.querySelectorAll('.sg-section').forEach(function (section) {
    var image = section.querySelector('[data-sg-image]');
    var name = section.querySelector('[data-sg-name]');
    var group = section.querySelector('.sg-flavors');
    if (!image || !name || !group) return;
    function select(button) {
      if (!button || flavors.indexOf(button.dataset.sgFlavor) < 0) return;
      var flavor = button.dataset.sgFlavor;
      image.src = 'img/supergreens-v3/' + flavor + '.png';
      image.alt = 'Lovely Super Greens Gummies concept, ' + button.textContent.trim() + ', teal pouch with triangle-shaped gummies';
      name.textContent = button.textContent.trim();
      group.querySelectorAll('button[data-sg-flavor]').forEach(function (item) {
        item.setAttribute('aria-pressed', item === button ? 'true' : 'false');
      });
      if (section.id === 'super-greens') section.querySelectorAll('a[href*="super-greens-info"]').forEach(function (link) {
        link.href = 'products.html?greens=' + flavor + '#super-greens-info';
      });
    }
    group.addEventListener('click', function (event) {
      var button = event.target.closest('button[data-sg-flavor]');
      if (button && group.contains(button)) select(button);
    });
    if (section.id === 'super-greens-info' && flavors.indexOf(query) >= 0) select(group.querySelector('[data-sg-flavor="' + query + '"]'));
  });
  document.addEventListener('click', function (event) {
    var button = event.target.closest('[data-cat="greens"] .st-sw button[data-k]');
    if (!button || flavors.indexOf(button.dataset.k) < 0) return;
    button.closest('[data-cat="greens"]').querySelectorAll('a[href*="super-greens-info"]').forEach(function (link) {
      link.href = 'products.html?greens=' + button.dataset.k + '#super-greens-info';
    });
  }, true);
}());
