/* Shelf size pills: 15g and 45g wear their bottle's colors, all a bit bigger. Inline so theme rules can't override. */
(() => {
  const S = { '15': ['#fea0cc', '#e6288a'], '50': ['#c06d8c', '#fde6ee'] };
  const set = (el, k, v) => el.style.setProperty(k, v, 'important');
  function ring(b) { set(b, 'box-shadow', b.getAttribute('aria-selected') === 'true' ? '0 0 0 2px #fff, 0 0 0 4px #a0225a' : 'none'); }
  function paint() {
    document.querySelectorAll('section.shelf .fl .fl-size button[data-fp]').forEach(b => {
      if (b.dataset.sp) return; b.dataset.sp = '1';
      const big = innerWidth > 860;
      set(b, 'font-size', big ? '13.5px' : '12.5px'); set(b, 'font-weight', '700'); set(b, 'line-height', '1');
      set(b, 'padding', big ? '5px 17px' : '4px 13px'); set(b, 'min-height', big ? '26px' : '24px'); set(b, 'height', big ? '26px' : '24px');
      const c = S[b.dataset.fp];
      if (c) { set(b, 'background', c[0]); set(b, 'border-color', c[0]); set(b, 'color', c[1]); set(b, '-webkit-text-fill-color', c[1]); }
      ring(b);
      new MutationObserver(() => ring(b)).observe(b, { attributes: true, attributeFilter: ['aria-selected'] });
    });
    document.querySelectorAll('section.shelf .fl .fl-size').forEach(g => { set(g, 'gap', '5px'); set(g, 'padding', '4px'); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paint); else paint();
  setTimeout(paint, 800); setTimeout(paint, 2500);
})();
