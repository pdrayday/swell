/* Lovely site shade rotation: pink -> darker pink -> light pink.
   Every page reads the same clock, so moving between pages never jumps back to pink.
   Each change is gradual: the satin photos cross-fade (theme CSS), every colour on screen eases,
   gradients that can't ease are cross-faded with a short-lived copy, and the logo cross-fades. */
(function () {
  var R = document.documentElement, SEQ = ["n", "dk", "lt"], P = 7000;
  var META = { n: "#f4cfd6", dk: "#e19ab3", lt: "#f8dee9" };
  var EZ = "cubic-bezier(.25,.5,.4,1)", EZB = "cubic-bezier(.45,.05,.55,.95)";
  var COLP = ["color", "-webkit-text-fill-color", "fill", "stroke"];
  var BOXP = ["background-color", "border-top-color", "border-right-color", "border-bottom-color", "border-left-color", "outline-color", "box-shadow", "filter"];
  var VOID = /^(IMG|INPUT|SELECT|TEXTAREA|BR|HR|SVG|PATH|CIRCLE|RECT|LINE|POLYLINE|POLYGON|ELLIPSE|G|USE|VIDEO|CANVAS|IFRAME|PICTURE|SOURCE|OPTION)$/i;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function cur() { return R.classList.contains("th-lt") ? "lt" : R.classList.contains("th-dk") ? "dk" : "n"; }
  function want() { return SEQ[Math.floor(Date.now() / P) % 3]; }
  /* browser bar colour eases too (stepped, it has no transition of its own) */
  var mT = 0, mC = null;
  function hx(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function meta(t, anim) {
    var m = document.querySelector('meta[name="theme-color"]'); if (!m) return;
    clearInterval(mT); var to = hx(META[t]);
    if (!anim || !mC) { mC = to; m.setAttribute("content", META[t]); return; }
    var from = mC.slice(), t0 = Date.now(), D = 4000;
    mT = setInterval(function () {
      var k = Math.min(1, (Date.now() - t0) / D); k = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      mC = from.map(function (v, i) { return Math.round(v + (to[i] - v) * k); });
      m.setAttribute("content", "rgb(" + mC.join(",") + ")");
      if (k >= 1) clearInterval(mT);
    }, 120);
  }
  function swap(from, t) { R.classList.remove("th-" + from); R.classList.add("th-" + t); }

  /* light type (white, or light pink in the dark shade) gets a soft rose glow so it reads on every surface */
  var GL = document.createElement("style");
  GL.textContent = "html.th-n body .wk-sh.wk-sh.wk-sh,html.th-dk body .wk-sh.wk-sh.wk-sh{text-shadow:0 1px 2px rgba(110,18,52,.52),0 0 14px rgba(128,24,64,.5)!important}html[class] body .lk-sh.lk-sh.lk-sh{text-shadow:0 0 1px rgba(255,255,255,.5),0 0 10px rgba(255,255,255,.65)!important}";
  (document.head || R).appendChild(GL);
  function light(c) {
    var m = c && c.match(/-?[\d.]+(e-?\d+)?/g); if (!m) return false;
    if (/^oklab/.test(c)) return +m[0] > 0.9 && Math.abs(+m[1]) < 0.06 && (m.length < 4 || +m[3] >= 0.5);
    var k = /^color\(srgb/.test(c) ? 255 : /^rgb/.test(c) ? 1 : 0; if (!k) return false;
    var r = m[0] * k, g = m[1] * k, b = m[2] * k, a = m.length > 3 ? +m[3] : 1;
    return a >= 0.5 && r >= 245 && g >= 195 && b >= 205;
  }
  function darkc(c) {
    var m = c && c.match(/-?[\d.]+(e-?\d+)?/g); if (!m) return false;
    if (/^oklab/.test(c)) return +m[0] < 0.6 && (m.length < 4 || +m[3] >= 0.5);
    var k = /^color\(srgb/.test(c) ? 1 : /^rgb/.test(c) ? 1 / 255 : 0; if (!k) return false;
    var f = function (v) { v *= k; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
    var a = m.length > 3 ? +m[3] : 1;
    return a >= 0.5 && .2126 * f(+m[0]) + .7152 * f(+m[1]) + .0722 * f(+m[2]) < 0.2;
  }
  function cls(e, c) { var L = light(c), D = !L && darkc(c); if (!L) e.classList.remove("wk-sh"); if (!D) e.classList.remove("lk-sh"); if ((L || D) && txt(e)) e.classList.add(L ? "wk-sh" : "lk-sh"); }
  function txt(e) { for (var n = e.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && /\S/.test(n.nodeValue)) return true; var b = getComputedStyle(e, "::before").content; return !!(b && b !== "none" && b !== "normal" && b.length > 2); }
  function ink(cs) { var f = cs.webkitTextFillColor; return f && f !== cs.color && !/^rgba\(0, 0, 0, 0\)$/.test(f) ? f : cs.color; }
  function mark(e, cs) { if (/^(SCRIPT|STYLE|svg|path)$/i.test(e.tagName) || e instanceof SVGElement) return; cls(e, ink(cs)); }
  function tagAll() { if (!document.body) return; var a = document.body.getElementsByTagName("*"); for (var i = 0; i < a.length; i++) { var e = a[i]; if (e.classList.contains("thbg") || e.classList.contains("th-ghost")) continue; mark(e, getComputedStyle(e)); } }

  var restore = [], clearT = 0;
  function finish() {
    restore.forEach(function (f) { try { f(); } catch (e) {} });
    restore = []; R.classList.remove("th-go");
    tagAll();
  }

  function set(t, anim) {
    var from = cur(); if (t === from) return;
    if (!anim || reduce || !document.body) { swap(from, t); meta(t, false); return; }
    clearTimeout(clearT); finish();
    var toLt = t === "lt";
    /* type waits for the satin when it goes light, so it never sits pale-on-pale */
    var tc = toLt ? ".7s " + EZ + " .15s" : from === "lt" ? ".7s " + EZ + " 1.8s" : ".7s " + EZ + " 0s";
    var tb = toLt ? "3.6s " + EZB + " .8s" : "3s " + EZB + " 0s", tbD = tb;
    var gl = toLt ? { d: 3.6, w: 0.8 } : { d: 3, w: 0 };
    /* small painted things (pills, chips, buttons, the header bar) swap quickly and in step with their own text */
    var fw = toLt ? .2 : from === "lt" ? 1.6 : 0;
    var tbS = "1s " + EZB + " " + fw + "s", tcS = ".6s " + EZ + " " + (fw + .2) + "s", glS = { d: 1, w: fw };
    R.style.setProperty("--thc", tc); R.style.setProperty("--thb", tb);
    var vh = innerHeight, all = [R, document.body].concat([].slice.call(document.body.getElementsByTagName("*"))), info = [], map = new Map();
    for (var i = 0; i < all.length; i++) {
      var e = all[i];
      if (e.tagName === "SCRIPT" || e.tagName === "STYLE" || e.classList.contains("thbg") || e.classList.contains("th-ghost") || e.classList.contains("lg-rose") || e.classList.contains("lg-white")) continue;
      var r = e.getBoundingClientRect();
      if (e !== R && e !== document.body && (r.bottom < -vh || r.top > vh * 2 || (!r.width && !r.height))) continue;
      var cs = getComputedStyle(e);
      if (cs.display === "none") continue;
      var o = { e: e, h: r.height, tr: cs.transition, bi: cs.backgroundImage, bc: cs.backgroundColor, bs: cs.backgroundSize, bp: cs.backgroundPosition, br: cs.backgroundRepeat, a: {}, b: {} };
      COLP.forEach(function (x) { o.a[x] = cs.getPropertyValue(x); });
      info.push(o); map.set(e, o);
    }
    /* peek at the new shade without animating, and find which colours are inherited
       (an inherited colour follows its parent; giving it its own transition would make it lag) */
    var SENT = "rgb(1, 2, 3)";
    var probe = document.createElement("style");
    probe.textContent = "*,*::before,*::after{transition:none!important}";
    var sent = document.createElement("style");
    sent.textContent = ":where(html,body,body *){color:" + SENT + ";-webkit-text-fill-color:" + SENT + ";fill:" + SENT + ";stroke:" + SENT + "}";
    document.head.appendChild(probe);
    function inh(o, k) { var cs = getComputedStyle(o.e); COLP.forEach(function (x) { if (cs.getPropertyValue(x) !== SENT) o[k][x] = 1; }); }
    info.forEach(function (o) { o.ex = {}; });
    document.head.appendChild(sent); info.forEach(function (o) { inh(o, "ex"); }); sent.remove();
    swap(from, t);
    info.forEach(function (o) { var cs = getComputedStyle(o.e); COLP.forEach(function (x) { o.b[x] = cs.getPropertyValue(x); }); o.bi2 = ink(cs); o.bcb = cs.backgroundColor; o.bib = cs.backgroundImage; });
    document.head.appendChild(sent); info.forEach(function (o) { inh(o, "ex"); }); sent.remove();
    swap(t, from); void getComputedStyle(R).color;
    info.forEach(function (o) { void getComputedStyle(o.e).color; });
    probe.remove(); R.classList.add("th-go", "th-anim"); void getComputedStyle(R).color; void getComputedStyle(document.body).color;
    function paint(c) { var m = c && c.match(/[\d.]+/g); return m && (m.length < 4 ? 1 : +m[3]) > 0.05; }
    info.forEach(function (o) {
      o.painted = paint(o.bc) || paint(o.bcb) || o.bi !== "none" || o.bib !== "none";
      o.fast = o.painted && (o.bc !== o.bcb || o.bi !== o.bib) && o.h < 120 && !/url\(/.test(o.bi + o.bib) && o.e !== R && o.e !== document.body;
    });
    info.forEach(function (o) {
      var p = o.e, q = null;
      for (var k = 0; k < 8 && p && p !== document.body; k++, p = p.parentElement) { var po = map.get(p); if (po && po.painted) { q = po; break; } }
      o.tcx = q && q.fast ? tcS : tc;
    });
    info.forEach(function (o) {
      var e = o.e, list = [], tc = o.tcx, tb = o.fast ? tbS : tbD;
      var fillCur = o.a["-webkit-text-fill-color"] === o.a.color && o.b["-webkit-text-fill-color"] === o.b.color && o.a.color !== o.b.color;
      if (fillCur) { var wf = e.style.getPropertyValue("-webkit-text-fill-color"), wfP = e.style.getPropertyPriority("-webkit-text-fill-color"); e.style.setProperty("-webkit-text-fill-color", "currentcolor", "important"); restore.push(function () { if (wf) e.style.setProperty("-webkit-text-fill-color", wf, wfP); else e.style.removeProperty("-webkit-text-fill-color"); }); }
      COLP.forEach(function (x) {
        if (x === "-webkit-text-fill-color" && fillCur) return;
        if (o.a[x] === o.b[x] && !o.ex[x]) return;
        if (!o.ex[x]) return; /* inherited: it follows its parent */
        list.push(x + " " + tc);
      });
      list.push("text-shadow " + tc);
      BOXP.forEach(function (x) { list.push(x + " " + tb); });
      var ex = o.tr && !/^all 0s ease 0s$/.test(o.tr) && !/^none\b/.test(o.tr) ? o.tr + ", " : "";
      var was = e.style.getPropertyValue("transition"), wasP = e.style.getPropertyPriority("transition");
      e.style.setProperty("transition", ex + list.join(", "), "important");
      restore.push(function () { if (was) e.style.setProperty("transition", was, wasP); else e.style.removeProperty("transition"); });
    });
    info.forEach(function (o) { var e = o.e; if (e === R || e === document.body || e instanceof SVGElement) return; cls(e, o.bi2); });
    swap(from, t); meta(t, true);
    /* gradients can't ease: lay the old one on top and fade it away */
    var gs = [];
    info.forEach(function (o) {
      var e = o.e; if (VOID.test(e.tagName) || e instanceof SVGElement) return;
      var cs = getComputedStyle(e), bi = cs.backgroundImage;
      if (bi === o.bi) return;
      if (/url\(/.test(bi + o.bi)) return;
      gs.push([e, o, cs.position, o.fast ? glS : gl]);
    });
    gs = gs.map(function (x) { return ghost(x[0], x[1], x[2], x[3]); });
    if (gs.length) { void R.offsetWidth; gs.forEach(function (s) { s.opacity = "0"; }); }
    clearT = setTimeout(finish, (toLt ? 5600 : 4400) + 500);
  }

  function ghost(e, o, posC, gl) {
    var g = document.createElement("span");
    g.className = "th-ghost"; g.setAttribute("aria-hidden", "true");
    var s = g.style;
    s.position = "absolute"; s.pointerEvents = "none"; s.zIndex = "-1"; s.borderRadius = "inherit";
    if (posC === "static") { s.left = e.offsetLeft + "px"; s.top = e.offsetTop + "px"; s.width = e.offsetWidth + "px"; s.height = e.offsetHeight + "px"; } else { s.left = s.top = s.right = s.bottom = "0"; }
    s.backgroundColor = o.bc; s.backgroundImage = o.bi === "none" ? "none" : o.bi; s.backgroundSize = o.bs; s.backgroundPosition = o.bp; s.backgroundRepeat = o.br;
    s.opacity = "1"; s.transition = "opacity " + gl.d + "s " + EZB + " " + gl.w + "s";
    var pos = e.style.position, iso = e.style.isolation;
    e.style.isolation = "isolate";
    e.appendChild(g);
    restore.push(function () { if (g.parentNode) g.parentNode.removeChild(g); e.style.position = pos; e.style.isolation = iso; });
    return s;
  }

  /* satin cross-fade layers for every satin band */
  var SEL = ".hstage,.page-h.phx,.st-top.phx,.pass-sec,.endcta,.shop-stage,#build.pdp-build,.sheet.passsheet,section.shelf,.drawer,#icecream-info,section.cr-all";
  function split(v) { var o = [], d = 0, c = ""; for (var i = 0; i < v.length; i++) { var ch = v[i]; if (ch === "(") d++; if (ch === ")") d--; if (ch === "," && !d) { o.push(c.trim()); c = ""; continue; } c += ch; } o.push(c.trim()); return o; }
  function lay() {
    document.querySelectorAll(SEL).forEach(function (el) {
      var cs = getComputedStyle(el), src = cs;
      if (!/hero_bd_/.test(cs.backgroundImage)) { var b = getComputedStyle(el, "::before"); if (/hero_bd_/.test(b.backgroundImage)) src = b; else return; }
      var L = split(src.backgroundImage), idx = -1;
      for (var i = 0; i < L.length; i++) if (/hero_bd_/.test(L[i])) { idx = i; break; }
      if (idx < 0) return;
      var u = L[idx].match(/url\(["']?([^"')]+)["']?\)/); if (!u) return;
      var mk = function (k) { return 'url("' + u[1].replace(/hero_bd_([wm])[^\/?#]*\.webp(\?[^"')]*)?$/, "hero_bd_$1_" + k + ".webp") + '")'; };
      var Pp = split(src.backgroundPosition), S = split(src.backgroundSize);
      var d = el.querySelector(":scope>.thbg");
      if (!d) { d = document.createElement("div"); d.className = "thbg"; d.setAttribute("aria-hidden", "true"); if (cs.position === "static") el.style.position = "relative"; el.style.isolation = "isolate"; el.insertBefore(d, el.firstChild); }
      d.style.setProperty("--dkimg", mk("dk3")); d.style.setProperty("--ltimg", mk("lt2"));
      d.style.setProperty("--bp", Pp[idx] || Pp[0] || "center"); d.style.setProperty("--bs", S[idx] || S[0] || "cover");
    });
    /* rose logo laid over the white one; the two cross-fade with the light shade */
    document.querySelectorAll("header.top .logo img:not(.lg-rose), .drawer .logo img:not(.lg-rose)").forEach(function (im) {
      var a = im.parentNode, rose = a.querySelector(".lg-rose");
      if (!rose) { rose = document.createElement("img"); rose.className = "lg-rose"; rose.alt = ""; rose.setAttribute("aria-hidden", "true"); rose.decoding = "async"; rose.src = im.getAttribute("src").replace(/logo\.png.*$/, "logo_rose.png"); a.appendChild(rose); im.classList.add("lg-white"); if (getComputedStyle(a).position === "static") a.style.position = "relative"; }
      var ir = im.getBoundingClientRect(), ar = a.getBoundingClientRect(), tx = new DOMMatrix(getComputedStyle(im).transform === "none" ? undefined : getComputedStyle(im).transform).m41;
      rose.style.left = (ir.left - ar.left - tx - a.clientLeft) + "px"; rose.style.top = (ir.top - ar.top - a.clientTop) + "px"; rose.style.width = ir.width + "px"; rose.style.height = ir.height + "px";
    });
  }
  var lt;
  function relay() { clearTimeout(lt); lt = setTimeout(lay, 120); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { lay(); tagAll(); }); else { lay(); tagAll(); }
  addEventListener("load", function () { setTimeout(tagAll, 60); });
  addEventListener("load", lay); addEventListener("resize", relay);

  window.lvTheme = set; window.lvTh = function () {};
  if (reduce) return;
  set(want(), false);
  function loop() { set(want(), true); setTimeout(loop, P - Date.now() % P + 30); }
  setTimeout(loop, P - Date.now() % P + 30);
})();
