// Both catalog cards and the full product view share one set of color variants.
// Each row contains the image slug, display name, bottle color and studio backdrop.
(() => {
  const colors = [
    ['powder-blush', 'Powder Blush', '#e2bacd', '#f8d4e1'],
    ['dusty-rose', 'Dusty Rose', '#c27093', '#f8d4e1'],
    ['candy-pink', 'Candy Pink', '#fca5d3', '#f8d4e1'],
    ['cherry-red', 'Cherry Red', '#cc382e', '#f8d4e1'],
    ['tangerine', 'Tangerine', '#f86b13', '#f8d4e1'],
    ['golden-yellow', 'Golden Yellow', '#dba12e', '#f8d4e1'],
    ['sage', 'Sage', '#96b193', '#f8d4e1'],
    ['emerald', 'Emerald', '#018864', '#f8d4e1'],
    ['turquoise', 'Turquoise', '#2fd5d6', '#f8d4e1'],
    ['royal-blue', 'Royal Blue', '#3376e9', '#f8d4e1'],
    ['midnight-navy', 'Midnight Navy', '#142a5a', '#f8d4e1'],
    ['lilac', 'Lilac', '#b9a3dd', '#f8d4e1'],
    ['deep-plum', 'Deep Plum', '#5f234f', '#f8d4e1'],
    ['light-tan', 'Light Tan', '#dcbc9b', '#f8d4e1'],
    ['espresso', 'Espresso', '#5a2e24', '#f8d4e1'],
    ['pearl-gray', 'Pearl Gray', '#d5d8e2', '#f8d4e1'],
    ['charcoal', 'Charcoal', '#54565e', '#f8d4e1'],
    ['black', 'Black', '#101114', '#f8d4e1']
  ];
  const views = Array.from(document.querySelectorAll('#shaker-bottle, #shaker-info'));
  const card = document.getElementById('shaker-bottle');
  const detail = document.getElementById('shaker-info');
  if (!card) return;

  const params = new URLSearchParams(location.search);
  const sort = document.getElementById('st-sort');
  let selected = colors.find(color => color[0] === params.get('shaker')) || colors[0];
  let count = params.get('pack') === '3' ? '3' : '1';
  let logo = params.get('logo') === 'filled' ? 'filled' : 'outline';

  function setOptions(query) {
    query.set('shaker', selected[0]);
    if (count === '3') query.set('pack', count);
    else query.delete('pack');
    if (logo === 'filled') query.set('logo', logo);
    else query.delete('logo');
  }

  function render() {
    const [key, name, , backdrop] = selected;
    const trio = count === '3';
    const price = trio ? '34.99' : '14.99';
    const filled = logo === 'filled';
    const src = 'img/shakers/' + key + (filled ? '-filled' : '') + '.webp?v=bg2';
    views.forEach(root => {
      const photo = root.querySelector('.shaker-photo');
      photo.classList.toggle('shaker-trio', trio);
      photo.style.setProperty('--shaker-image', 'url("' + src + '")');
      photo.style.backgroundColor = backdrop;
      const image = root.querySelector('img');
      image.alt = (trio ? 'Three Lovely Shaker Bottles in ' : 'Lovely Shaker Bottle in ') + name +
        (filled ? ' with a filled logo' : ' with an outline logo');
      if (image.getAttribute('src') !== src) image.src = src;
      const add = root.querySelector('[data-item-add]');
      add.dataset.price = price;
      if (root === detail) add.textContent = 'Add to cart · $' + price;
      root.querySelectorAll('[data-shaker-count]').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.shakerCount === count));
      });
      root.querySelectorAll('[data-shaker-logo]').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.shakerLogo === logo));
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
    const options = new URLSearchParams();
    setOptions(options);
    card.querySelectorAll('a').forEach(a => { a.href = 'products.html?' + options + '#shaker-info'; });
  }

  function change() {
    render();
    if (location.hash === '#shaker-info' || location.hash === '#shaker-bottle') {
      const url = new URL(location.href);
      setOptions(url.searchParams);
      history.replaceState(history.state, '', url);
    }
  }

  for (const root of views) {
    root.querySelectorAll('[data-shaker-logo]').forEach(button => {
      button.addEventListener('click', () => {
        if (logo === button.dataset.shakerLogo) return;
        logo = button.dataset.shakerLogo;
        change();
      });
    });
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
