// Flavor chips on gummies and stick packs are filled with the flavor's color, matching the stripe on the package.
(() => {
  const C = {
    'watermelon': '#de517c', 'blue raspberry': '#1c72ca', 'sour apple': '#7ca10e',
    'chocolate': '#5c3a2e', 'vanilla': '#ffffff', 'matcha': '#4f8a2b', 'cookie butter': '#8f5a36', 'peanut butter': '#b07d4c'
  };
  function paint(root) {
    (root || document).querySelectorAll('.st-card[data-gname] button, .sg-section button, .cr-all button, .caff-section button, .gummies-info button').forEach(b => {
      if (b.closest('.gummy-pack, .shaker-colors, .ps-size')) return;
      const c = C[(b.dataset.v || b.textContent).trim().toLowerCase()];
      if (!c || b.classList.contains('fchip')) return;
      const light = c === '#ffffff';
      b.classList.add('fchip');
      b.style.setProperty('--fc', c);
      b.style.setProperty('background', c, 'important');
      b.style.setProperty('border-color', light ? 'rgba(160,34,90,.25)' : c, 'important');
      b.style.setProperty('color', light ? '#a0225a' : '#fff', 'important');
      b.style.setProperty('-webkit-text-fill-color', light ? '#a0225a' : '#fff', 'important');
    });
  }
  const st = document.createElement('style');
  st.textContent = '.fchip{transition:box-shadow .15s,transform .15s}.fchip[aria-pressed="true"]{box-shadow:0 0 0 2px #fff,0 0 0 4px #a0225a!important;font-weight:800!important}.fchip:not([aria-pressed="true"]):hover{transform:translateY(-1px)}';
  document.head.appendChild(st);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => paint()); else paint();
})();

/* Product cards: the price sits in the bottom right corner of the picture. */
(() => {
  const place = () => document.querySelectorAll('.st-card').forEach(card => {
    const pic = card.querySelector('.st-img'), price = card.querySelector('.st-body > .st-price');
    if (!pic || !price) return;
    price.classList.add('st-corner');
    pic.append(price);
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', place); else place();
  addEventListener('load', place);
})();
