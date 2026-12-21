// Both catalog cards and the full product view share one set of color variants.
// Each row contains the image slug, display name, bottle color and studio backdrop.
(() => {
  const colors = [
    ['dusty-rose', 'Dusty Rose', '#c27093', '#f5dce9'],
    ['candy-pink', 'Candy Pink', '#fca5d3', '#f6dfed'],
    ['powder-blush', 'Powder Blush', '#e2bacd', '#fce4ef'],
    ['petal-pink', 'Petal Pink', '#e3b7cc', '#f8e2ed'],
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

  function select([key, name, , backdrop]) {
    const src = 'img/shakers/' + key + '.webp';
    views.forEach(root => {
      const image = root.querySelector('img');
      image.style.backgroundColor = backdrop;
      image.alt = 'Lovely Shaker Bottle in ' + name;
      if (image.getAttribute('src') !== src) image.src = src;
      root.querySelector('[data-var]').textContent = name;
      root.querySelectorAll('[data-shaker-color]').forEach(button => {
        const active = button.dataset.shakerColor === key;
        button.setAttribute('aria-pressed', String(active));
        button.tabIndex = active ? 0 : -1;
      });
    });
    card.querySelectorAll('a').forEach(a => {
      a.href = 'products.html?shaker=' + key + '#shaker-info';
    });
  }

  for (const root of views) {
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
        select(color);
        if (location.hash === '#shaker-info' || location.hash === '#shaker-bottle') {
          const url = new URL(location.href);
          url.searchParams.set('shaker', key);
          history.replaceState(history.state, '', url);
        }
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

  const key = new URLSearchParams(location.search).get('shaker');
  select(colors.find(color => color[0] === key) || colors[0]);
})();
