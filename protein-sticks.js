// Lovely Protein Stick Packs: the product card (home and products pages), the products-page section and the labels viewer.
(() => {
  // Three sizes, each a bag of 30 sticks. Each subscription clears 3x LTV:CAC (see claude/gummy-pricing.md).
  const SIZES = {
    15: { price: 64.99, stick: 21, iron: '13%', collagen: '1.2g', allulose: '1.5g' },
    30: { price: 79.99, stick: 42, iron: '25%', collagen: '2.5g', allulose: '3g' },
    45: { price: 94.99, stick: 63, iron: '25%', collagen: '2.5g', allulose: '3g' }
  };
  const roots = Array.from(document.querySelectorAll('.st-card[data-cat="protein-sticks"], #protein-sticks'));
  if (!roots.length) return;
  const detail = document.getElementById('protein-sticks');
  const flavorsOf = root => Array.from(root.querySelectorAll('[data-stick-flavor]'));
  const keys = flavorsOf(roots[0]).map(b => b.dataset.stickFlavor);
  const query = new URLSearchParams(location.search);
  // Each card and the products-page section keep their own flavor.
  const flavors = new Map(roots.map(r => [r, r === detail && keys.includes(query.get('sticks')) ? query.get('sticks') : keys[0]]));
  const flavorOf = root => flavors.get(root) || keys[0];
  let sectionSize = SIZES[query.get('size')] ? +query.get('size') : 30;
  const sizeOf = root => root === detail ? sectionSize : +root.dataset.stickSize || 30;

  const imageURL = (view, size, flavor) => {
    const version = view === 'front' ? '?v=bg1' : size === 30 ? '?v=2' : '';
    return 'img/protein-sticks/' + (size === 30 ? '' : size + '/') + flavor + '-' + view + '.webp' + version;
  };
  const option = root => flavorsOf(root).find(b => b.dataset.stickFlavor === flavorOf(root));
  const link = (size, flavor) => 'products.html?sticks=' + flavor + '&size=' + size + '#protein-sticks';

  function render() {
    roots.forEach(root => {
      const size = sizeOf(root);
      const chosen = option(root);
      flavorsOf(root).forEach(b => b.setAttribute('aria-pressed', String(b === chosen)));
      const name = chosen.dataset.v || chosen.textContent.trim();
      root.querySelectorAll('[data-var]').forEach(el => { el.textContent = name; });
      const img = root.querySelector('img');
      if (img) {
        if (img.getAttribute('src') !== imageURL('front', size, flavorOf(root))) img.src = imageURL('front', size, flavorOf(root));
        img.alt = 'Lovely ' + size + 'g Protein Stick Packs, ' + name + ', bag of 30 sticks';
      }
      root.querySelectorAll('a[href*="#protein-sticks"]').forEach(a => { a.href = link(size, flavorOf(root)); });
      if (root === detail) {
        root.querySelectorAll('[data-stick-size]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.stickSize === size)));
        root.querySelectorAll('[data-ps-size]').forEach(el => { el.textContent = size; });
        root.querySelectorAll('[data-ps-protein]').forEach(el => { el.textContent = size + 'g protein'; });
        const add = root.querySelector('[data-item-add]');
        if (add) {
          add.dataset.name = 'Lovely ' + size + 'g Protein Stick Packs';
          add.dataset.price = String(SIZES[size].price);
          add.textContent = 'Add to cart \u00b7 $' + SIZES[size].price.toFixed(2);
        }
      }
    });
    if (detail && location.hash === '#protein-sticks') history.replaceState(history.state, '', link(sectionSize, flavorOf(detail)));
  }
  roots.forEach(root => {
    root.addEventListener('click', event => {
      const b = event.target.closest('[data-stick-flavor], #protein-sticks [data-stick-size]');
      if (!b || !root.contains(b)) return;
      // Keep the generic shake swatch handler from touching this card.
      event.stopPropagation();
      if (b.dataset.stickFlavor) flavors.set(root, b.dataset.stickFlavor);
      else sectionSize = +b.dataset.stickSize;
      render();
    });
  });
  render();

  // Facts sheet: the same layout as the bottle and gummy sheets.
  const dialog = document.createElement('dialog');
  dialog.id = 'stick-labels';
  dialog.className = 'sheet gummy-facts ps-sheet';
  dialog.setAttribute('aria-labelledby', 'ps-heading');
  dialog.innerHTML = `
    <div class="sh-grab"><span aria-hidden="true"></span>
      <button type="button" class="gf-back">← Back to facts</button>
      <button type="button" class="gf-fit">Fit package</button>
      <button type="button" class="sh-x press gf-close" aria-label="Close nutrition facts" autofocus>×</button>
    </div>
    <div class="sh-body">
      <div class="sh-l">
        <div class="sh-top">
          <button type="button" class="bimg gf-photo" aria-pressed="false" aria-label="Enlarge package"><img alt=""><span class="gf-zoom" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M10.5 8v5M8 10.5h5"/></svg></span></button>
          <div class="gf-info">
            <h2 id="ps-heading"></h2>
            <p class="kind"><span class="swl"><span>Lovely</span></span> <span class="ps-g">30</span>g Protein Stick Packs · 30 sticks</p>
            <p class="d">30 pre-measured sticks with <span class="ps-g">30</span>g of protein each. Tear, pour, shake.</p>
          </div>
        </div>
        <div class="sh-size three gf-options" role="group" aria-label="Package view">
          <button type="button" data-pack-view="front"><b>Front</b><span>Bag · 30 sticks</span></button>
          <button type="button" data-pack-view="bag"><b>Bag back</b><span>Full label</span></button>
          <button type="button" data-pack-view="stick"><b>Stick back</b><span>1 stick</span></button>
        </div>
        <button type="button" class="btn sh-add gf-add"></button>
        <div class="sh-ben"><b>In every stick</b><ul><li><i class="ps-gp">30g</i>protein</li><li><i class="ps-iron">25%</i>iron + vitamin C</li><li><i class="ps-coll">2.5g</i>collagen</li><li><i>0</i>lactose</li></ul><a href="products.html#protein-sticks">Why it matters →</a></div>
      </div>
      <div class="sh-r">
        <div class="ps-table"></div>
        <div class="sh-extra">
          <p><b>Ingredients:</b> <span class="ps-ingredients"></span></p>
          <p><b class="ps-allergens"></b></p>
          <p class="ps-note"></p>
          <p class="ps-caffeine"></p>
        </div>
      </div>
    </div>`;
  document.body.append(dialog);
  const find = selector => dialog.querySelector(selector);
  const body = find('.sh-body');
  const photo = find('.gf-photo');
  const image = photo.querySelector('img');
  const addButton = find('.gf-add');
  const views = dialog.querySelectorAll('[data-pack-view]');
  let opener = null, current = 'front', fromRoot = null, size = 30;
  const nameNow = () => option(fromRoot || roots[0]).dataset.v;
  const addLabel = () => { addButton.textContent = 'Add ' + size + 'g ' + nameNow() + ' stick packs to cart'; };

  function fit(on) {
    dialog.classList.toggle('gf-fitted', on);
    find('.gf-fit').textContent = on ? 'Zoom in' : 'Fit package';
  }
  function magnify(on) {
    dialog.classList.toggle('gf-large', on);
    if (on) { fit(true); dialog.scrollTop = 0; body.scrollTop = 0; find('.gf-back').focus({ preventScroll: true }); }
    else { dialog.classList.remove('gf-fitted'); photo.focus({ preventScroll: true }); }
  }
  function showView(view) {
    current = view;
    views.forEach(btn => {
      const active = btn.dataset.packView === view;
      btn.setAttribute('aria-pressed', String(active));
      if (active) image.alt = nameNow() + ' protein stick packs, ' + btn.querySelector('b').textContent.toLowerCase();
    });
    image.src = imageURL(view, size, flavorOf(fromRoot || roots[0]));
  }
  function open(view, from) {
    opener = from;
    fromRoot = from.closest('.st-card, #protein-sticks');
    size = fromRoot ? sizeOf(fromRoot) : 30;
    const spec = SIZES[size];
    const chosen = option(fromRoot || roots[0]);
    const bottle = chosen.dataset.bottle;
    const ref = typeof window.lovelyStickReference === 'function'
      ? window.lovelyStickReference(bottle, size) : { panel: '', ingredients: '', caffeine: '' };
    dialog.querySelectorAll('.ps-g').forEach(el => { el.textContent = size; });
    find('.ps-gp').textContent = size + 'g';
    find('.ps-iron').textContent = spec.iron;
    find('.ps-coll').textContent = spec.collagen;
    find('.ps-note').textContent = 'Per stick, mixed with water. Total carbohydrate includes ' + spec.allulose +
      ' allulose (not counted as sugar). ' + spec.collagen + ' collagen peptides per stick.';
    find('#ps-heading').textContent = chosen.dataset.v;
    find('.ps-table').innerHTML = (ref.panel || '')
      .replace('1 serving per container', '30 servings per bag')
      .replace(/1 bottle \(\d+ mL\)/, '1 stick (' + spec.stick + 'g)');
    find('.ps-ingredients').textContent = ref.ingredients;
    find('.ps-allergens').textContent = bottle === 'pb' ? 'Contains milk and peanuts.' : 'Contains milk.';
    find('.ps-caffeine').textContent = (ref.caffeine || '').split(' Best as')[0];
    find('.ps-caffeine').hidden = !ref.caffeine;
    addLabel();
    magnify(false);
    showView(view);
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  views.forEach(btn => btn.addEventListener('click', () => showView(btn.dataset.packView)));
  photo.addEventListener('click', () => {
    if (dialog.classList.contains('gf-large')) fit(!dialog.classList.contains('gf-fitted'));
    else magnify(true);
  });
  find('.gf-fit').addEventListener('click', () => fit(!dialog.classList.contains('gf-fitted')));
  find('.gf-back').addEventListener('click', () => magnify(false));
  addButton.addEventListener('click', () => {
    const add = (fromRoot || roots[0]).querySelector('[data-item-add]') || roots[0].querySelector('[data-item-add]');
    if (!add) return;
    add.click();
    addButton.textContent = '\u2713 Added to cart';
    clearTimeout(addButton.t);
    addButton.t = setTimeout(addLabel, 1600);
  });
  find('.sh-ben a').addEventListener('click', () => dialog.close());
  find('.gf-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('cancel', event => {
    if (dialog.classList.contains('gf-large')) { event.preventDefault(); magnify(false); }
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => { magnify(false); if (opener) opener.focus({ preventScroll: true }); });
  roots.forEach(root => {
    const facts = root.querySelector('.ps-facts');
    if (facts) facts.addEventListener('click', () => open('bag', facts));
  });
  if (detail) {
    const img = detail.querySelector('.ps-zoomable');
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', 'View the stick pack packaging');
    img.addEventListener('click', () => open('front', img));
    img.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open('front', img); } });
  }
})();
