(function () {
  'use strict';
  var section = document.getElementById('caffeine-info');
  if (!section) return;
  var image = section.querySelector('[data-caff-image]');
  var name = section.querySelector('[data-caff-name]');
  var count = section.querySelector('[data-caff-count]');
  var flavor = 'strawberry', flavorName = 'Strawberry', size = '50';
  function update() {
    image.src = 'img/caffeine-gummies/' + size + '/' + flavor + '.jpg?v=th1';
    image.alt = 'Lovely Caffeine Gummies, ' + flavorName + ', ' + size + ' gummies';
    name.textContent = flavorName;
    count.textContent = size;
  }
  section.querySelectorAll('[data-caff-flavor]').forEach(function (button) {
    button.addEventListener('click', function () {
      flavor = button.dataset.caffFlavor;
      flavorName = button.textContent.trim();
      section.querySelectorAll('[data-caff-flavor]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === button)); });
      update();
    });
  });
  section.querySelectorAll('[data-caff-size]').forEach(function (button) {
    button.addEventListener('click', function () {
      size = button.dataset.caffSize;
      section.querySelectorAll('[data-caff-size]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === button)); });
      update();
    });
  });
}());
