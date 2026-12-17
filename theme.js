/* Lovely shade variations, section by section.
   The page itself stays on the normal pink. A few satin sections drift between two shades on their own,
   staggered, so only one thing moves at a time:
     - the landing hero: petal <-> pearl, two light satins (its type stays the same in both)
     - the flavor shelf, Lovely Pass, creatine and closing sections: pink <-> light pink (type turns rose)
   Every section reads the same clock, so a reload or a new page shows the same state.
   Each change is gradual: satin cross-fades, colours ease, gradients cross-fade with a short-lived copy. */
(function () {
  var R = document.documentElement;
  var P = 16000; /* each section holds a shade for 16 s */
  var PLAN = [
    { sel: ".hstage", c: "sec-pl" },
    { sel: "section.cr-all", c: "sec-lt" },
    { sel: ".endcta", c: "sec-lt" }
  ];
  var EZ = "cubic-bezier(.25,.5,.4,1)", EZB = "cubic-bezier(.45,.05,.55,.95)";
  var COLP = ["color", "-webkit-text-fill-color", "fill", "stroke"];
  var BOXP = ["background-color", "border-top-color", "border-right-color", "border-bottom-color", "border-left-color", "outline-color", "box-shadow", "filter"];
  var VOID = /^(IMG|INPUT|SELECT|TEXTAREA|BR|HR|SVG|PATH|CIRCLE|RECT|LINE|POLYLINE|POLYGON|ELLIPSE|G|USE|VIDEO|CANVAS|IFRAME|PICTURE|SOURCE|OPTION)$/i;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* the page stays on the normal shade */
  R.classList.remove("th-dk", "th-lt"); R.classList.add("th-n");

  /* light type gets a soft rose glow, dark type a soft white halo, so each reads on whatever it sits on */
  var GL = document.createElement("style");
  GL.textContent =
    "html[class] body .wk-sh.wk-sh.wk-sh{text-shadow:0 1px 2px rgba(110,18,52,.52),0 0 14px rgba(128,24,64,.5)!important}" +
    "html[class] body .lk-sh.lk-sh.lk-sh{text-shadow:0 0 1px rgba(255,255,255,.55),0 0 10px rgba(255,255,255,.7)!important}" +
    ".th-probe,.th-probe *,.th-probe::before,.th-probe::after,.th-probe *::before,.th-probe *::after{transition:none!important}" +
    "html[class] body .th-probe.th-probe.th-probe.th-probe.th-probe:not(#zz)::before,html[class] body .th-probe.th-probe.th-probe.th-probe.th-probe:not(#zz)::after,html[class] body .th-probe.th-probe.th-probe.th-probe.th-probe .thbg:not(#zz)::before,html[class] body .th-probe.th-probe.th-probe.th-probe.th-probe .thbg:not(#zz)::after,html[class] body .th-probe.th-probe.th-probe.th-probe.th-probe .hs-draw:not(#zz){transition:none!important}" +
    ".th-go.th-go.th-go.th-go *::before,.th-go.th-go.th-go.th-go *::after{transition:color var(--thc),-webkit-text-fill-color var(--thc),text-shadow var(--thc),background-color var(--thb),border-color var(--thb),box-shadow var(--thb),opacity .45s ease,transform .45s ease!important}";
  (document.head || R).appendChild(GL);
  var SENT = "rgb(1, 2, 3)";
  var SN = document.createElement("style");
  SN.textContent = ":where(.th-sent,.th-sent *){color:" + SENT + ";-webkit-text-fill-color:" + SENT + ";fill:" + SENT + ";stroke:" + SENT + "}";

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
  function txt(e) { for (var n = e.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && /\S/.test(n.nodeValue)) return true; var b = getComputedStyle(e, "::before").content; return !!(b && b !== "none" && b !== "normal" && b.length > 2); }
  function cls(e, c) { var L = light(c), D = !L && darkc(c); if (!L) e.classList.remove("wk-sh"); if (!D) e.classList.remove("lk-sh"); if ((L || D) && txt(e)) e.classList.add(L ? "wk-sh" : "lk-sh"); }
  function ink(cs) { var f = cs.webkitTextFillColor; return f && f !== cs.color && !/^rgba\(0, 0, 0, 0\)$/.test(f) ? f : cs.color; }
  function skip(e) { return /^(SCRIPT|STYLE)$/.test(e.tagName) || e.classList.contains("thbg") || e.classList.contains("th-ghost") || e.classList.contains("lg-rose") || e.classList.contains("lg-white"); }
  function tagIn(root) { var a = [root].concat([].slice.call(root.getElementsByTagName("*"))); for (var i = 0; i < a.length; i++) { var e = a[i]; if (skip(e) || e instanceof SVGElement) continue; cls(e, ink(getComputedStyle(e))); } }
  function tagAll() { if (document.body) tagIn(document.body); }

  function finish(root) {
    var st = root.__th; if (!st) return;
    clearTimeout(st.t); root.__th = null;
    st.r.forEach(function (f) { try { f(); } catch (e) {} });
    root.classList.remove("th-go"); root.style.removeProperty("--thc"); root.style.removeProperty("--thb");
    tagIn(root);
  }

  /* move one section into (on) or out of (off) its shade */
  function shade(root, c, on, anim) {
    var has = root.classList.contains(c); if (has === on) return;
    finish(root);
    var tog = function (v) { root.classList.toggle(c, v); };
    var vh = innerHeight, rr = root.getBoundingClientRect();
    if (!anim || reduce || rr.bottom < -vh * .5 || rr.top > vh * 1.5) { tog(on); tagIn(root); return; }
    var L = c === "sec-lt", toLt = L && on, fromLt = L && !on;
    var tc = toLt ? ".7s " + EZ + " .15s" : fromLt ? ".7s " + EZ + " 1.8s" : ".7s " + EZ + " 0s";
    var tb = toLt ? "3.6s " + EZB + " .8s" : "3s " + EZB + " 0s";
    var gl = toLt ? { d: 3.6, w: 0.8 } : { d: 3, w: 0 };
    var fw = toLt ? .2 : fromLt ? 1.6 : 0;
    var tbS = "1s " + EZB + " " + fw + "s", tcS = ".6s " + EZ + " " + (fw + .2) + "s", glS = { d: 1, w: fw };
    var st = { r: [], t: 0 }; root.__th = st;
    root.style.setProperty("--thc", tc); root.style.setProperty("--thb", tb);
    var all = [root].concat([].slice.call(root.getElementsByTagName("*"))), info = [], map = new Map();
    for (var i = 0; i < all.length; i++) {
      var e = all[i]; if (skip(e)) continue;
      var r = e.getBoundingClientRect();
      if (e !== root && (r.bottom < -vh || r.top > vh * 2 || (!r.width && !r.height))) continue;
      var cs = getComputedStyle(e); if (cs.display === "none") continue;
      var o = { e: e, h: r.height, tr: cs.transition, bi: cs.backgroundImage, bc: cs.backgroundColor, bs: cs.backgroundSize, bp: cs.backgroundPosition, br: cs.backgroundRepeat, a: {}, b: {}, ex: {} };
      COLP.forEach(function (x) { o.a[x] = cs.getPropertyValue(x); });
      info.push(o); map.set(e, o);
    }
    /* peek at the new shade without animating; find which colours are the element's own (not inherited) */
    root.classList.add("th-probe");
    function inh(o) { var cs = getComputedStyle(o.e); COLP.forEach(function (x) { if (cs.getPropertyValue(x) !== SENT) o.ex[x] = 1; }); }
    document.head.appendChild(SN); root.classList.add("th-sent"); info.forEach(inh); root.classList.remove("th-sent");
    tog(on);
    info.forEach(function (o) { var cs = getComputedStyle(o.e); COLP.forEach(function (x) { o.b[x] = cs.getPropertyValue(x); }); o.bi2 = ink(cs); o.bcb = cs.backgroundColor; o.bib = cs.backgroundImage; });
    root.classList.add("th-sent"); info.forEach(inh); root.classList.remove("th-sent"); SN.remove();
    tog(!on); info.forEach(function (o) { void getComputedStyle(o.e).color; });
    root.classList.remove("th-probe"); root.classList.add("th-go"); void getComputedStyle(root).color;
    function paint(c) { var m = c && c.match(/[\d.]+/g); return m && (m.length < 4 ? 1 : +m[3]) > 0.05; }
    info.forEach(function (o) {
      o.painted = paint(o.bc) || paint(o.bcb) || o.bi !== "none" || o.bib !== "none";
      o.fast = o.painted && (o.bc !== o.bcb || o.bi !== o.bib) && o.h < 120 && !/url\(/.test(o.bi + o.bib) && o.e !== root;
    });
    info.forEach(function (o) {
      var p = o.e, q = null;
      for (var k = 0; k < 8 && p && p !== root.parentElement; k++, p = p.parentElement) { var po = map.get(p); if (po && po.painted) { q = po; break; } }
      o.tcx = q && q.fast ? tcS : tc;
    });
    info.forEach(function (o) {
      var e = o.e, list = [], tcx = o.tcx, tbx = o.fast ? tbS : tb;
      var word = e instanceof SVGElement && !!e.closest(".hs-draw"); /* the big cursive word changes colour as slowly as the satin behind it */
      var fillCur = o.a["-webkit-text-fill-color"] === o.a.color && o.b["-webkit-text-fill-color"] === o.b.color && o.a.color !== o.b.color;
      if (fillCur) { var wf = e.style.getPropertyValue("-webkit-text-fill-color"), wfP = e.style.getPropertyPriority("-webkit-text-fill-color"); e.style.setProperty("-webkit-text-fill-color", "currentcolor", "important"); st.r.push(function () { if (wf) e.style.setProperty("-webkit-text-fill-color", wf, wfP); else e.style.removeProperty("-webkit-text-fill-color"); }); }
      COLP.forEach(function (x) {
        if (x === "-webkit-text-fill-color" && fillCur) return;
        if (!o.ex[x]) return; /* inherited: it follows its parent */
        if (o.a[x] === o.b[x]) return;
        list.push(x + " " + (word ? tb : tcx));
      });
      list.push("text-shadow " + tcx);
      var isW = e.classList.contains("swl") || (e.parentElement && e.parentElement.classList.contains("swl"));
      BOXP.forEach(function (x) { list.push(x + " " + (isW && x === "background-color" ? tcx : tbx)); });
      var ex = o.tr && !/^all 0s ease 0s$/.test(o.tr) && !/^none\b/.test(o.tr) ? o.tr + ", " : "";
      var was = e.style.getPropertyValue("transition"), wasP = e.style.getPropertyPriority("transition");
      e.style.setProperty("transition", ex + list.join(", "), "important");
      st.r.push(function () { if (was) e.style.setProperty("transition", was, wasP); else e.style.removeProperty("transition"); });
    });
    info.forEach(function (o) { if (!(o.e instanceof SVGElement)) cls(o.e, o.bi2); });
    tog(on);
    /* gradients can't ease: lay the old one on top and fade it away */
    var gs = [];
    info.forEach(function (o) {
      var e = o.e; if (VOID.test(e.tagName) || e instanceof SVGElement) return;
      var cs = getComputedStyle(e), bi = cs.backgroundImage;
      if (bi === o.bi || /url\(/.test(bi + o.bi)) return;
      gs.push([e, o, cs.position, o.fast ? glS : gl]);
    });
    gs = gs.map(function (x) { return ghost(st, x[0], x[1], x[2], x[3]); });
    if (gs.length) { void root.offsetWidth; gs.forEach(function (s) { s.opacity = "0"; }); }
    st.t = setTimeout(function () { finish(root); }, (toLt ? 5600 : 4400) + 500);
  }

  function ghost(st, e, o, posC, gl) {
    var g = document.createElement("span");
    g.className = "th-ghost"; g.setAttribute("aria-hidden", "true");
    var s = g.style;
    s.position = "absolute"; s.pointerEvents = "none"; s.zIndex = "-1"; s.borderRadius = "inherit";
    if (posC === "static") { s.left = e.offsetLeft + "px"; s.top = e.offsetTop + "px"; s.width = e.offsetWidth + "px"; s.height = e.offsetHeight + "px"; } else { s.left = s.top = s.right = s.bottom = "0"; }
    s.backgroundColor = o.bc; s.backgroundImage = o.bi === "none" ? "none" : o.bi; s.backgroundSize = o.bs; s.backgroundPosition = o.bp; s.backgroundRepeat = o.br;
    s.opacity = "1"; s.transition = "opacity " + gl.d + "s " + EZB + " " + gl.w + "s";
    var iso = e.style.isolation;
    e.style.isolation = "isolate";
    e.appendChild(g);
    st.r.push(function () { if (g.parentNode) g.parentNode.removeChild(g); e.style.isolation = iso; });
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
  }

  /* which shade each section should show right now (staggered so they never all move together) */
  function want(i, now) { return Math.floor((now + i * 5300) / P) % 2 === 1; }
  function tick(anim) {
    if (window.lvHold) return;
    var now = Date.now();
    PLAN.forEach(function (p, i) {
      document.querySelectorAll(p.sel).forEach(function (el) { shade(el, p.c, want(i, now), anim); });
    });
  }
  window.lvShade = function (el, c, on) { shade(el, c, on, true); };
  window.lvTick = tick;

  var lt;
  function relay() { clearTimeout(lt); lt = setTimeout(lay, 120); }
  /* sections that always wear one shade */
  var FIXED = [{ sel: "section.shelf", c: "sec-lt" }, { sel: ".shop-stage", c: "sec-lt" }];
  function fixed() { FIXED.forEach(function (p) { document.querySelectorAll(p.sel).forEach(function (el) { if (!el.classList.contains(p.c)) { el.classList.add("th-probe"); el.classList.add(p.c); void getComputedStyle(el).color; var d = el.querySelector(":scope>.thbg"); if (d) { void getComputedStyle(d, "::after").opacity; void getComputedStyle(d, "::before").opacity; } void getComputedStyle(el, "::after").opacity; el.querySelectorAll("*").forEach(function (x) { void getComputedStyle(x).color; }); el.classList.remove("th-probe"); tagIn(el); } }); }); }
  function boot() { lay(); fixed(); if (!reduce) tick(false); tagAll(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
  addEventListener("load", function () { lay(); setTimeout(tagAll, 60); });
  addEventListener("resize", relay);
  if (reduce) return;
  setInterval(function () { tick(true); }, 500);
})();
