/* Floating Lovely logos: a few white and raspberry Lovely scripts scattered behind a section, drifting slowly.
   Add data-lfloat to a section to get them. Respects reduced motion (logos stay, no drift). */
(function () {
  var P = /\/creami\//.test(location.pathname) ? "../" : "";
  var css = document.createElement("style");
  css.textContent =
    "[data-lfloat]{position:relative;isolation:isolate;overflow:hidden}" +
        "[data-lfloat]>.lfloat{position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden}" +
    "[data-lfloat]>:not(.lfloat):not(.lv-red){position:relative;z-index:1}" +
    ".lfloat i{position:absolute;display:block;aspect-ratio:1110/456;-webkit-mask:url(" + P + "img/icons/logo.svg) center/contain no-repeat;mask:url(" + P + "img/icons/logo.svg) center/contain no-repeat;" +
    "animation:lf-drift var(--d,14s) ease-in-out var(--dl,0s) infinite;will-change:transform}" +
    ".lfloat i.w{background:#fff;filter:drop-shadow(0 2px 10px rgba(218,77,148,.18))}" +
    ".lfloat i.p{background:color-mix(in srgb,#e469a3,#e471a9 calc(var(--lv,0)*100%))}" +
    "@keyframes lf-drift{0%,100%{transform:translate(0,0) rotate(var(--r0,0deg))}25%{transform:translate(var(--ax),var(--ay)) rotate(var(--r1,0deg))}50%{transform:translate(var(--bx),var(--by)) rotate(var(--r0,0deg))}75%{transform:translate(var(--cx),var(--cy)) rotate(var(--r1,0deg))}}" +
    ".lfloat i.t{left:0;top:0;animation:lf-travel var(--d,24s) linear var(--dl,0s) infinite}" +
    "@keyframes lf-travel{0%{transform:translate(var(--sx),var(--sy)) rotate(var(--r0,0deg))}100%{transform:translate(var(--ex),var(--ey)) rotate(var(--r1,0deg))}}" +
    "@media (prefers-reduced-motion:reduce){.lfloat i{animation:none}}";
  document.head.appendChild(css);

  /* small seeded random so each section keeps the same layout on every visit */
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
  function hash(t) { var h = 2166136261; for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return h; }

  /* size (% of section width), colour, opacity — one big raspberry, one medium white, the rest small */
  var SET = [[17, "p", .9], [10.5, "w", .97], [3.4, "p", .85], [3.4, "p", .8], [3.4, "p", .75], [3.2, "p", .8], [2.6, "p", .55], [2.4, "p", .5], [3, "w", .7]];

  function build(sec) {
    var lay = sec.querySelector(":scope>.lfloat");
    if (!lay) { lay = document.createElement("div"); lay.className = "lfloat"; lay.setAttribute("aria-hidden", "true"); sec.insertBefore(lay, sec.firstChild); }
    lay.innerHTML = "";
    var sr = sec.getBoundingClientRect(), W = sr.width, H = sr.height; if (W < 50 || H < 50) return;
    /* visible width: stop short of the desktop side panel */
    var sb = document.getElementById("sidebox"), right = W;
    if (sb && document.documentElement.classList.contains("side-wide")) { var br = sb.getBoundingClientRect(); if (br.width) right = Math.min(W, br.left - sr.left); }
    /* keep clear of words, buttons and cards */
    var keep = [], pad = function (r) { return [r.left - sr.left - 12, r.top - sr.top - 8, r.right - sr.left + 12, r.bottom - sr.top + 8]; };
    [].forEach.call(sec.querySelectorAll("h1,h2,h3,p,label"), function (e) { var g = document.createRange(); g.selectNodeContents(e); [].forEach.call(g.getClientRects(), function (r) { keep.push(pad(r)); }); });
    [].forEach.call(sec.querySelectorAll("a,.btn,button,input,.ec-k,.backlink,img,.find-card,.fc"), function (e) { keep.push(pad(e.getBoundingClientRect())); });
    keep = keep.filter(function (r) { return r[2] - r[0] > 30 && r[3] - r[1] > 20; });
    var R = rng(hash((sec.id || sec.className || "") + location.pathname)), mob = innerWidth < 700, placed = [];
    var scale = Math.min(1, H / 420), list = [];
    /* a few feature logos, then a jittered grid of small ones so they fill the whole background */
    /* every logo the same size: no larger feature logos */
    /* logos fade right down behind the words so the copy stays easy to read */
    if (keep.length) {
      var L = Math.min.apply(null, keep.map(function (r) { return r[0]; })), T = Math.min.apply(null, keep.map(function (r) { return r[1]; })),
          Rr = Math.max.apply(null, keep.map(function (r) { return r[2]; })), B = Math.max.apply(null, keep.map(function (r) { return r[3]; }));
      var cx = (L + Rr) / 2, cy = (T + B) / 2, rx = (Rr - L) / 2 + 60, ry = (B - T) / 2 + 50;
      var m = "radial-gradient(" + rx.toFixed(0) + "px " + ry.toFixed(0) + "px at " + cx.toFixed(0) + "px " + cy.toFixed(0) + "px, rgba(0,0,0,.16) 0%, rgba(0,0,0,.2) 70%, #000 100%)";
      lay.style.webkitMaskImage = m; lay.style.maskImage = m;
    }
    function hit(box, arr) { return arr.some(function (q) { return box[0] < q[2] && box[2] > q[0] && box[1] < q[3] && box[3] > q[1]; }); }
    /* travellers: logos that sail across the whole section — sideways, up, down and diagonally */
    var n = mob ? 12 : Math.max(16, Math.round(right * H / 34000));
    for (var k = 0; k < n; k++) {
      var w = mob ? 80 : 120, _r = R(), h = w * 456 / 1110, dir = Math.floor(R() * 6), sx, sy, ex, ey;
      var rx = function () { return R() * (right - w); }, ry = function () { return R() * (H - h); };
      if (dir === 0) { sx = -w - 20; sy = ry(); ex = right + 20; ey = ry(); }            /* left to right */
      else if (dir === 1) { sx = right + 20; sy = ry(); ex = -w - 20; ey = ry(); }        /* right to left */
      else if (dir === 2) { sx = rx(); sy = H + 10; ex = rx(); ey = -h - 10; }            /* bottom to top */
      else if (dir === 3) { sx = rx(); sy = -h - 10; ex = rx(); ey = H + 10; }            /* top to bottom */
      else if (dir === 4) { sx = -w - 20; sy = H + 10; ex = right + 20; ey = -h - 10; }   /* diagonal up */
      else { sx = -w - 20; sy = -h - 10; ex = right + 20; ey = H + 10; }                  /* diagonal down */
      var dist = Math.hypot(ex - sx, ey - sy), sp = (mob ? 40 : 60) + R() * 50, dur = dist / sp;
      var i = document.createElement("i"); i.className = "t " + (R() < .3 ? "w" : "p");
      i.style.cssText = "width:" + w.toFixed(0) + "px;opacity:" + (.3 + R() * .3).toFixed(2) + ";--sx:" + sx.toFixed(0) + "px;--sy:" + sy.toFixed(0) + "px;--ex:" + ex.toFixed(0) + "px;--ey:" + ey.toFixed(0) + "px;--d:" + dur.toFixed(1) + "s;--dl:-" + (R() * dur).toFixed(1) + "s;--r0:" + ((R() - .5) * 16).toFixed(1) + "deg;--r1:" + ((R() - .5) * 16).toFixed(1) + "deg";
      lay.appendChild(i);
    }
    list.forEach(function (d) {
      var w, h, x, y, ok = false;
      w = Math.max(30, d[0] / 100 * right * (mob ? 1.9 : 1) * Math.max(.55, scale)); h = w * 456 / 1110;
      for (var t = 0; t < 120 && !ok; t++) { x = 8 + R() * Math.max(1, right - w - 16); y = 8 + R() * Math.max(1, H - h - 16); ok = !hit([x - 6, y - 6, x + w + 6, y + h + 6], keep.concat(placed)); }
      if (!ok) return;
      placed.push([x - 6, y - 6, x + w + 6, y + h + 6]);
      var m = 110, i = document.createElement("i"); i.className = d[1];
      function v() { return ((R() - .5) * 2 * m).toFixed(0) + "px"; }
      i.style.cssText = "left:" + x.toFixed(0) + "px;top:" + y.toFixed(0) + "px;width:" + w.toFixed(0) + "px;opacity:" + d[2].toFixed(2) +
        ";--d:" + (9 + R() * 6).toFixed(1) + "s;--dl:-" + (R() * 12).toFixed(1) + "s;--ax:" + v() + ";--ay:" + v() + ";--bx:" + v() + ";--by:" + v() + ";--cx:" + v() + ";--cy:" + v() + ";--r0:" + ((R() - .5) * 10).toFixed(1) + "deg;--r1:" + ((R() - .5) * 10).toFixed(1) + "deg";
      lay.appendChild(i);
    });
  }
  var lw = 0, tm;
  function relay() { clearTimeout(tm); tm = setTimeout(function () { if (Math.abs(innerWidth - lw) < 40) return; lw = innerWidth; go(); }, 250); }
  function go() { lw = innerWidth; [].forEach.call(document.querySelectorAll("[data-lfloat]"), build); }
  function start() { setTimeout(go, 400); addEventListener("load", function () { setTimeout(go, 300); }); addEventListener("resize", relay); new MutationObserver(function () { lw = 0; relay(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
