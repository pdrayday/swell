(function () {
  'use strict';

  // One selection for each product, shared across its card and feature section.
  const products = [
    { cat: 'creatine', key: 'creatine', param: 'creatine-gummies', detail: 'gummies-info', feature: 'gummies' },
    { cat: 'greens', key: 'greens', param: 'greens', detail: 'super-greens-info', feature: 'super-greens' },
    { cat: 'caffeine', key: 'energy', param: 'energy', detail: 'caffeine-info', feature: 'energy-shop' },
    { cat: 'protein-gummies', key: 'protein', param: 'protein-gummies', detail: 'protein-gummies-info' },
    { cat: 'hydration', key: 'hydration', param: 'hydration', detail: 'hydration-info', feature: 'hydration-home' },
    { cat: 'nootropic', key: 'nootropic', param: 'nootropic', detail: 'nootropic-info', feature: 'nootropic-home',
      bagVersion: 9, packet: 'img/pouches/nootropic-single-{k}.webp?v=1' }
  ];
  // Keep the existing "pouch" deep links. One cart unit is the entire bag.
  const bag = { packs: 30, each: 10 };
  const total = bag.packs * bag.each;
  const packages = {
    container: { label: 'Container', subtitle: '60 gummies', count: 60, detail: 'Container · 60 gummies' },
    pouch: {
      label: bag.packs + ' packs', subtitle: bag.each + ' gummies each', count: total,
      detail: bag.packs + ' packs of ' + bag.each + ' gummies · ' + total + ' gummies per bag'
    }
  };
  // One-time prices. The cart takes 25% off the subscribable package and ships it free.
  // Each product's subscription package clears 3x LTV:CAC (see claude/gummy-pricing.md).
  const containerPrices = {
    creatine: 54.99, greens: 24.99, energy: 24.99, protein: 29.99, hydration: 24.99, nootropic: 24.99
  };
  const bagPrices = {
    creatine: 179.99, greens: 79.99, energy: 74.99, protein: 119.99, hydration: 74.99, nootropic: 79.99
  };
  // Creatine is one a day, so its 60-gummy container is the monthly-style refill; the rest subscribe by the 30-pack bag.
  const subPackage = key => key === 'creatine' ? 'container' : 'pouch';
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
      button.dataset.v = pack.detail;
      button.append(pack.label, document.createElement('small'));
      button.lastChild.textContent = pack.subtitle;
      picker.append(button);
    }
    return picker;
  }

  // Let shoppers read the fine print at full size without losing their selection.
  function showLabel(image) {
    const dialog = document.createElement('dialog');
    dialog.className = 'pouch-label';
    dialog.setAttribute('aria-label', image.alt);
    const photo = new Image();
    photo.src = image.src;
    photo.alt = image.alt;
    const view = document.createElement('div');
    view.className = 'label-view';
    view.append(photo);
    const close = document.createElement('button');
    close.type = 'button';
    close.setAttribute('aria-label', 'Close bag label');
    close.textContent = '×';
    // The individual pouch is a second label view of the same bag.
    if (image.dataset.packet) {
      const options = document.createElement('div');
      options.className = 'label-options';
      options.setAttribute('role', 'group');
      options.setAttribute('aria-label', 'Package photos');
      const photos = [
        { label: '30-pack bag', src: image.src, alt: image.alt },
        { label: 'Inner pouch', src: image.dataset.packet, alt: image.dataset.packetAlt }
      ];
      photos.forEach((item, index) => {
        const choice = document.createElement('button');
        choice.type = 'button';
        choice.textContent = item.label;
        choice.setAttribute('aria-pressed', String(index === 0));
        choice.addEventListener('click', () => {
          for (const button of options.children) {
            button.setAttribute('aria-pressed', String(button === choice));
          }
          photo.src = item.src;
          photo.alt = item.alt;
          dialog.setAttribute('aria-label', item.alt);
          centerPhoto();
        });
        options.append(choice);
      });
      const zoom = document.createElement('button');
      zoom.type = 'button';
      zoom.className = 'label-zoom';
      zoom.textContent = '+';
      zoom.setAttribute('aria-label', 'Zoom in');
      zoom.addEventListener('click', () => {
        const magnified = view.classList.toggle('magnified');
        zoom.textContent = magnified ? '−' : '+';
        zoom.setAttribute('aria-label', magnified ? 'Fit image' : 'Zoom in');
        centerPhoto();
      });
      dialog.append(options, zoom);
    }
    dialog.append(view, close);
    dialog.addEventListener('click', event => {
      if (!event.target.closest('.label-options, .label-zoom')) dialog.close();
    });
    dialog.addEventListener('close', () => dialog.remove(), { once: true });
    document.body.append(dialog);
    dialog.showModal();
    function centerPhoto() {
      view.scrollLeft = (view.scrollWidth - view.clientWidth) / 2;
      view.scrollTop = (view.scrollHeight - view.clientHeight) / 2;
    }
    centerPhoto();
  }

  function enableLabelView(image, active) {
    const button = image.closest('.pouch-zoom');
    if (active && !button) {
      const zoom = document.createElement('button');
      zoom.type = 'button';
      zoom.className = 'pouch-zoom';
      zoom.setAttribute('aria-haspopup', 'dialog');
      zoom.addEventListener('click', () => showLabel(image));
      image.replaceWith(zoom);
      zoom.append(image);
    } else if (!active && button) {
      button.replaceWith(image);
    }
    if (active) image.parentNode.setAttribute('aria-label', 'Enlarge label for ' + image.alt);
  }

  products.forEach(product => {
    const card = document.querySelector('.st-card[data-cat="' + product.cat + '"]');
    const detail = document.getElementById(product.detail);
    const feature = product.feature && document.getElementById(product.feature);
    const roots = [card, detail, feature].filter(Boolean);
    if (!roots.length) return;

    const name = card ? card.dataset.gname : 'Lovely Energy Gummies';
    const views = roots.map(root => {
      const flavors = root.querySelector('.st-sw, .gm-flv, #gm-chips, .sg-flavors, .caff-choices');
      const picker = packagePicker(name);
      const label = root.querySelector('.sg-flavor-title, .caff-label, .crx-lbl');
      // No price breakdown under the picker (kept as a detached, empty node so render() stays simple).
      const note = document.createElement('div');
      note.className = 'gummy-pack-note';
      (label || flavors).before(picker);
      const add = root.querySelector('[data-item-add]');
      // Cards show the price on its own line; the larger sections carry it on the button.
      let priceLine = root.querySelector('.st-price');
      if (!priceLine && add && root === card) {
        priceLine = document.createElement('p');
        priceLine.className = 'st-price';
        priceLine.append(document.createElement('b'));
        add.before(priceLine);
      }
      return {
        root, picker, note, flavors, add, priceLine,
        image: root.querySelector('img'),
        buttons: Array.from(flavors.querySelectorAll('button'))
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
        : 'img/gummies-satin/energy-shot/' + slug + '.webp?v=17';

      const amount = pouch ? bagPrices[product.key] : containerPrices[product.key];
      const shown = '$' + amount.toFixed(2);
      views.forEach(({ root, picker, note, buttons, image, add, priceLine }) => {
        note.hidden = !pouch;
        const option = buttons.find(button => flavorKey(button) === slug);
        buttons.forEach(button => button.setAttribute('aria-pressed', String(button === option)));
        picker.querySelectorAll('button').forEach(button => {
          button.setAttribute('aria-pressed', String(button.dataset.package === format));
        });

        // Creatine uses separate tile and full-size container photos.
        const full = option.dataset.src || container.replace('_tile.webp', '.webp');
        const src = pouch ? 'img/pouches/' + product.key + '-' + slug + '.webp?v=' + (product.bagVersion || 8)
          : root === card ? container : full;
        if (image.getAttribute('src') !== src) image.src = src;
        image.alt = name + ', ' + flavor + ', ' + (pouch ? pack.detail : pack.count + '-gummy container');
        if (root === detail) {
          if (product.packet && pouch) {
            image.dataset.packet = product.packet.replace('{k}', slug);
            image.dataset.packetAlt = name + ', ' + flavor + ', inner pouch of ' + bag.each + ' gummies';
          }
          enableLabelView(image, pouch);
        }
        root.querySelectorAll('[data-var], #gm-name, [data-sg-name], [data-hydration-name], [data-caff-name], [data-pg-name]')
          .forEach(el => { el.textContent = flavor; });
        root.querySelectorAll('[data-cnt]').forEach(el => { el.textContent = pack.count + ' gummies'; });
        root.querySelectorAll('[data-pack-count]').forEach(el => { el.textContent = pack.count; });
        root.querySelectorAll('[data-pack-name]').forEach(el => { el.textContent = pouch ? 'bag' : 'container'; });
        root.querySelectorAll('a[href*="#' + product.detail + '"]').forEach(link => { link.href = href; });

        if (add) {
          add.dataset.price = String(amount);
          add.dataset.sub = subPackage(product.key) === format ? '1' : '';
          const action = pouch ? 'Add ' + bag.packs + '-pack bag' : 'Add to cart';
          add.textContent = priceLine ? action : action + ' \u00b7 ' + shown;
        }
        if (priceLine) {
          priceLine.hidden = false;
          (priceLine.querySelector('b') || priceLine).textContent = shown;
        }
        if (root === card) root.dataset.price = String(amount);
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
