(function () {
  document.querySelectorAll('.sg-section').forEach(function (section) {
    var image = section.querySelector('[data-sg-image]');
    var name = section.querySelector('[data-sg-name]');
    var group = section.querySelector('.sg-flavors');
    if (!image || !name || !group) return;
    group.addEventListener('click', function (event) {
      var button = event.target.closest('button[data-sg-flavor]');
      if (!button || !group.contains(button)) return;
      var allowed = ['strawberry', 'watermelon', 'blue-raspberry', 'pina-colada', 'sour-apple'];
      var flavor = button.getAttribute('data-sg-flavor');
      if (allowed.indexOf(flavor) === -1) return;
      image.src = 'img/supergreens/' + flavor + '.jpg?v=2';
      image.alt = 'Lovely Super Greens Gummies concept, ' + button.textContent.trim() + ', teal pouch with leaf-shaped gummies';
      name.textContent = button.textContent.trim();
      group.querySelectorAll('button[data-sg-flavor]').forEach(function (item) {
        item.setAttribute('aria-pressed', item === button ? 'true' : 'false');
      });
    });
  });
}());
