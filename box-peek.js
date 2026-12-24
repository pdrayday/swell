/* Phones: after a bottle is added or removed, flash a 1.75s glimpse of the box above the Build a box bar. */
(function () {
  if (!window.matchMedia) return;
  var mq = matchMedia('(max-width: 860px)'), el, timer, last = null;
  function box() { try { return JSON.parse(localStorage.getItem('swell-box')) || {}; } catch (e) { return {}; } }
  function img(k) { var b = k.replace(/~(15|50)$/, ''); return /~50$/.test(k) ? 'img/sw_' + b + '.webp?v=st10' : /~15$/.test(k) ? 'img/mb_' + b + '.webp?v=st10' : 'img/b_' + b + '.webp?v=st10'; }
  function list(bx) { var a = []; for (var k in (bx.items || {})) for (var i = 0; i < bx.items[k]; i++) a.push(k); return a; }
  var NM = { choc: 'Chocolate', van: 'Vanilla', matcha: 'Matcha', cbutter: 'Cookie Butter', pb: 'Peanut Butter' };
  function names(a) { var c = {}; a.forEach(function (k) { k = k.replace(/~(15|50)$/, ''); c[k] = (c[k] || 0) + 1; }); return Object.keys(c).map(function (k) { return '<span>' + (NM[k] || k) + ' × ' + c[k] + '</span>'; }).join(' '); }
  function css() {
    if (document.getElementById('bpk-css')) return; var s = document.createElement('style'); s.id = 'bpk-css';
    s.textContent = '.bpk{position:fixed;left:8px;right:8px;bottom:calc(6px + env(safe-area-inset-bottom,0px));height:31vh;height:31svh;min-height:228px;box-sizing:border-box;display:flex;flex-direction:column;z-index:70;background:linear-gradient(160deg,#fff,#fdeef3);border:1px solid rgba(255,255,255,.9);border-radius:24px;box-shadow:0 18px 44px rgba(150,45,92,.28);padding:10px 12px 11px;opacity:0;transform:translateY(18px) scale(.97);transition:opacity .22s ease,transform .32s cubic-bezier(.2,.9,.3,1.2);pointer-events:none}' +
      '.bpk.on{opacity:.97;transform:none}.bpk-h{display:flex;justify-content:space-between;align-items:baseline;font:700 15px/1.2 var(--body,system-ui);color:#a8386a;margin:0 2px 6px;flex:none}.bpk-h span{font-weight:500;font-size:13px;color:#b85582}' +
      '.bpk-g{flex:1 1 auto;min-height:0;display:grid;grid-template-columns:repeat(12,1fr);grid-template-rows:1fr 1fr;gap:4px 3px}.bpk-g.c6{grid-template-columns:repeat(6,1fr)}.bpk-g i{min-height:0;border-radius:7px;border:1px dashed #e7b3c6;display:block;background:rgba(255,255,255,.5) center/contain no-repeat}.bpk-g i.f{border-color:transparent;background-color:transparent}' +
      '.bpk-g i.new{animation:bpk-pop .5s cubic-bezier(.2,.9,.3,1.4)}@keyframes bpk-pop{0%{transform:translateY(-14px) scale(.6);opacity:0}100%{transform:none;opacity:1}}.bpk-n{flex:none;margin:6px 0 0;display:flex;flex-wrap:wrap;justify-content:center;gap:1px 10px;font:600 11.5px/1.25 var(--body,system-ui);color:#8a1f4e}.bpk-b{flex:none;height:5px;border-radius:9px;background:#f6d3df;margin-top:6px;overflow:hidden}.bpk-b b{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#ec8db8,#d9669a);transition:width .35s}' +
      'html.bpk-on #mbar,html.bpk-on #scanfab{opacity:0!important;transform:translateY(16px)!important;pointer-events:none!important;transition:opacity .2s ease,transform .25s ease!important}#mbar,#scanfab{transition:opacity .25s ease,transform .3s ease}' +
      '@media (min-width:861px){.bpk{display:none}}@media (prefers-reduced-motion:reduce){.bpk,.bpk-g i.new{transition:none;animation:none}}';
    document.head.appendChild(s);
  }
  function show(bx, added) {
    css(); if (!el) { el = document.createElement('div'); el.className = 'bpk'; el.setAttribute('aria-hidden', 'true'); el.addEventListener('click', hide); document.body.appendChild(el); }
    var a = list(bx), s = bx.size || 24, p = bx.protein === 50 ? '45g' : bx.protein === 15 ? '15g' : '30g', h = '';
    // one fixed-size card: 24 slots as 12 x 2, 12 slots as 6 x 2
    var cols = s === 12 ? 6 : 12, slots = Math.max(s, a.length);
    for (var i = 0; i < slots; i++) h += a[i] ? '<i class="f' + (added && i === a.length - 1 ? ' new' : '') + '" style="background-image:url(' + img(a[i]) + ')"></i>' : '<i></i>';
    el.innerHTML = '<p class="bpk-h">Your box <span>' + a.length + ' of ' + s + ' · ' + p + '</span></p><div class="bpk-g c' + cols + '">' + h + '</div><p class="bpk-n">' + names(a) + '</p><div class="bpk-b"><b style="width:' + Math.min(100, a.length / s * 100) + '%"></b></div>';
    void el.offsetWidth; el.classList.add('on'); document.documentElement.classList.add('bpk-on'); clearTimeout(timer); timer = setTimeout(hide, window.__bpkMs || 500);
  }
  function hide() { if (el) el.classList.remove('on'); document.documentElement.classList.remove('bpk-on'); }
  function check() { var bx = box(), n = list(bx).length; if (last !== null && n !== last && mq.matches && !document.getElementById('box-form-inline-visible')) show(bx, n > last); last = n; }
  last = list(box()).length;
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-add], .sh-add')) setTimeout(check, 40); }, true);
})();
