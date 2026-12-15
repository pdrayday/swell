/* Phones: after a bottle is added or removed, flash a 1.75s glimpse of the box above the Build a box bar. */
(function () {
  if (!window.matchMedia) return;
  var mq = matchMedia('(max-width: 860px)'), el, timer, last = null;
  function box() { try { return JSON.parse(localStorage.getItem('swell-box')) || {}; } catch (e) { return {}; } }
  function img(k) { var b = k.replace(/~(15|50)$/, ''); return /~50$/.test(k) ? 'img/sw_' + b + '.webp?v=c6' : /~15$/.test(k) ? 'img/mb_' + b + '.webp?v=n12' : 'img/b_' + b + '.webp?v=c5'; }
  function list(bx) { var a = []; for (var k in (bx.items || {})) for (var i = 0; i < bx.items[k]; i++) a.push(k); return a; }
  function css() {
    if (document.getElementById('bpk-css')) return; var s = document.createElement('style'); s.id = 'bpk-css';
    s.textContent = '.bpk{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:70;background:linear-gradient(160deg,#fff,#fdeef3);border:1px solid rgba(255,255,255,.9);border-radius:24px;box-shadow:0 18px 44px rgba(150,45,85,.28);padding:12px 14px 14px;opacity:0;transform:translateY(18px) scale(.97);transition:opacity .22s ease,transform .32s cubic-bezier(.2,.9,.3,1.2);pointer-events:none}' +
      '.bpk.on{opacity:.97;transform:none}.bpk-h{display:flex;justify-content:space-between;align-items:baseline;font:700 15px/1.2 var(--body,system-ui);color:#a8385e;margin:0 2px 8px}.bpk-h span{font-weight:500;font-size:13px;color:#b8557a}' +
      '.bpk-g{display:grid;grid-template-columns:repeat(8,1fr);gap:4px}.bpk-g.s12{grid-template-columns:repeat(6,1fr)}.bpk-g i{aspect-ratio:1/2.3;border-radius:6px;border:1px dashed #e7b3c6;display:block;background:rgba(255,255,255,.5) center bottom/contain no-repeat}.bpk-g i.f{border-color:transparent;background-color:transparent}' +
      '.bpk-g i.new{animation:bpk-pop .5s cubic-bezier(.2,.9,.3,1.4)}@keyframes bpk-pop{0%{transform:translateY(-14px) scale(.6);opacity:0}100%{transform:none;opacity:1}}.bpk-b{height:5px;border-radius:9px;background:#f6d3df;margin-top:9px;overflow:hidden}.bpk-b b{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#ec8db0,#d9668f);transition:width .35s}' +
      'html.bpk-on #mbar,html.bpk-on #scanfab{opacity:0!important;transform:translateY(16px)!important;pointer-events:none!important;transition:opacity .2s ease,transform .25s ease!important}#mbar,#scanfab{transition:opacity .25s ease,transform .3s ease}.bpk-g.c6{grid-template-columns:repeat(6,1fr)}.bpk-g.c12{grid-template-columns:repeat(12,1fr)}' +
      '@media (min-width:861px){.bpk{display:none}}@media (prefers-reduced-motion:reduce){.bpk,.bpk-g i.new{transition:none;animation:none}}';
    document.head.appendChild(s);
  }
  function show(bx, added) {
    var avail = innerHeight * 0.5; try { var ims = document.querySelectorAll('section.shelf .rail .fl .pic img'), bd = 1e9; ims.forEach(function (im) { var q = im.getBoundingClientRect(), d = Math.abs((q.left + q.right) / 2 - innerWidth / 2); if (q.width && d < bd) { bd = d; avail = q.bottom + 6; } }); } catch (e) {}
    avail = Math.max(120, Math.min(avail, innerHeight * 0.72));
    css(); if (!el) { el = document.createElement('div'); el.className = 'bpk'; el.setAttribute('aria-hidden', 'true'); el.addEventListener('click', hide); document.body.appendChild(el); }
    var a = list(bx), s = bx.size || 24, p = bx.protein === 50 ? '45g' : bx.protein === 15 ? '15g' : '30g', h = '';
    // biggest bottles that fit between the shelf bottle and the bottom of the screen
    var total = Math.max(s, a.length), room = innerHeight - 12 - avail - 70, w = innerWidth - 24 - 28, cols = 12, opts = s === 12 ? [6] : [6, 8, 12];
    for (var c = 0; c < opts.length; c++) { var sw = (w - 4 * (opts[c] - 1)) / opts[c], rows = Math.ceil(total / opts[c]); if (rows * sw * 2.3 + (rows - 1) * 4 <= room || c === opts.length - 1) { cols = opts[c]; break; } }
    var slots = total;
    for (var i = 0; i < slots; i++) h += a[i] ? '<i class="f' + (added && i === a.length - 1 ? ' new' : '') + '" style="background-image:url(' + img(a[i]) + ')"></i>' : '<i></i>';
    el.innerHTML = '<p class="bpk-h">Your box <span>' + a.length + ' of ' + s + ' · ' + p + '</span></p><div class="bpk-g c' + cols + '">' + h + '</div><div class="bpk-b"><b style="width:' + Math.min(100, a.length / s * 100) + '%"></b></div>';
    void el.offsetWidth; el.classList.add('on'); document.documentElement.classList.add('bpk-on'); clearTimeout(timer); timer = setTimeout(hide, window.__bpkMs || 1750);
  }
  function hide() { if (el) el.classList.remove('on'); document.documentElement.classList.remove('bpk-on'); }
  function check() { var bx = box(), n = list(bx).length; if (last !== null && n !== last && mq.matches && !document.getElementById('box-form-inline-visible')) show(bx, n > last); last = n; }
  last = list(box()).length;
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-add], .sh-add')) setTimeout(check, 40); }, true);
})();
