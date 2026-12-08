/* Every #lifeislovely on the page types itself out, pauses, deletes and repeats (like the home blog section).
   Space is reserved for the full word so nothing around it jumps. Respects reduced motion. */
(function () {
  var S = "#lifeislovely", RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var st = document.createElement("style");
  st.textContent = ".ht-type{display:inline-block;white-space:nowrap;text-align:left}.ht-type .ht-car{display:inline-block;width:.07em;height:.9em;margin-left:.04em;vertical-align:-.08em;background:currentColor;animation:ht-blink 1s steps(1) infinite}@keyframes ht-blink{50%{opacity:0}}";
  document.head.appendChild(st);
  function ok(el) {
    if ((el.textContent || "").trim().toLowerCase() !== S) return false;
    if (el.closest(".type-on,.ht-type,.marquee,.tick-run,.ticker,.drawer,nav,.post,.ht,button,[data-copy],script,style,title,svg")) return false;
    /* only standalone hashtags type themselves; inside a sentence it stays still */
    var blk = el.closest("p,li,h1,h2,h3,span.cat-sub") || el.parentElement;
    if (blk && (blk.textContent || "").trim().length > S.length + 2) return false;
    return !el.querySelector(".ht-type");
  }
  function make(el) {
    var w = el.getBoundingClientRect().width;
    var box = document.createElement("span"); box.className = "ht-type"; box.setAttribute("aria-label", S);
    var tx = document.createElement("span"); tx.setAttribute("aria-hidden", "true");
    var car = document.createElement("span"); car.className = "ht-car"; car.setAttribute("aria-hidden", "true");
    box.appendChild(tx); box.appendChild(car);
    el.textContent = ""; el.appendChild(box);
    if (w) box.style.minWidth = Math.ceil(w + 4) + "px";
    if (RM) { tx.textContent = S; return; }
    var i = 0, dir = 1, run = false, tm;
    function step() { tx.textContent = S.slice(0, i); var d = 90 + Math.random() * 70; if (dir > 0) { if (i < S.length) i++; else { dir = -1; d = 2600; } } else { if (i > 0) { i--; d = 45; } else { dir = 1; d = 700; } } tm = setTimeout(step, d); }
    tx.textContent = S;
    new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && !run) { run = true; i = 0; dir = 1; step(); } else if (!e.isIntersecting && run) { run = false; clearTimeout(tm); tx.textContent = S; } }); }, { threshold: .4 }).observe(box);
  }
  function go() {
    var cands = document.querySelectorAll(".hash, .lvh, .st-hash, .f-hash, a b, a, b, span, em");
    [].forEach.call(cands, function (el) {
      if (!ok(el)) return;
      /* use the innermost element that holds the word */
      var inner = el; while (inner.children.length === 1 && (inner.children[0].textContent || "").trim().toLowerCase() === S) inner = inner.children[0];
      if (!ok(inner) || inner.dataset.htDone) return; inner.dataset.htDone = "1"; make(inner);
    });
  }
  function start() { setTimeout(go, 250); }
  if (document.readyState === "complete") start(); else addEventListener("load", start);
})();
