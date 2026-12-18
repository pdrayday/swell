/* Homepage in the hero's style: every section on the light petal satin, white type turned rose.
   Runs after theme.js. Text that sits on a dark pill or button keeps its white. */
(function () {
  var INK = "#b13a5e";
  var ROSEF = "brightness(0) saturate(100%) invert(39%) sepia(51%) saturate(702%) hue-rotate(287deg) brightness(83%) contrast(97%)";
  var X = ":not(#z1):not(#z2):not(#z3):not(#z4):not(#z5)";
  var st = document.createElement("style"); st.id = "lp-style";
  st.textContent =
    ":root{--lp-bg:url(img/hero_bd_m_petal.webp?v=1)}@media (min-width:861px){:root{--lp-bg:url(img/hero_bd_w_petal.webp?v=1)}}" +
    "html[class] body [data-lp][data-lp]" + X + "::before,html[class] body [data-lp][data-lp]" + X + "::after{background:none!important;background-image:none!important;opacity:0!important}" +
    "html[class] body [data-lp] > .thbg" + X + "{display:none!important}" +
    "html[class] body .lp-ink.lp-ink.lp-ink" + X + ":not([aria-pressed=true]):not([aria-selected=true]):not(.on):not(.active):not(.sel){color:" + INK + "!important;-webkit-text-fill-color:" + INK + "!important;text-shadow:none!important}" +
    "html[class] body .lp-swl.lp-swl" + X + ",html[class] body .lp-swl.lp-swl" + X + " > span{background-color:" + INK + "!important;filter:none!important}" +
    "html[class] body img.lp-logo.lp-logo" + X + "{filter:" + ROSEF + "!important}" +
    "html[class] body .wk-sh.wk-sh.wk-sh.wk-sh{text-shadow:none!important}";
  function lum(c) { var m = c && c.match(/-?[\d.]+/g); if (!m) return null; var k = /^color\(/.test(c) ? 255 : 1; var a = m.length > 3 ? +m[3] : 1; return { L: (.299 * m[0] * k + .587 * m[1] * k + .114 * m[2] * k) / 255, a: a }; }
  function bgOf(e, root) {
    for (var x = e; x && x !== root.parentElement; x = x.parentElement) {
      var c = getComputedStyle(x), l = lum(c.backgroundColor);
      if (l && l.a > 0.55) return l.L;
      if (x !== root && c.backgroundImage !== "none" && c.backgroundImage.indexOf("petal") < 0 && c.backgroundImage.indexOf("gradient") < 0) return 0.3;
    }
    return 0.9;
  }
  function run() {
    if (!document.getElementById("lp-style")) document.head.appendChild(st);
    var secs = [].slice.call(document.querySelectorAll("main > section, body > section, section.cats, section.pass-sec, section.ds-sec, section.every-sec, section.find-sec, section.endcta, section.shelf, section.sg-section, footer.site, .tick"))
      .filter(function (s) { return !s.matches(".hero, .hstage"); });
    secs.forEach(function (s) {
      s.setAttribute("data-lp", "");
      s.style.setProperty("background", "var(--lp-bg) center/cover no-repeat, #f6d3e1", "important");
      [].forEach.call(s.querySelectorAll("*"), function (e) {
        if (e instanceof SVGElement || /^(IMG|CANVAS|VIDEO|IFRAME|PICTURE|SOURCE|SCRIPT|STYLE)$/.test(e.tagName)) return;
        var c = getComputedStyle(e), col = c.webkitTextFillColor && c.webkitTextFillColor !== "rgba(0, 0, 0, 0)" ? c.webkitTextFillColor : c.color, l = lum(col);
        if (!l || l.L < 0.82) return;
        var has = false; for (var n = e.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && /\S/.test(n.nodeValue)) { has = true; break; }
        if (!has) return;
        var b = e.tagName === "BUTTON" ? lum(c.backgroundColor) : null;
        var btn = e.closest("button, a.btn, .st-btn"); var bb = btn ? getComputedStyle(btn) : null; var bl = bb ? lum(bb.backgroundColor) : null;
        if (btn ? ((!bl || bl.a < 0.5) && bb.backgroundImage === "none") : bgOf(e, s) >= 0.7) { e.classList.add("lp-ink"); e.classList.remove("wk-sh"); }
      });
      [].forEach.call(s.querySelectorAll(".swl"), function (w) { var l = lum(getComputedStyle(w.firstElementChild || w).backgroundColor); if (l && l.L > 0.85 && bgOf(w.parentElement, s) >= 0.7) w.classList.add("lp-swl"); });
      [].forEach.call(s.querySelectorAll("img"), function (im) { if (/invert\(1\)/.test(getComputedStyle(im).filter) && bgOf(im.parentElement, s) >= 0.7) im.classList.add("lp-logo"); });
    });
  }
  function go() { run(); setTimeout(run, 1500); setTimeout(run, 4000); }
  if (document.readyState === "complete") go(); else addEventListener("load", go);
})();
