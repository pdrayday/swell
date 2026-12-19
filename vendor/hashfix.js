/* Keep in-page links (#find, #nootropic-info, ...) landing on their section even while images and 3D bottles above it finish loading and change the page height. */
(function () {
  var el = null, t0 = 0, n = 0, lastY = -1;
  function tgt(h) { if (!h || h.length < 2) return null; try { return document.getElementById(decodeURIComponent(h.slice(1))); } catch (e) { return null; } }
  function off(e) {
    var m = parseFloat(getComputedStyle(e).scrollMarginTop) || 0;
    if (!m) { var hd = document.querySelector('header.top'); m = hd ? Math.max(0, hd.getBoundingClientRect().bottom) : 0; }
    return m;
  }
  function jump(y) { var d = document.documentElement, s = d.style.scrollBehavior; d.style.scrollBehavior = 'auto'; window.scrollTo(0, y); d.style.scrollBehavior = s; }
  function tick() {
    if (!el) return;
    n++;   // hold ~5s, but never fewer than 40 checks (a busy phone can stall timers while the page loads)
    if (performance.now() - t0 > 5000 && n > 40 && document.readyState === 'complete') { el = null; return; }
    if (Math.abs(scrollY - lastY) < 1) {                 // smooth scroll finished: correct for anything that moved
      var d = el.getBoundingClientRect().top - off(el);
      if (Math.abs(d) > 3) jump(scrollY + d);
    }
    lastY = scrollY; setTimeout(tick, 120);
  }
  function lock(h) {
    var e = tgt(h); if (!e || !e.getClientRects().length) return;
    el = e; t0 = performance.now(); n = 0; lastY = -1; setTimeout(tick, 120);
  }
  ["wheel", "touchstart", "keydown"].forEach(function (t) { addEventListener(t, function (ev) { if (ev.isTrusted) el = null; }, { passive: true }); });
  addEventListener('pointerdown', function (e) { if (e.isTrusted && !(e.target.closest && e.target.closest('a[href*="#"]'))) el = null; }, { passive: true });
  addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="#"]'); if (!a) return;
    var u = new URL(a.getAttribute('href'), location.href);
    if (u.pathname === location.pathname && u.hash) setTimeout(function () { lock(u.hash); }, 0);
  }, true);
  if (location.hash) lock(location.hash);
  addEventListener('load', function () { if (!location.hash) return; if (el) { t0 = performance.now(); n = 0; } else lock(location.hash); });   // keep holding for a few seconds after a slow load
})();
