/* Shelf size pills, a bit bigger. Colors come from ring.css: deep rose type, the picked size on a white pill. */
(() => {
  const set = (el, k, v) => el.style.setProperty(k, v, 'important');
  function paint() {
    document.querySelectorAll('section.shelf .fl .fl-size button[data-fp]').forEach(b => {
      if (b.dataset.sp) return; b.dataset.sp = '1';
      const big = innerWidth > 860;
      set(b, 'font-size', big ? '13.5px' : '12.5px'); set(b, 'font-weight', '700'); set(b, 'line-height', '1');
      set(b, 'padding', big ? '5px 17px' : '4px 13px'); set(b, 'min-height', big ? '26px' : '24px'); set(b, 'height', big ? '26px' : '24px');
    });
    document.querySelectorAll('section.shelf .fl .fl-size').forEach(g => { set(g, 'gap', '5px'); set(g, 'padding', '4px'); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paint); else paint();
  setTimeout(paint, 800); setTimeout(paint, 2500);
})();
