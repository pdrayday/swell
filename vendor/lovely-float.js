/* Floating Lovely logos: a few white and raspberry Lovely scripts scattered behind a section, drifting slowly.
   Add data-lfloat to a section to get them. Respects reduced motion (logos stay, no drift). */
(function () {
  var P = /\/creami\//.test(location.pathname) ? "../" : "";
  var css = document.createElement("style");
  css.textContent =
    "[data-lfloat]{position:relative;isolation:isolate;overflow:hidden}" +
    "section.find-sec[data-lfloat]{padding-block:clamp(56px,7vw,96px) clamp(40px,5vw,72px) !important}" +
    "[data-lfloat]>.lfloat{position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden}" +
    "[data-lfloat]>:not(.lfloat):not(.lv-red){position:relative;z-index:1}" +
    ".lfloat i{position:absolute;display:block;aspect-ratio:1110/456;-webkit-mask:url(" + P + "img/icons/logo.svg) center/contain no-repeat;mask:url(" + P + "img/icons/logo.svg) center/contain no-repeat;" +
    "animation:lf-drift var(--d,14s) ease-in-out var(--dl,0s) infinite alternate;will-change:transform}" +
    ".lfloat i.w{background:#fff;filter:drop-shadow(0 2px 10px rgba(120,20,50,.18))}" +
    ".lfloat i.p{background:color-mix(in srgb,#b3264f,#8f1424 calc(var(--lv,0)*100%))}" +
    "@keyframes lf-drift{0%{transform:translate(0,0) rotate(var(--r0,0deg))}100%{transform:translate(var(--dx,10px),var(--dy,-14px)) rotate(var(--r1,0deg))}}" +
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
    var keep = [].map.call(sec.querySelectorAll("h1,h2,h3,p,a,.btn,button,label,input,.find-card,.fc,.ec-k,.backlink,img"), function (e) { var r = e.getBoundingClientRect(); return [r.left - sr.left - 14, r.top - sr.top - 10, r.right - sr.left + 14, r.bottom - sr.top + 10]; }).filter(function (r) { return r[2] - r[0] > 4 && r[3] - r[1] > 4; });
    var R = rng(hash((sec.id || sec.className || "") + location.pathname)), mob = innerWidth < 700, placed = [];
    var scale = Math.min(1, H / 420);
    SET.forEach(function (d) {
      var w = Math.max(30, d[0] / 100 * right * (mob ? 1.9 : 1) * (d[0] > 9 ? Math.max(.55, scale) : 1)), h = w * 456 / 1110, x, y, ok = false;
      for (var t = 0; t < 120 && !ok; t++) {
        x = 8 + R() * Math.max(1, right - w - 16); y = 8 + R() * Math.max(1, H - h - 16);
        var box = [x - 6, y - 6, x + w + 6, y + h + 6];
        ok = !keep.concat(placed).some(function (r) { return box[0] < r[2] && box[2] > r[0] && box[1] < r[3] && box[3] > r[1]; });
      }
      if (!ok) return;
      placed.push([x - 10, y - 10, x + w + 10, y + h + 10]);
      var i = document.createElement("i"); i.className = d[1];
      i.style.cssText = "left:" + x.toFixed(0) + "px;top:" + y.toFixed(0) + "px;width:" + w.toFixed(0) + "px;opacity:" + d[2] +
        ";--d:" + (11 + R() * 9).toFixed(1) + "s;--dl:-" + (R() * 10).toFixed(1) + "s;--dx:" + ((R() - .5) * 30).toFixed(0) + "px;--dy:" + (-(6 + R() * 14)).toFixed(0) + "px;--r0:" + ((R() - .5) * 6).toFixed(1) + "deg;--r1:" + ((R() - .5) * 6).toFixed(1) + "deg";
      lay.appendChild(i);
    });
  }
  var lw = 0, tm;
  function relay() { clearTimeout(tm); tm = setTimeout(function () { if (Math.abs(innerWidth - lw) < 40) return; lw = innerWidth; go(); }, 250); }
  function go() { lw = innerWidth; [].forEach.call(document.querySelectorAll("[data-lfloat]"), build); }
  function start() { setTimeout(go, 400); addEventListener("load", function () { setTimeout(go, 300); }); addEventListener("resize", relay); new MutationObserver(function () { lw = 0; relay(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
