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
  const MIX = 'your-flavors';
  const DEF = keys.includes('matcha') ? 'matcha' : keys[0];
  const singles = flavorsOf(roots[0]).filter(button => button.dataset.bottle);
  const colors = { 15: '#ce206f', 30: '#934063', 45: '#f1d8e4' };
  const query = new URLSearchParams(location.search);
  // Each card and the products-page section keep their own flavor.
  const flavors = new Map(roots.map(r => [r, r === detail && keys.includes(query.get('sticks')) ? query.get('sticks') : DEF]));
  const flavorOf = root => flavors.get(root) || DEF;
  let sectionSize = Object.hasOwn(SIZES, query.get('size')) ? +query.get('size') : 30;
  const sizeOf = root => root === detail ? sectionSize : +root.dataset.stickSize || 30;

  const imageURL = (view, size, flavor) => {
    const version = view === 'front' ? '?v=bg1' : size === 30 ? '?v=2' : '';
    return 'img/protein-sticks/' + (size === 30 ? '' : size + '/') + flavor + '-' + view + '.webp' + version;
  };
  const option = root => flavorsOf(root).find(b => b.dataset.stickFlavor === flavorOf(root));
  const link = (size, flavor) => 'products.html?sticks=' + flavor + '&size=' + size + '#protein-sticks';

  // Match the existing flavor chips to the build-your-own stripe on each bag.
  function paintMix(button, size) {
    const ink = size === 45 ? '#922451' : '#fff';
    button.classList.add('fchip');
    button.style.setProperty('background', colors[size], 'important');
    button.style.setProperty('border-color', colors[size], 'important');
    button.style.setProperty('color', ink, 'important');
    button.style.setProperty('-webkit-text-fill-color', ink, 'important');
  }

  function render() {
    roots.forEach(root => {
      const size = sizeOf(root);
      const chosen = option(root);
      const mixed = flavorOf(root) === MIX;
      paintMix(root.querySelector('[data-stick-flavor="your-flavors"]'), size);
      flavorsOf(root).forEach(b => b.setAttribute('aria-pressed', String(b === chosen)));
      const name = chosen.dataset.v || chosen.textContent.trim();
      root.querySelectorAll('[data-var]').forEach(el => { el.textContent = name; });
      const img = root.querySelector('img');
      if (img) {
        if (img.getAttribute('src') !== imageURL('front', size, flavorOf(root))) img.src = imageURL('front', size, flavorOf(root));
        img.alt = 'Lovely ' + size + 'g Protein Stick Packs, ' + name + ', bag of 30 sticks';
      }
      root.querySelectorAll('a[href*="#protein-sticks"]').forEach(a => { a.href = link(size, flavorOf(root)); });
      const add = root.querySelector('[data-item-add]');
      add.textContent = (mixed ? 'Choose flavors' : 'Add to cart') +
        (root === detail ? ' · $' + SIZES[size].price.toFixed(2) : '');
      if (mixed) add.setAttribute('aria-haspopup', 'dialog');
      else add.removeAttribute('aria-haspopup');
      if (root === detail) {
        root.querySelectorAll('[data-stick-size]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.stickSize === size)));
        root.querySelectorAll('[data-ps-size]').forEach(el => { el.textContent = size; });
        root.querySelectorAll('[data-ps-protein]').forEach(el => { el.textContent = size + 'g protein'; });
        add.dataset.name = 'Lovely ' + size + 'g Protein Stick Packs';
        add.dataset.price = String(SIZES[size].price);
      }
    });
    if (detail && location.hash === '#protein-sticks') history.replaceState(history.state, '', link(sectionSize, flavorOf(detail)));
  }
  roots.forEach(root => {
    root.addEventListener('click', event => {
      if (event.target.closest('[data-item-add]') && flavorOf(root) === MIX) {
        // Keep the page-wide quick-add from adding a bag with no flavor counts.
        event.preventDefault();
        event.stopPropagation();
        chooseMix(root);
        return;
      }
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

  // The picker is shared across product cards. Keep a separate draft per protein size.
  const perBag = 30;
  const drafts = new Map();
  const picker = document.createElement('dialog');
  picker.id = 'stick-mix';
  // Same sheet as the nutrition facts: product on the left, flavor counts on the right (stacked on phones).
  picker.className = 'sheet gummy-facts ps-sheet ps-mix';
  picker.setAttribute('aria-labelledby', 'ps-build-title');
  picker.innerHTML = `
    <div class="sh-grab"><span aria-hidden="true"></span>
      <button type="button" class="sh-x press gf-close" aria-label="Close flavor picker" data-close>×</button>
    </div>
    <form class="sh-body">
      <div class="sh-l">
        <div class="sh-top">
          <div class="bimg gf-photo"><img alt=""></div>
          <div class="gf-info">
            <h2 id="ps-build-title">Build <em>your bag</em></h2>
            <p class="kind"><span class="swl"><span>Lovely</span></span> <b class="ps-dose"></b>g Protein Stick Packs · 30 sticks</p>
            <p class="d">Pick any mix of the five flavors, 30 sticks in all.</p>
          </div>
        </div>
      </div>
      <div class="sh-r">
        <div class="ps-progress">
          <strong role="status"></strong>
          <button type="button" data-even>Split evenly</button>
          <button type="button" data-clear>Clear</button>
        </div>
        <div class="ps-bar" aria-hidden="true"></div>
        ${singles.map(({dataset: {v, stickFlavor}}) => `
          <div class="ps-portion">
            <label for="ps-qty-${stickFlavor}">${v}</label>
            <div class="ps-step">
              <button type="button" data-step="-1" aria-label="Remove one ${v} stick">−</button>
              <input id="ps-qty-${stickFlavor}" name="${stickFlavor}" type="number" inputmode="numeric" min="0" max="30" step="1" value="0">
              <button type="button" data-step="1" aria-label="Add one ${v} stick">+</button>
            </div>
          </div>`).join('')}
        <p class="ps-guide">All flavors contain milk. Peanut Butter contains peanuts. Chocolate and Matcha contain caffeine.</p>
        <button type="submit" class="btn sh-add gf-add">Add to cart</button>
        <p class="ps-plan"></p>
      </div>
    </form>`;
  document.body.append(picker);
  const fields = Array.from(picker.querySelectorAll('input'));
  const submit = picker.querySelector('[type="submit"]');
  let mixRoot;
  function updateMix() {
    const values = fields.map(field => Number(field.value));
    const total = values.reduce((sum, n) => sum + n, 0);
    const valid = fields.every(field => field.validity.valid);
    picker.querySelector('[role="status"]').textContent = !valid ? 'Use whole sticks, 0–30' :
      total > perBag ? 'Remove ' + (total - perBag) + (total === perBag + 1 ? ' stick' : ' sticks') :
      total + ' of ' + perBag + ' sticks';
    picker.querySelector('.ps-bar').style.setProperty('--filled', Math.max(0, Math.min(total / perBag, 1)) * 100 + '%');
    fields.forEach((field, i) => {
      field.previousElementSibling.disabled = values[i] <= 0;
      field.nextElementSibling.disabled = total >= perBag;
    });
    submit.disabled = !valid || total !== perBag;
    if (valid && total <= perBag) drafts.set(sizeOf(mixRoot), values);
  }
  function chooseMix(root) {
    mixRoot = root;
    const size = sizeOf(root);
    const price = SIZES[size].price;
    picker.querySelector('img').src = imageURL('front', size, MIX);
    picker.querySelector('.ps-dose').textContent = size;
    picker.querySelector('.ps-plan').textContent = 'Subscription · $' + (price * .75).toFixed(2) +
      ' every 4 weeks. Switch to a one-time purchase for $' + price.toFixed(2) + ' in your cart.';
    fields.forEach((field, i) => {
      field.value = drafts.get(size)?.[i] || 0;
      field.closest('.ps-portion').style.setProperty('--dot', singles[i].style.getPropertyValue('--fc'));
    });
    updateMix();
    picker.showModal();
    picker.scrollTop = 0;
  }
  picker.addEventListener('input', updateMix);
  picker.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button?.hasAttribute('data-close')) { picker.close(); return; }
    if (event.target === picker) {
      const box = picker.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) { picker.close(); return; }
    }
    if (!button || button === submit) return;
    if (button.dataset.step) {
      const field = button.parentNode.querySelector('input');
      field.value = Math.max(0, Math.min(perBag, Number(field.value) + Number(button.dataset.step)));
    } else {
      fields.forEach(field => { field.value = button.hasAttribute('data-even') ? perBag / fields.length : 0; });
    }
    updateMix();
  });
  picker.addEventListener('submit', event => {
    event.preventDefault();
    updateMix();
    if (submit.disabled || !picker.open || !window.SwellCart) return;
    const size = sizeOf(mixRoot);
    const servings = fields.filter(field => +field.value > 0);
    const stickMix = Object.fromEntries(servings.map(field => [field.name, +field.value]));
    const summary = servings.map(field => field.labels[0].textContent + ' × ' + field.value).join(', ');
    const add = mixRoot.querySelector('[data-item-add]');
    picker.close();
    window.SwellCart.add({
      type: 'item', name: add.dataset.name, detail: 'Your Flavors · 30 sticks · ' + summary,
      stickMix, price: SIZES[size].price, subOk: add.dataset.sub === '1', img: imageURL('front', size, MIX)
    });
  });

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
        <label class="ps-sample" hidden>Stick flavor
          <select>${singles.map(b => '<option value="' + b.dataset.stickFlavor + '">' + b.dataset.v + '</option>').join('')}</select>
        </label>
        <button type="button" class="btn sh-add gf-add"></button>
        <div class="sh-ben"><b>In every stick</b><ul><li><i class="ps-gp">30g</i>protein</li><li><i class="ps-iron">25%</i>iron + vitamin C</li><li><i class="ps-coll">2.5g</i>collagen</li><li><i>0</i>lactose</li></ul><a href="products.html#protein-sticks">Why it matters →</a></div>
      </div>
      <div class="sh-r">
        <p class="ps-reference" hidden>These draft nutrition and ingredient details use the bottle recipe. The powder formula is still in development.</p>
        <div class="ps-table"></div>
        <div class="sh-extra">
          <p><b>Ingredients:</b> <span class="ps-ingredients"></span></p>
          <p><b class="ps-allergens"></b></p>
          <div class="ps-flavor-guide" hidden>
            <b>Flavor guide</b>
            <p>Chocolate adds cocoa processed with alkali. Vanilla uses the base blend. Matcha adds green tea powder, Cookie Butter adds cinnamon and Peanut Butter adds peanut flour.</p>
            <p>Chocolate contains caffeine from cocoa. The Matcha bottle has about 50 mg of caffeine.</p>
          </div>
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
  const sample = find('.ps-sample select');
  const views = dialog.querySelectorAll('[data-pack-view]');
  let opener = null, fromRoot = null, size = 30;
  const nameNow = () => option(fromRoot || roots[0]).dataset.v;
  const isMix = () => flavorOf(fromRoot) === MIX;
  const addLabel = () => { addButton.textContent = isMix() ? 'Choose flavors' : 'Add ' + size + 'g ' + nameNow() + ' stick packs to cart'; };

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
    const example = isMix() && view === 'stick';
    const selected = example ? singles[sample.selectedIndex] : option(fromRoot);
    find('.ps-sample').hidden = !example;
    views.forEach(btn => {
      const active = btn.dataset.packView === view;
      btn.setAttribute('aria-pressed', String(active));
      if (active) image.alt = selected.dataset.v + ' protein stick packs, ' + btn.querySelector('b').textContent.toLowerCase();
    });
    image.src = imageURL(view, size, selected.dataset.stickFlavor);
    fillFacts(selected);
  }
  sample.addEventListener('change', () => showView('stick'));
  function fillFacts(selected) {
    const spec = SIZES[size];
    const guide = selected.dataset.stickFlavor === MIX;
    const bottle = guide ? 'van' : selected.dataset.bottle;
    const ref = typeof window.lovelyStickReference === 'function'
      ? window.lovelyStickReference(bottle, size) : { panel: '', ingredients: '', caffeine: '' };
    find('.ps-reference').hidden = !isMix();
    find('.ps-flavor-guide').hidden = !guide;
    find('.ps-note').hidden = isMix();
    find('.ps-table').innerHTML = isMix() ? ref.panel : (ref.panel || '')
      .replace('1 serving per container', '30 servings per bag')
      .replace(/1 bottle \(\d+ mL\)/, '1 stick (' + spec.stick + 'g)');
    find('.ps-ingredients').textContent = ref.ingredients;
    find('.ps-allergens').textContent = guide ? 'All flavors contain milk. Peanut Butter also contains peanuts.' :
      bottle === 'pb' ? 'Contains milk and peanuts.' : 'Contains milk.';
    find('.ps-caffeine').textContent = (ref.caffeine || '').split(' Best as')[0];
    find('.ps-caffeine').hidden = !ref.caffeine;
  }
  function open(view, from) {
    opener = from;
    fromRoot = from.closest('.st-card, #protein-sticks');
    size = sizeOf(fromRoot);
    const spec = SIZES[size];
    sample.selectedIndex = 0;
    dialog.querySelectorAll('.ps-g').forEach(el => { el.textContent = size; });
    find('.ps-gp').textContent = size + 'g';
    find('.ps-iron').textContent = spec.iron;
    find('.ps-coll').textContent = spec.collagen;
    find('.ps-note').textContent = 'Per stick, mixed with water. Total carbohydrate includes ' + spec.allulose +
      ' allulose (not counted as sugar). ' + spec.collagen + ' collagen peptides per stick.';
    find('#ps-heading').textContent = nameNow();
    find('.sh-ben a').href = link(size, flavorOf(fromRoot));
    find('.sh-ben b').textContent = isMix() ? 'Bottle reference' : 'In every stick';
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
    if (isMix()) {
      dialog.close();
      chooseMix(fromRoot);
      return;
    }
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
