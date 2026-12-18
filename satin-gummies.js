(function () {
  'use strict';

  // One selection for each product, shared across its card and feature section.
  const products = [
    { cat: 'creatine', key: 'creatine', param: 'creatine-gummies', detail: 'gummies-info', feature: 'gummies' },
    { cat: 'greens', key: 'greens', param: 'greens', detail: 'super-greens-info', feature: 'super-greens' },
    { cat: 'caffeine', key: 'energy', param: 'energy', detail: 'caffeine-info', feature: 'energy-shop' },
    { cat: 'protein-gummies', key: 'protein', param: 'protein-gummies', detail: 'protein-gummies-info' },
    { cat: 'hydration', key: 'hydration', param: 'hydration', detail: 'hydration-info', feature: 'hydration-home' }
  ];
  const packages = {
    container: { label: 'Container', count: 60 },
    pouch: { label: 'Pouch', count: 10 }
  };
  const query = new URLSearchParams(location.search);
  const targeted = products.some(product => query.has(product.param));

  function flavorKey(button) {
    return (button.dataset.v || button.textContent.trim()).toLowerCase().replace(/ /g, '-');
  }

  function packagePicker(name) {
    const picker = document.createElement('div');
    picker.className = 'gummy-pack';
    picker.setAttribute('role', 'group');
    picker.setAttribute('aria-label', name + ' packaging');
    for (const [key, pack] of Object.entries(packages)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.package = key;
      // The cart reads data-v on each pressed option.
      button.dataset.v = pack.label + ' · ' + pack.count + ' gummies';
      button.append(pack.label, document.createElement('small'));
      button.lastChild.textContent = pack.count + ' gummies';
      picker.append(button);
    }
    return picker;
  }

  products.forEach(product => {
    const card = document.querySelector('.st-card[data-cat="' + product.cat + '"]');
    const detail = document.getElementById(product.detail);
    const feature = product.feature && document.getElementById(product.feature);
    const roots = [card, detail, feature].filter(Boolean);
    if (!roots.length) return;

    const name = card ? card.dataset.gname : 'Lovely Energy Shot Gummies';
    const views = roots.map(root => {
      const flavors = root.querySelector('.st-sw, .gm-flv, #gm-chips, .sg-flavors, .caff-choices');
      const picker = packagePicker(name);
      const label = root.querySelector('.sg-flavor-title, .caff-label, .crx-lbl');
      (label || flavors).before(picker);
      const add = root.querySelector('[data-item-add]');
      return {
        root, picker, flavors, add,
        image: root.querySelector('img'),
        buttons: Array.from(flavors.querySelectorAll('button')),
        containerPrice: add && add.dataset.price
      };
    });

    // Resolve only known options, never values from the URL as asset paths.
    let selected = views[0].buttons.find(button => flavorKey(button) === query.get(product.param))
      || views[0].buttons.find(button => button.getAttribute('aria-pressed') === 'true');
    let format = query.get('package') === 'pouch' && (!targeted || query.has(product.param))
      ? 'pouch' : 'container';

    function render() {
      const slug = flavorKey(selected);
      const flavor = selected.dataset.v || selected.textContent.trim();
      const pack = packages[format];
      const pouch = format === 'pouch';
      const params = new URLSearchParams([[product.param, slug]]);
      if (pouch) params.set('package', 'pouch');
      const href = 'products.html?' + params + '#' + product.detail;
      const cardOption = card && views[0].buttons.find(button => flavorKey(button) === slug);
      const container = card ? (cardOption.dataset.img || card.dataset.gum.replace('{k}', slug))
        : 'img/gummies-satin/energy-shot/' + slug + '.webp?v=12';

      views.forEach(({ root, picker, buttons, image, add, containerPrice }) => {
        const option = buttons.find(button => flavorKey(button) === slug);
        buttons.forEach(button => button.setAttribute('aria-pressed', String(button === option)));
        picker.querySelectorAll('button').forEach(button => {
          button.setAttribute('aria-pressed', String(button.dataset.package === format));
        });

        // Creatine uses separate tile and full-size container photos.
        const full = option.dataset.src || container.replace('_tile.webp', '.webp');
        const src = pouch ? 'img/pouches/' + product.key + '-' + slug + '.webp?v=2'
          : root === card ? container : full;
        if (image.getAttribute('src') !== src) image.src = src;
        image.alt = name + ', ' + flavor + ', ' + pack.count + '-gummy ' + format;
        root.querySelectorAll('[data-var], #gm-name, [data-sg-name], [data-hydration-name], [data-caff-name], [data-pg-name]')
          .forEach(el => { el.textContent = flavor; });
        root.querySelectorAll('[data-cnt]').forEach(el => { el.textContent = pack.count + ' gummies'; });
        root.querySelectorAll('[data-pack-count]').forEach(el => { el.textContent = pack.count; });
        root.querySelectorAll('[data-pack-name]').forEach(el => { el.textContent = format; });
        root.querySelectorAll('a[href*="#' + product.detail + '"]').forEach(link => { link.href = href; });

        // A zero price is the existing demo cart's "Price at launch" state.
        if (add) add.dataset.price = pouch ? '0' : containerPrice;
        const price = root.querySelector('.st-price');
        if (price) {
          price.hidden = pouch;
          root.dataset.price = pouch ? '999' : containerPrice;
        }
      });
      return href;
    }

    function update() {
      const href = render();
      if (detail && location.hash === '#' + product.detail) {
        history.replaceState(history.state, '', href);
      }
    }
    views.forEach(({ flavors, picker }) => {
      flavors.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (!button) return;
        // Keep the generic shake swatch handler from restoring a container tile.
        event.stopPropagation();
        selected = button;
        update();
      });
      picker.addEventListener('click', event => {
        const button = event.target.closest('[data-package]');
        if (!button) return;
        format = button.dataset.package;
        update();
      });
    });
    render();
  });
}());
