// Bottles (build a box, bottle label) wear the bottle's flavor line; stick packs and gummies get rounded pills.
// The picked flavor is bigger and lifted (ring.css).
(() => {
  const C = {
    'watermelon': '#de517c', 'blue raspberry': '#1c72ca', 'sour apple': '#7ca10e',
    'chocolate': '#5c3a2e', 'vanilla': '#ffffff', 'matcha': '#4f8a2b', 'cookie butter': '#a35d3e', 'peanut butter': '#a06c3c'
  };
  const PICK = '.st-card[data-gname] button, .sg-section button, .cr-all button, .caff-section button, .gummies-info button, .gm-flv button, .nfs-flav button, .fl h3 .nlink, #stick-mix .ps-portion label';
  function strip(b, c, ink) {
    const set = (k, v) => b.style.setProperty(k, v, 'important');
    const line = !!b.closest('.fl, .nfs-flav');
    b.classList.add('fchip', 'fstrip'); b.classList.toggle('bline', line);
    b.style.setProperty('--fc', c); b.style.setProperty('--fi', ink);
    set('background', 'var(--fbg)');
    set('border', '0'); set('box-shadow', line ? 'none' : 'var(--fsh)'); set('border-radius', line ? '3px' : '999px');
    set('color', 'var(--fi)'); set('-webkit-text-fill-color', 'var(--fi)'); set('text-shadow', 'none');
    set('backdrop-filter', 'none'); set('-webkit-backdrop-filter', 'none');
  }
  window.lovelyStrip = strip;
  function paint() {
    document.querySelectorAll(PICK).forEach(b => {
      if (b.classList.contains('fstrip') || b.closest('.gummy-pack, .shaker-colors, .ps-size')) return;
      const t = (b.dataset.v || b.textContent).trim().toLowerCase(), c = C[t];
      if (c) strip(b, c, c === '#ffffff' ? '#a0225a' : '#fff');
      else if (t === 'your flavors') strip(b, b.style.getPropertyValue('--fc') || '#a0225a', b.style.getPropertyValue('--fi') || '#fff');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paint); else paint();
  addEventListener('load', paint);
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
