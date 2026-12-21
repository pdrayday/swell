// Lovely Protein Stick Packs: the product card (home and products pages), the products-page section and the labels viewer.
(() => {
  const roots = Array.from(document.querySelectorAll('.st-card[data-cat="protein-sticks"], #protein-sticks'));
  if (!roots.length) return;
  const detail = document.getElementById('protein-sticks');
  const flavorsOf = root => Array.from(root.querySelectorAll('[data-stick-flavor]'));
  const keys = flavorsOf(roots[0]).map(b => b.dataset.stickFlavor);
  const requested = new URLSearchParams(location.search).get('sticks');
  let flavor = keys.includes(requested) ? requested : keys[0];

  const imageURL = view => 'img/protein-sticks/' + flavor + '-' + view + '.webp';
  const option = root => flavorsOf(root).find(b => b.dataset.stickFlavor === flavor);

  function render() {
    roots.forEach(root => {
      const chosen = option(root);
      flavorsOf(root).forEach(b => b.setAttribute('aria-pressed', String(b === chosen)));
      const name = chosen.dataset.v || chosen.textContent.trim();
      root.querySelectorAll('[data-var]').forEach(el => { el.textContent = name; });
      const img = root.querySelector('img');
      if (img) {
        if (img.getAttribute('src') !== imageURL('front')) img.src = imageURL('front');
        img.alt = 'Lovely Protein Stick Packs, ' + name + ', bag of 30 sticks';
      }
      root.querySelectorAll('a[href*="#protein-sticks"]').forEach(a => {
        a.href = 'products.html?sticks=' + flavor + '#protein-sticks';
      });
    });
    if (detail && location.hash === '#protein-sticks') {
      history.replaceState(history.state, '', 'products.html?sticks=' + flavor + '#protein-sticks');
    }
  }
  roots.forEach(root => {
    root.addEventListener('click', event => {
      const b = event.target.closest('[data-stick-flavor]');
      if (!b || !root.contains(b)) return;
      // Keep the generic shake swatch handler from touching this card.
      event.stopPropagation();
      flavor = b.dataset.stickFlavor;
      render();
    });
  });
  render();

  const dialog = document.createElement('dialog');
  dialog.id = 'stick-labels';
  dialog.setAttribute('aria-labelledby', 'ps-heading');
  dialog.innerHTML = `
    <div class="ps-head">
      <h2 id="ps-heading"></h2>
      <button type="button" class="ps-close" aria-label="Close" autofocus>×</button>
    </div>
    <div class="ps-inside">
      <div class="ps-package">
        <div role="group" aria-label="Package view" class="ps-views">
          <button type="button" data-pack-view="front">Front</button>
          <button type="button" data-pack-view="bag">Bag back</button>
          <button type="button" data-pack-view="stick">Stick back</button>
        </div>
        <button type="button" class="ps-zoom"><img alt=""><span>Enlarge image</span></button>
      </div>
      <div class="ps-reference">
        <h3>Nutrition facts</h3>
        <p>Per stick, mixed with water. Matches the 30g Lovely bottle.</p>
        <div class="ps-table"></div>
        <p>Includes 3g of allulose in total carbohydrate and 2.5g of collagen peptides.</p>
        <h3>Ingredients</h3>
        <p class="ps-ingredients"></p>
        <strong class="ps-allergens"></strong>
        <p class="ps-caffeine"></p>
      </div>
    </div>`;
  document.body.append(dialog);
  const find = selector => dialog.querySelector(selector);
  const image = find('.ps-zoom img');
  const views = dialog.querySelectorAll('[data-pack-view]');
  function zoom(on) {
    dialog.classList.toggle('ps-expanded', on);
    find('.ps-zoom span').textContent = on ? 'Fit image' : 'Enlarge image';
    dialog.scrollTop = 0;
  }
  function showView(view) {
    zoom(false);
    const name = option(roots[0]).dataset.v;
    views.forEach(btn => {
      const active = btn.dataset.packView === view;
      btn.setAttribute('aria-pressed', String(active));
      if (active) image.alt = name + ' protein stick packs · ' + btn.textContent;
    });
    image.src = imageURL(view);
    dialog.dataset.view = view;
  }
  let opener = null;
  function open(view, from) {
    opener = from;
    const chosen = option(roots[0]);
    const bottle = chosen.dataset.bottle;
    const ref = typeof window.lovelyStickReference === 'function'
      ? window.lovelyStickReference(bottle) : { panel: '', ingredients: '', caffeine: '' };
    find('#ps-heading').textContent = chosen.dataset.v + ' Protein Stick Packs';
    find('.ps-table').innerHTML = (ref.panel || '')
      .replace('1 serving per container', '30 servings per bag')
      .replace(/1 bottle \(\d+ mL\)/, '1 stick (45g)');
    find('.ps-ingredients').textContent = ref.ingredients;
    find('.ps-allergens').textContent = bottle === 'pb' ? 'Contains milk and peanuts.' : 'Contains milk.';
    find('.ps-caffeine').textContent = (ref.caffeine || '').split(' Best as')[0];
    showView(view);
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  views.forEach(btn => btn.addEventListener('click', () => showView(btn.dataset.packView)));
  find('.ps-zoom').addEventListener('click', () => zoom(!dialog.classList.contains('ps-expanded')));
  find('.ps-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { if (opener) opener.focus({ preventScroll: true }); });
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
