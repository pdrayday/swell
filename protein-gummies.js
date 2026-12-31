(function () {
  'use strict';
  var section = document.getElementById('protein-gummies-info');
  if (!section) return;
  var image = section.querySelector('[data-pg-image]'), name = section.querySelector('[data-pg-name]'), count = section.querySelector('[data-pg-count]');
  var flavor = 'strawberry', flavorName = 'Strawberry', size = '50';
  function update() {
    image.src = 'img/protein-gummies/' + size + '/' + flavor + '.jpg?v=th1';
    image.alt = 'Lovely Protein Gummies, ' + flavorName + ', ' + size + ' gummies';
    name.textContent = flavorName; count.textContent = size;
  }
  section.querySelectorAll('[data-pg-flavor]').forEach(function (button) { button.addEventListener('click', function () { flavor = button.dataset.pgFlavor; flavorName = button.textContent.trim(); section.querySelectorAll('[data-pg-flavor]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === button)); }); update(); }); });
  section.querySelectorAll('[data-pg-size]').forEach(function (button) { button.addEventListener('click', function () { size = button.dataset.pgSize; section.querySelectorAll('[data-pg-size]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === button)); }); update(); }); });
}());
