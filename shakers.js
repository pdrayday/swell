// Both catalog cards and the full product view share one set of color variants.
// Each row contains the image slug, display name, bottle color and studio backdrop.
(() => {
  const colors = [
    ['dusty-rose', 'Dusty Rose', '#c27093', '#f5dce9'],
    ['candy-pink', 'Candy Pink', '#fca5d3', '#f6dfed'],
    ['powder-blush', 'Powder Blush', '#e2bacd', '#fce4ef'],
    ['cherry-red', 'Cherry Red', '#cc382e', '#f8deea'],
    ['tangerine', 'Tangerine', '#f86b13', '#f7deeb'],
    ['golden-yellow', 'Golden Yellow', '#dba12e', '#f8ddeb'],
    ['sage', 'Sage', '#96b193', '#f7dbe9'],
    ['emerald', 'Emerald', '#018864', '#fbdbe8'],
    ['turquoise', 'Turquoise', '#2fd5d6', '#f9dfec'],
    ['royal-blue', 'Royal Blue', '#3376e9', '#f6dce9'],
    ['midnight-navy', 'Midnight Navy', '#142a5a', '#f7deeb'],
    ['lilac', 'Lilac', '#b9a3dd', '#f9e0eb'],
    ['deep-plum', 'Deep Plum', '#5f234f', '#f8dfeb'],
    ['light-tan', 'Light Tan', '#dcbc9b', '#f7deeb'],
    ['espresso', 'Espresso', '#5a2e24', '#f9e0ed'],
    ['pearl-gray', 'Pearl Gray', '#d5d8e2', '#f8dfec'],
    ['charcoal', 'Charcoal', '#54565e', '#f9e0ed'],
    ['black', 'Black', '#101114', '#f8dfec']
  ];
  const views = Array.from(document.querySelectorAll('#shaker-bottle, #shaker-info'));
  const card = document.getElementById('shaker-bottle');
  const detail = document.getElementById('shaker-info');
  if (!card) return;

  const params = new URLSearchParams(location.search);
  const sort = document.getElementById('st-sort');
  let selected = colors.find(color => color[0] === params.get('shaker')) || colors[0];
  let count = params.get('pack') === '3' ? '3' : '1';

  function render() {
    const [key, name, , backdrop] = selected;
    const trio = count === '3';
    const price = trio ? '34.99' : '14.99';
    const src = 'img/shakers/' + key + '.webp';
    views.forEach(root => {
      const photo = root.querySelector('.shaker-photo');
      photo.classList.toggle('shaker-trio', trio);
      photo.style.setProperty('--shaker-image', 'url("' + src + '")');
      photo.style.backgroundColor = backdrop;
      const image = root.querySelector('img');
      image.alt = (trio ? 'Three Lovely Shaker Bottles in ' : 'Lovely Shaker Bottle in ') + name;
      if (image.getAttribute('src') !== src) image.src = src;
      const add = root.querySelector('[data-item-add]');
      add.dataset.price = price;
      if (root === detail) add.textContent = 'Add to cart · $' + price;
      root.querySelectorAll('[data-shaker-count]').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.shakerCount === count));
      });
      root.querySelector('[data-var]').textContent = name;
      root.querySelectorAll('[data-shaker-color]').forEach(button => {
        const active = button.dataset.shakerColor === key;
        button.setAttribute('aria-pressed', String(active));
        button.tabIndex = active ? 0 : -1;
      });
    });
    card.dataset.price = price;
    card.querySelector('.st-price b').textContent = '$' + price;
    card.querySelectorAll('a').forEach(a => {
      a.href = 'products.html?shaker=' + key + (trio ? '&pack=3' : '') + '#shaker-info';
    });
  }

  function change() {
    render();
    if (location.hash === '#shaker-info' || location.hash === '#shaker-bottle') {
      const url = new URL(location.href);
      url.searchParams.set('shaker', selected[0]);
      if (count === '3') url.searchParams.set('pack', count);
      else url.searchParams.delete('pack');
      history.replaceState(history.state, '', url);
    }
  }

  for (const root of views) {
    root.querySelectorAll('[data-shaker-count]').forEach(button => {
      button.addEventListener('click', () => {
        if (count === button.dataset.shakerCount) return;
        count = button.dataset.shakerCount;
        change();
        if (sort && ['low', 'high'].includes(sort.value)) {
          const top = button.getBoundingClientRect().top;
          sort.dispatchEvent(new Event('change'));
          button.focus({ preventScroll: true });
          window.scrollBy({ top: button.getBoundingClientRect().top - top, behavior: 'instant' });
        }
      });
    });
    const group = root.querySelector('.shaker-colors');
    colors.forEach((color, i) => {
      const [key, name, swatch] = color;
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.shakerColor = key;
      button.dataset.v = name; // The shared cart reads the selected button's data-v.
      button.title = name;
      button.setAttribute('aria-label', name);
      button.style.setProperty('--swatch', swatch);
      if (root === detail) button.textContent = name;
      button.addEventListener('click', () => {
        selected = color;
        change();
      });
      button.addEventListener('keydown', event => {
        const next = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1,
          Home: 0, End: colors.length - 1 }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        const target = group.children[(next + colors.length) % colors.length];
        target.focus();
        target.click();
      });
      group.append(button);
    });
  }

  render();
})();
