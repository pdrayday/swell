// Shared packaging preview on the home and product pages.
(() => {
  const card = document.getElementById('protein-sticks');
  if (!card) return;
  const options = Array.from(card.querySelectorAll('[data-stick-flavor]'));
  const front = card.querySelector('.ps-photo img');
  const link = card.querySelector('.ps-link');
  let selected;

  function imageURL(view) {
    return 'img/protein-sticks/' + selected.dataset.stickFlavor + '-' + view + '.webp';
  }
  function selectFlavor(button) {
    selected = button;
    options.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
    front.src = imageURL('front');
    front.alt = button.textContent + ' protein stick bag, individual stick and powder';
    if (link) link.href = 'products.html?sticks=' + button.dataset.stickFlavor + '#protein-sticks';
  }
  const requested = new URLSearchParams(location.search).get('sticks');
  selectFlavor(options.find(o => o.dataset.stickFlavor === requested) || options[0]);
  options.forEach(button => button.addEventListener('click', () => selectFlavor(button)));

  const dialog = document.createElement('dialog');
  dialog.id = 'stick-labels';
  dialog.setAttribute('aria-labelledby', 'ps-heading');
  dialog.innerHTML = `
    <div class="ps-head">
      <h2 id="ps-heading"></h2>
      <button type="button" class="ps-close" aria-label="Close preview" autofocus>×</button>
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
        <h3>30g bottle reference</h3>
        <p>These values and ingredients come from the 414 mL shake. The powder formula is still in development.</p>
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
  const image = find('img');
  const views = dialog.querySelectorAll('[data-pack-view]');
  function zoom(on) {
    dialog.classList.toggle('ps-expanded', on);
    find('.ps-zoom span').textContent = on ? 'Fit image' : 'Enlarge image';
    dialog.scrollTop = 0;
  }
  function showView(view) {
    zoom(false);
    views.forEach(btn => {
      const active = btn.dataset.packView === view;
      btn.setAttribute('aria-pressed', String(active));
      if (active) image.alt = selected.textContent + ' protein stick packs · ' + btn.textContent;
    });
    image.src = imageURL(view);
    dialog.dataset.view = view;
  }
  function open(view) {
    const flavor = selected.dataset.bottle;
    const ref = card.bottleReference(flavor);
    find('#ps-heading').textContent = selected.textContent + ' Stick Packs';
    find('.ps-table').innerHTML = ref.panel;
    find('.ps-ingredients').textContent = ref.ingredients;
    find('.ps-allergens').textContent = flavor === 'pb' ? 'Contains milk and peanuts.' : 'Contains milk.';
    find('.ps-caffeine').textContent = ref.caffeine.split(' Best as')[0];
    showView(view);
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  views.forEach(btn => btn.addEventListener('click', () => showView(btn.dataset.packView)));
  find('.ps-zoom').addEventListener('click', () => zoom(!dialog.classList.contains('ps-expanded')));
  find('.ps-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  card.querySelector('.ps-photo').addEventListener('click', () => open('front'));
  card.querySelector('.ps-facts').addEventListener('click', () => open('bag'));
})();
