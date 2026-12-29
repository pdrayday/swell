/* #lifeislovely anywhere in the page text gets the hashtag look */
(function () {
  function wrap(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) {
      if (!/#lifeislovely/i.test(n.nodeValue)) return NodeFilter.FILTER_REJECT;
      var p = n.parentElement; if (!p || p.closest(".hash,.lvh,script,style,textarea,title,svg")) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT; } });
    var list = [], n; while ((n = w.nextNode())) list.push(n);
    list.forEach(function (t) {
      var parts = t.nodeValue.split(/(#lifeislovely)/i), f = document.createDocumentFragment();
      parts.forEach(function (x) { if (!x) return; if (/^#lifeislovely$/i.test(x)) { var s = document.createElement("span"); s.className = "lvh"; s.textContent = x; f.appendChild(s); } else f.appendChild(document.createTextNode(x)); });
      t.parentNode.replaceChild(f, t);
    });
  }
  function go() { wrap(document.body); new MutationObserver(function (ms) { ms.forEach(function (m) { m.addedNodes.forEach(function (x) { if (x.nodeType === 1) wrap(x); else if (x.nodeType === 3 && x.parentElement) wrap(x.parentElement); }); }); }).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();
/* Lovely color cycle: every pink in the site's own styling slowly shifts to a light rose (one shade lighter than the 50g rose) and back.
   Product photos and bottles are images, so they keep their real colors. Respects reduced motion. */
(function () {
  return; /* off: the site stays on one near-white pink */
  if (!(window.CSS && CSS.supports && CSS.supports("color", "color-mix(in srgb, red, blue 50%)") && CSS.registerProperty)) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  try { CSS.registerProperty({ name: "--lv", syntax: "<number>", inherits: true, initialValue: "0" }); } catch (e) {}
  var st = document.createElement("style");
  st.textContent = "@keyframes lovely-lv{0%,12%{--lv:0}50%,62%{--lv:1}100%{--lv:0}}html{animation:lovely-lv 18s ease-in-out infinite}";
  document.head.appendChild(st);

  /* --- color math (sRGB <-> OKLCH) --- */
  function lin(c) { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
  function gam(c) { c = c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055; return c * 255; }
  function toLch(r, g, b) {
    r = lin(r); g = lin(g); b = lin(b);
    var l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    var L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
    return [L, Math.hypot(A, B), Math.atan2(B, A) * 180 / Math.PI];
  }
  function fromLch(L, C, h) {
    var A = C * Math.cos(h * Math.PI / 180), B = C * Math.sin(h * Math.PI / 180);
    var l = Math.pow(L + 0.3963377774 * A + 0.2158037573 * B, 3), m = Math.pow(L - 0.1055613458 * A - 0.0638541728 * B, 3), s = Math.pow(L - 0.0894841775 * A - 1.291485548 * B, 3);
    return [gam(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), gam(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), gam(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)];
  }
  function inGamut(c) { return c.every(function (v) { return v >= -0.5 && v <= 255.5; }); }
  var ROSEH = toLch(160, 34, 90)[2], LIGHTH = toLch(251, 228, 237)[2]; /* deep rose (the logo on the bottles) and the light pink */
  var memo = {};
  function redOf(r, g, b) {
    var k = r + "," + g + "," + b; if (memo[k] !== undefined) return memo[k];
    var p = toLch(r, g, b), L = p[0], C = p[1], h = p[2]; if (h < 0) h += 360;
    var out = null;
    /* pinks and roses only: hue band around magenta-pink, some colour, not near white or black */
    if (C > 0.035 && L > 0.2 && L < 0.975 && (h > 330 || h < 20) && !(h > 15 && h < 45)) {
      var hh = (h > 330 ? h - 360 : h); if (hh > 12) { memo[k] = null; return null; }
      var t = Math.max(0, Math.min(1, (L - 0.6) / 0.25)), c;
      /* deep pinks become a deeper rose; light pinks a fuller pink */
      var L2 = L - 0.06 * Math.exp(-Math.pow((L - 0.68) / 0.2, 2)) * (1 - t) + 0.035 * t, C2 = Math.min(C * (1.45 - 0.5 * t) + 0.015 * (1 - t), 0.15);
      /* no red: the shade stays in the deep rose and light pink family. A colour keeps its own hue, and never sits redder than the deep rose (dark) or the light pink (light) */
      var H2 = Math.min(hh, ROSEH + (LIGHTH - ROSEH) * Math.max(0, Math.min(1, (L2 - 0.5) / 0.35)));
      while (C2 > 0 && !inGamut(c = fromLch(L2, C2, H2))) C2 -= 0.005;
      c = c || fromLch(L2, 0, H2);
      out = "rgb(" + c.map(function (v) { return Math.max(0, Math.min(255, Math.round(v))); }).join(" ") + ")";
    }
    memo[k] = out; return out;
  }
  function mix(orig, r, g, b, a) {
    var red = redOf(r, g, b); if (!red) return orig;
    if (a < 1) red = red.replace(")", " / " + a + ")");
    return "color-mix(in srgb, " + orig + ", " + red + " calc(var(--lv) * 100%))";
  }
  var RX = /#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|rgba?\(\s*(\d+(?:\.\d+)?)[\s,]+(\d+(?:\.\d+)?)[\s,]+(\d+(?:\.\d+)?)(?:\s*[,/]\s*([\d.]+%?))?\s*\)/gi;
  function convert(v) {
    if (!v || v.indexOf("color-mix") >= 0 || v.indexOf("--lv") >= 0) return null;
    var changed = false;
    var nv = v.replace(RX, function (m, hex, r, g, b, a) {
      var R, G, B, A = 1;
      if (hex) {
        if (hex.length <= 4) hex = hex.split("").map(function (x) { return x + x; }).join("");
        R = parseInt(hex.slice(0, 2), 16); G = parseInt(hex.slice(2, 4), 16); B = parseInt(hex.slice(4, 6), 16); if (hex.length === 8) A = parseInt(hex.slice(6, 8), 16) / 255;
      } else { R = +r; G = +g; B = +b; if (a != null) A = a.slice(-1) === "%" ? parseFloat(a) / 100 : +a; }
      var out = mix(m, Math.round(R), Math.round(G), Math.round(B), Math.round(A * 1000) / 1000);
      if (out !== m) changed = true; return out;
    });
    return changed ? nv : null;
  }
  var SATIN = /hero_bd_[wm]_bg\d*\.webp/;
  /* multiply the satin by a coral filter: folds and highlights stay, only the colour turns red (matches the red box) */
  var TONE = "color-mix(in srgb, #fff, #f4a1c7 calc(var(--lv) * 100%))", VEIL = "linear-gradient(" + TONE + ", " + TONE + ")";
  function fixStyle(sd) {
    var props = []; for (var i = 0; i < sd.length; i++) props.push(sd[i]);
    props.forEach(function (p) {
      var v = sd.getPropertyValue(p), pr = sd.getPropertyPriority(p), nv = null;
      /* Safari drops a color-mix() that depends on --lv inside -webkit-text-fill-color and the text turns the parent colour (white on white), so leave that one alone */
      if (p === "-webkit-text-fill-color") return;
      nv = convert(v);
      if (nv) { try { sd.setProperty(p, nv, pr); } catch (e) {} }
    });
  }
  function walk(rules) {
    for (var i = 0; i < rules.length; i++) {
      var r = rules[i];
      if (r.style) fixStyle(r.style);
      if (r.cssRules) walk(r.cssRules);
    }
  }

  /* satin backdrops: fade in a red copy of the same satin (same folds and light streaks) on a layer under the content */
  var SAT_RX = /url\(["']?([^"')]*hero_bd_([wm])_bg\d*\.webp)[^"')]*["']?\)/;
  function satin() {
    [].forEach.call(document.querySelectorAll("body *:not(.lv-red)"), function (el) {
      var cs = getComputedStyle(el), bi = cs.backgroundImage; if (!bi || bi === "none") { if (el.__lvr) { el.__lvr.remove(); el.__lvr = null; } return; }
      var layers = bi.split(/,(?![^(]*\))/), idx = -1, m;
      for (var i = 0; i < layers.length; i++) if ((m = layers[i].match(SAT_RX))) { idx = i; break; }
      if (idx < 0) { if (el.__lvr) { el.__lvr.remove(); el.__lvr = null; } return; }
      var pick = function (v) { var a = v.split(/,(?![^(]*\))/); return (a[idx] || a[a.length - 1] || "").trim(); };
      var d = el.__lvr; if (!d) { d = document.createElement("i"); d.className = "lv-red"; d.setAttribute("aria-hidden", "true"); el.insertBefore(d, el.firstChild); el.__lvr = d; }
      if (cs.position === "static") el.style.position = "relative";
      el.style.isolation = "isolate";
      d.style.backgroundImage = "url(" + m[1].replace(/hero_bd_([wm])_bg\d*\.webp/, "hero_bd_$1_red.webp?v=eb1") + ")";
      d.style.backgroundSize = pick(cs.backgroundSize); d.style.backgroundPosition = pick(cs.backgroundPosition); d.style.backgroundRepeat = pick(cs.backgroundRepeat); d.style.backgroundAttachment = pick(cs.backgroundAttachment);
    });
  }
  /* pink-scheme pictures (the app screenshots; the fridge photos keep their real colors): a red copy of each fades in on top, in step with the cycle.
     Product bottles and packs are left alone on purpose: pink means 30g, red means 50g. */
  var IMG_RX = /img\/((?:ic\/)?shot_(?:pass|map))\.webp/;
  function syncImg(im) {
    var o = im.__lvi; if (!o) return;
    if (!im.offsetWidth || !im.isConnected) { o.style.display = "none"; return; }
    var cs = getComputedStyle(im);
    o.style.display = "block";
    o.style.left = im.offsetLeft + "px"; o.style.top = im.offsetTop + "px";
    o.style.width = im.offsetWidth + "px"; o.style.height = im.offsetHeight + "px";
    o.style.objectFit = cs.objectFit; o.style.objectPosition = cs.objectPosition;
    o.style.borderRadius = cs.borderRadius; o.style.transform = cs.transform === "none" ? "" : cs.transform; o.style.transformOrigin = cs.transformOrigin;
    o.style.filter = cs.filter === "none" ? "" : cs.filter; o.style.clipPath = cs.clipPath === "none" ? "" : cs.clipPath;
  }
  var ro = window.ResizeObserver ? new ResizeObserver(function (es) { es.forEach(function (e) { syncImg(e.target); }); }) : null;
  function pics() {
    [].forEach.call(document.querySelectorAll("img:not(.lv-red-img)"), function (im) {
      var src = im.getAttribute("src") || "", m = src.match(IMG_RX); if (!m || im.__lvi) return;
      var par = im.parentNode; if (!par || par.nodeType !== 1) return;
      if (getComputedStyle(par).position === "static") par.style.position = "relative";
      var o = document.createElement("img"); o.className = "lv-red-img"; o.alt = ""; o.setAttribute("aria-hidden", "true"); o.decoding = "async";
      if (im.loading) o.loading = im.loading;
      o.src = src.replace(/\?v=[\w.]+/, "").replace(IMG_RX, "img/$1_red.webp") + "?v=4";
      im.insertAdjacentElement("afterend", o); im.__lvi = o;
      syncImg(im); if (ro) ro.observe(im); im.addEventListener("load", function () { syncImg(im); });
    });
  }
  addEventListener("resize", function () { [].forEach.call(document.querySelectorAll("img"), function (im) { if (im.__lvi) syncImg(im); }); });
  var st2 = document.createElement("style");
  st2.textContent = ".lv-red-img{position:absolute;margin:0 !important;max-width:none !important;pointer-events:none;opacity:var(--lv);z-index:1;user-select:none}html{background-color:color-mix(in srgb,#f8ccdf,#e46fa8 calc(var(--lv) * 100%)) !important}html body::before{background:color-mix(in srgb,#f8ccdf,#e46fa8 calc(var(--lv) * 100%)) !important}.lv-red{position:absolute;inset:0;z-index:-1;pointer-events:none;opacity:var(--lv);border-radius:inherit;display:block}";
  document.head.appendChild(st2);
  function run() {
    [].forEach.call(document.styleSheets, function (s) { if (s.ownerNode === st || s.ownerNode === st2) return; try { walk(s.cssRules); } catch (e) {} });
    [].forEach.call(document.querySelectorAll("[style]"), function (el) { fixStyle(el.style); });
    [].forEach.call(document.querySelectorAll("svg [fill], svg [stroke]"), function (el) {
      ["fill", "stroke"].forEach(function (a) { var v = el.getAttribute(a), nv = v && convert(v); if (nv) el.style.setProperty(a, nv); });
    });
  }
  /* the phone's status-bar strip and the browser tint follow the cycle too */
  var meta = document.querySelector('meta[name="theme-color"]'); if (!meta) { meta = document.createElement("meta"); meta.name = "theme-color"; meta.content = "#f8ccdf"; document.head.appendChild(meta); }
  function tick() {
    var lv = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--lv")) || 0;
    var a = [244, 207, 222], b = [212, 109, 155], c = a.map(function (v, i) { return Math.round(v + (b[i] - v) * lv); });
    var hex = "#" + c.map(function (v) { return ("0" + v.toString(16)).slice(-2); }).join("");
    if (meta && meta.content !== hex) meta.content = hex;
    /* real elements with plain colors, so phone browsers that tint their top bar from the page see the change */
    var R = document.documentElement;
    if (R.__lvHex !== hex) { R.__lvHex = hex; R.style.setProperty("background-color", hex, "important");
      var top = document.getElementById("lv-top");
      if (!top && document.body) { top = document.createElement("div"); top.id = "lv-top"; top.setAttribute("aria-hidden", "true"); top.style.cssText = "position:fixed;left:0;right:0;top:0;height:env(safe-area-inset-top,0px);z-index:101;pointer-events:none"; document.body.insertBefore(top, document.body.firstChild); }
      if (top) top.style.backgroundColor = hex; }
  }
  setInterval(tick, 150);
  var lvImgs = function () { return document.querySelectorAll(".lv-red-img"); };
  setInterval(function () { [].forEach.call(lvImgs(), function (o) { var im = o.previousElementSibling; if (im && im.__lvi === o) syncImg(im); }); }, 400);
  function go() { run(); satin(); pics(); tick(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
  var rt; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(satin, 200); });
  /* inline styles written later by scripts (cards, sheets, toasts) */
  var pt; addEventListener("load", pics);
  var mo = new MutationObserver(function (ms) {
    ms.forEach(function (m) {
      if (m.type === "attributes") { if (m.target.style) fixStyle(m.target.style); return; }
      m.addedNodes.forEach(function (n) { if (n.nodeType !== 1) return; if (n.tagName === "IMG" || (n.querySelector && n.querySelector("img"))) { clearTimeout(pt); pt = setTimeout(pics, 60); } if (n.style) fixStyle(n.style); if (n.querySelectorAll) [].forEach.call(n.querySelectorAll("[style]"), function (el) { fixStyle(el.style); }); });
    });
  });
  addEventListener("load", function () { mo.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["style"] }); });
})();
