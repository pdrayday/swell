/* Site-wide light style: every section (except the landing hero, which keeps its own two-shade fade) sits on the
   light petal satin with deep rose type. The deep-shade rules below are kept but unused (html.lp-dk is never set).
   Old note: sections used to cross-fade in step with the hero: light petal (rose type) <-> deep rose (white type,
   big headings drawn as white outlines like the hero's Lovely). Text on light cards stays rose in both;
   buttons keep their own colours. Runs after theme.js, which sets the hero's shade (.hstage.sec-pl = deep). */
(function () {
  var INK = "#b52b6b";
  /* logos: the white picture is hidden and its own shape is filled with the deep rose (a mask), so every browser shows the same colour; a long colour-filter chain came out red in Safari */
  var MASK = function (u) { return "filter:none!important;background-color:" + INK + "!important;object-position:-400vw 0!important;-webkit-mask:" + u + " center/var(--lpm,100% 100%) no-repeat!important;mask:" + u + " center/var(--lpm,100% 100%) no-repeat!important"; };
  var ROSEM = MASK("url(img/logo.png)"), UNMASK = "background-color:transparent!important;object-position:50% 50%!important;-webkit-mask:none!important;mask:none!important";
  var X = ":not(#z1):not(#z2):not(#z3):not(#z4):not(#z5)";
  var Y = X + ":not(#y1):not(#y2):not(#y3)";
  var NS = ":not([aria-pressed=true]):not([aria-selected=true]):not(.on):not(.active):not(.sel)";
  var T = "3.2s cubic-bezier(.45,.05,.55,.95)";
  var st = document.createElement("style"); st.id = "lp-style";
  st.textContent =
    "html[class] body .sheet.passsheet.passsheet" + X + "{background:var(--lp-bg) center/cover no-repeat,#fad1e2!important;color:" + INK + "!important}" + "html[class] body .sheet.passsheet.passsheet" + X + "::before{background:none!important;opacity:0!important}" + "html[class] body .sheet.passsheet.passsheet" + X + " .sh-grab span{background:rgba(181,43,107,.3)!important}" + "html[class] body .sheet.passsheet.passsheet" + X + " .sh-x{box-shadow:0 0 0 1px rgba(181,43,107,.18),0 6px 16px -8px rgba(138,30,81,.4)!important}" + "html[class] body .sheet.passsheet.passsheet" + X + " .pass-card{background:rgba(255,255,255,.5)!important;border:1px solid rgba(181,43,107,.16)!important;box-shadow:0 30px 60px -34px rgba(138,30,81,.45),inset 0 1px 0 rgba(255,255,255,.8)!important}" + "html[class] body .sheet.passsheet.passsheet" + X + " :is(h1,h2,h3,h4,p,b,em,small,span,li,label,div,a:not(.btn),.mid){color:" + INK + "!important;-webkit-text-fill-color:" + INK + "!important;text-shadow:none!important}" + "html[class] body .sheet.passsheet.passsheet" + X + " .qrwrap,html[class] body .sheet.passsheet.passsheet" + X + " .qrwrap *{-webkit-text-fill-color:initial!important}" + "html[class] body .sheet.passsheet.passsheet" + X + " .pass-meta .pmav{background:#fde2ec!important;border:1px solid rgba(181,43,107,.2)!important}" + "html[class] body .sheet.passsheet.passsheet" + X + " .pass-timer{background:rgba(181,43,107,.12)!important}html[class] body .sheet.passsheet.passsheet" + X + " .pass-timer i{background:" + INK + "!important}" + "html[class] body .sheet.passsheet.passsheet" + X + " .pass-top img{content:normal!important;" + ROSEM + "}" + "html[class] body .sheet.passsheet.passsheet" + X + " .pass-plan{background:rgba(255,255,255,.55)!important;border:1px solid rgba(181,43,107,.14)!important}" + "html[class] body .sheet.passsheet.passsheet" + X + " .swl,html[class] body .sheet.passsheet.passsheet" + X + " .swl>span{background-color:" + INK + "!important;filter:none!important}" +
    "html[class] body:not(:has(.hstage)) header.top.top.top.top" + X + "{background:rgba(251,220,233,.84)!important;backdrop-filter:blur(14px) saturate(120%)!important;-webkit-backdrop-filter:blur(14px) saturate(120%)!important;border-bottom-color:rgba(255,255,255,.45)!important;box-shadow:0 8px 24px -20px rgba(196,66,124,.35)!important}" + "html[class] body:not(:has(.hstage)) header.top.top.top.top" + X + " nav.tabs a{color:" + INK + "!important;-webkit-text-fill-color:" + INK + "!important;text-shadow:none!important}" + "html[class] body:not(:has(.hstage)) header.top.top.top.top" + X + " nav.tabs a.aff{border-color:" + INK + "!important}" + "html[class] body:not(:has(.hstage)) header.top.top.top.top" + X + " .burger span{background:" + INK + "!important}" + "html[class] body:not(:has(.hstage)) header.top.top.top.top" + X + " .logo img{" + ROSEM + "}" +
    "html[class] body .drawer.drawer.drawer" + X + "{background:var(--lp-bg) center/cover no-repeat,#fad1e2!important;border-right:1px solid rgba(181,43,107,.12)!important;box-shadow:24px 0 60px -34px rgba(138,30,81,.45)!important}" + "html[class] body .drawer.drawer.drawer" + X + " .x{background:rgba(255,255,255,.7)!important;color:" + INK + "!important;-webkit-text-fill-color:" + INK + "!important;border:1px solid rgba(181,43,107,.16)!important;text-shadow:none!important}" + "html[class] body .drawer.drawer.drawer" + X + " nav a,html[class] body .drawer.drawer.drawer" + X + " nav a.aff{background:rgba(255,255,255,.55)!important;border:1px solid rgba(181,43,107,.12)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.7),0 12px 26px -22px rgba(138,30,81,.45)!important;color:" + INK + "!important}" + "html[class] body .drawer.drawer.drawer" + X + " nav a b,html[class] body .drawer.drawer.drawer" + X + " nav a span,html[class] body .drawer.drawer.drawer" + X + " nav a small{color:" + INK + "!important;-webkit-text-fill-color:" + INK + "!important;text-shadow:none!important}" + "html[class] body .drawer.drawer.drawer" + X + " nav a span,html[class] body .drawer.drawer.drawer" + X + " nav a small{opacity:.82}" + "html[class] body .drawer.drawer.drawer" + X + " nav a i,html[class] body .drawer.drawer.drawer" + X + " nav a.aff i{background:#fde2ec!important;color:" + INK + "!important;border:1px solid rgba(181,43,107,.1)!important;filter:none!important}" + "html[class] body .drawer.drawer.drawer" + X + " nav a[aria-current]{background:#fff!important;border-color:rgba(181,43,107,.2)!important}" + "html[class] body .drawer.drawer.drawer" + X + " .swl,html[class] body .drawer.drawer.drawer" + X + " .swl>span{background-color:" + INK + "!important;filter:none!important}" + "html[class] body .drawer.drawer.drawer" + X + " img.lg-white{" + ROSEM + "}" +
    ":root{--lp-bg:url(img/hero_bd_m_petal.webp?v=eb1);--lp-dk:url(img/hero_bd_m_rose.webp?v=eb1)}" +
    "@media (min-width:861px){:root{--lp-bg:url(img/hero_bd_w_petal.webp?v=eb1);--lp-dk:url(img/hero_bd_w_rose.webp?v=eb1)}}" +
    "html[class] body [data-lp][data-lp]" + X + "{isolation:isolate}" +
    "html[class] body [data-lp][data-lp]" + X + "::before,html[class] body [data-lp][data-lp]" + X + "::after{background:none!important;background-image:none!important;opacity:0!important}" +
    "html[class] body [data-lp] > .thbg" + X + ",html[class] body [data-lp] > .lv-red" + X + ",html[class] body [data-lp] .lv-red-img" + X + "{display:none!important}" +
    "html[class] body [data-lp] > .lp-ov.lp-ov" + X + "{position:absolute!important;inset:0!important;z-index:-1!important;pointer-events:none;background:var(--lp-dk) center/cover no-repeat,#f199c1;opacity:0;transition:opacity " + T + "}" +
    "html.lp-dk[class] body [data-lp] > .lp-ov.lp-ov.lp-ov" + X + "{opacity:1!important}" +
    /* type eases between the two shades */
    "html[class] body .lp-ink" + X + ",html[class] body .lp-wh" + X + ",html[class] body .lp-big" + X + ",html[class] body .lp-big" + X + " *,html[class] body .lp-whb" + X + "{transition:color " + T + ",-webkit-text-fill-color " + T + ",-webkit-text-stroke-color " + T + ",text-shadow " + T + ",border-color " + T + ",background-color .3s ease!important}" +
    /* light shade: white type turns rose */
    "html[class] body .lp-ink.lp-ink.lp-ink" + X + NS + "{color:" + INK + "!important;-webkit-text-fill-color:" + INK + "!important;text-shadow:none!important}" +
    "html[class] body .lp-swl.lp-swl" + X + ",html[class] body .lp-swl.lp-swl" + X + " > span{background-color:" + INK + "!important;filter:none!important;transition:background-color " + T + "!important}" +
    "html[class] body [data-lp] input" + X + ":not([type=checkbox]):not([type=radio]){color:" + INK + "!important;-webkit-text-fill-color:" + INK + "!important}html[class] body [data-lp] input" + X + "::placeholder{color:rgba(181,43,107,.55)!important;-webkit-text-fill-color:rgba(181,43,107,.55)!important}" +
    "html[class] body [data-lp] .acard.acard" + X + "{background:rgba(255,255,255,.6)!important;border:1px solid rgba(181,43,107,.12)!important;box-shadow:0 18px 40px -30px rgba(138,30,81,.45)!important}" +
    "html[class] body img.lp-logo.lp-logo" + X + "{" + MASK("var(--lpi,url(img/logo.png))") + "}" +
    "html:not(.lp-dk)[class] body .wk-sh.wk-sh.wk-sh.wk-sh{text-shadow:none!important}" +
    "html[class] body .lp-big.lp-big.lp-big.lp-big" + Y + ",html[class] body .lp-big.lp-big.lp-big.lp-big" + Y + " *:not(.swl):not(.swl *){-webkit-text-stroke:1.1px transparent!important}" +
    /* deep shade: type on the satin turns white with a soft rose glow */
    "html.lp-dk[class] body .lp-wh.lp-wh.lp-wh.lp-wh" + X + NS + "{color:#fff!important;-webkit-text-fill-color:#fff!important;text-shadow:0 1px 2px rgba(136,27,75,.35),0 0 12px rgba(159,37,92,.35)!important}" +
    "html.lp-dk[class] body .lp-swlw.lp-swlw.lp-swlw" + X + ",html.lp-dk[class] body .lp-swlw.lp-swlw.lp-swlw" + X + " > span{background-color:#fff!important;filter:drop-shadow(0 0 6px rgba(159,37,92,.35))!important}" +
    "html.lp-dk[class] body img.lp-logo.lp-logo.lp-logow" + X + "{filter:none!important;" + UNMASK + "}" +
    "html.lp-dk[class] body .lp-whb.lp-whb.lp-whb" + X + NS + "{border-color:rgba(255,255,255,.85)!important;color:#fff!important;-webkit-text-fill-color:#fff!important}" +
    "html.lp-dk[class] body .lp-whb.lp-whb.lp-whb" + X + NS + " *{color:#fff!important;-webkit-text-fill-color:#fff!important}" +
    /* deep shade: big headings become white outlines, like the hero's Lovely */
    "html.lp-dk[class] body .lp-big.lp-big.lp-big.lp-big" + Y + ",html.lp-dk[class] body .lp-big.lp-big.lp-big.lp-big" + Y + " *:not(.swl):not(.swl *){color:transparent!important;-webkit-text-fill-color:transparent!important;-webkit-text-stroke:1.1px #fff!important;text-shadow:none!important}" +
    "html.lp-dk[class] body .lp-big .swl.swl.swl" + Y + ",html.lp-dk[class] body .lp-big .swl.swl.swl" + Y + " > span{background-color:#fff!important}";
  function lum(c) { var m = c && c.match(/-?[\d.]+/g); if (!m) return null; var k = /^color\(/.test(c) ? 255 : 1; var a = m.length > 3 ? +m[3] : 1; return { L: (.299 * m[0] * k + .587 * m[1] * k + .114 * m[2] * k) / 255, a: a }; }
  /* -1: the element sits straight on the section's satin; otherwise the luminance of what's behind it */
  function bgOf(e, root) {
    for (var x = e; x && x !== root.parentElement; x = x.parentElement) {
      if (x === root) return -1;
      var c = getComputedStyle(x), l = lum(c.backgroundColor);
      if (l && l.a > 0.55) return l.L;
      if (l && l.a >= 0.3 && l.L > 0.85) return 0.9;   /* frosted light card */
      if (c.backgroundImage !== "none" && c.backgroundImage.indexOf("gradient") < 0) return 0.3;
    }
    return -1;
  }
  function hasText(e) { for (var n = e.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && /\S/.test(n.nodeValue)) return true; return false; }
  var DEEPER = "linear-gradient(180deg, rgba(229,117,174,0) 0, rgba(229,117,174,.42) 110px, rgba(229,117,174,.42) calc(100% - 110px), rgba(229,117,174,0) 100%)";
  /* products page: the petal a shade darker everywhere, evenly, so sections join without seams */
  var SHADE = "linear-gradient(rgba(229,117,174,.2), rgba(229,117,174,.2))";
  function run() {
    if (!document.getElementById("lp-style")) document.head.appendChild(st);
    var secs = [].slice.call(document.querySelectorAll("main > section, body > section, main > div > section, section.cats, section.pass-sec, section.ds-sec, section.every-sec, section.find-sec, section.endcta, section.shelf, section.sg-section, footer.site, .tick"))
      .filter(function (s) { return !s.matches(".hero, .hstage"); });
    secs.forEach(function (s) {
      s.setAttribute("data-lp", "");
      /* More products and the lifestyle feed sit a shade or two deeper than the petal, fading in and out at the edges; deep rose type stays readable on it */
      s.style.setProperty("background", (s.matches("section.cats, section.ds-sec") ? DEEPER + " border-box, " : document.getElementById("st-grid") ? SHADE + " border-box, " : "") + "var(--lp-bg) center/cover no-repeat border-box, #fad1e2", "important");
      if (getComputedStyle(s).position === "static") s.style.position = "relative";
      /* every section stays on the light petal; only the hero changes shade */
      [].forEach.call(s.querySelectorAll("*"), function (e) {
        if (e instanceof SVGElement || /^(IMG|CANVAS|VIDEO|IFRAME|PICTURE|SOURCE|SCRIPT|STYLE|INPUT|TEXTAREA|SELECT)$/.test(e.tagName) || e.classList.contains("lp-ov")) return;
        if (!hasText(e)) return;
        var btn = e.closest("button, a.btn, .st-btn, a[class*=btn]");
        if (btn) {
          var bb = getComputedStyle(btn), bl = lum(bb.backgroundColor);
          if ((bl && bl.a >= 0.5) || bb.backgroundImage !== "none") {                /* filled buttons keep their colours */
            return;
          }
          if (parseFloat(bb.borderTopWidth) > 0) { if (bgOf(btn, s) === -1) btn.classList.add("lp-whb"); }
        }
        var c = getComputedStyle(e), col = c.webkitTextFillColor && c.webkitTextFillColor !== "rgba(0, 0, 0, 0)" ? c.webkitTextFillColor : c.color, l = lum(col);
        var b = bgOf(btn || e, s);
        if (l && l.L >= 0.82 && (b === -1 || b >= 0.7)) e.classList.add("lp-ink");
        if (b === -1 && !(btn && parseFloat(getComputedStyle(btn).borderTopWidth) > 0)) {
          e.classList.add("lp-wh");
          var hb = e.closest("h1,h2,h3") || e;
          if (s.contains(hb) && parseFloat(getComputedStyle(hb).fontSize) >= 26) hb.classList.add("lp-big");
        }
      });
      [].forEach.call(s.querySelectorAll(".swl"), function (w) {
        var b = bgOf(w.parentElement, s), l = lum(getComputedStyle(w.firstElementChild || w).backgroundColor);
        if (!l || l.a < 0.5) l = lum(getComputedStyle(w).backgroundColor); /* the script word can carry its colour on the outer span */
        if (l && l.L > 0.85 && (b === -1 || b >= 0.7)) w.classList.add("lp-swl");
        if (b === -1) w.classList.add("lp-swlw");
      });
      [].forEach.call(s.querySelectorAll("img"), function (im) {
        var b = bgOf(im.parentElement, s);
        if (/invert\(1\)/.test(getComputedStyle(im).filter) && (b === -1 || b >= 0.7)) { im.style.setProperty("--lpi", 'url("' + (im.currentSrc || im.src) + '")'); if (getComputedStyle(im).objectFit === "contain") im.style.setProperty("--lpm", "contain"); im.classList.add("lp-logo"); if (b === -1) im.classList.add("lp-logow"); }
      });
    });
  }
  /* follow the hero's shade */
  function sync() { var h = document.querySelector(".hstage"); document.documentElement.classList.toggle("lp-dk", !!(h && h.classList.contains("sec-pl"))); }
  function watch() { var h = document.querySelector(".hstage"); if (!h) return; sync(); new MutationObserver(sync).observe(h, { attributes: true, attributeFilter: ["class"] }); }
  function go() { run(); setTimeout(run, 1500); setTimeout(run, 4000); }
  /* run as soon as the page is parsed (no white flash), then again once everything has loaded */
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
  addEventListener("load", run);
})();
