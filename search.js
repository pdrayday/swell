/* Lovely site search: a search button in the header that opens a search panel.
   Finds products and pages, and answers questions from the FAQ (loaded from faq.html). */
(function () {
  "use strict";
  var me = document.currentScript;
  var BASE = me ? me.src.replace(/search\.js(\?.*)?$/, "") : "";
  var u = function (p) { return BASE + p; };

  var SHAKER_COLORS = ["dusty rose", "candy pink", "powder blush", "cherry red", "tangerine", "golden yellow", "sage", "emerald", "turquoise", "royal blue", "midnight navy", "lilac", "deep plum", "light tan", "espresso", "pearl gray", "charcoal", "black"];
  var ITEMS = [
    { t: "Lovely Chocolate", d: "Like a chocolate milkshake. 15g, 30g or 45g protein.", url: "shop.html", img: "img/b_choc.webp?v=nb6", k: "shake chocolate cocoa milkshake flavor 30g 45g protein bottle" },
    { t: "Lovely Vanilla", d: "The everyday base. Great in coffee or a Ninja Creami.", url: "shop.html", img: "img/b_van.webp?v=nb6", k: "shake vanilla flavor coffee creami 30g 45g protein bottle" },
    { t: "Lovely Cookie Butter", d: "Spiced speculoos cookie butter in a sweet cream base.", url: "shop.html", img: "img/b_cbutter.webp?v=nb6", k: "shake cookie butter biscoff speculoos dessert flavor 30g 45g protein bottle" },
    { t: "Lovely Matcha", d: "The coffee-shop order with 30g protein. Natural caffeine from matcha.", url: "shop.html", img: "img/b_matcha.webp?v=nb6", k: "shake matcha green tea latte flavor caffeine 30g 45g protein bottle" },
    { t: "Lovely Peanut Butter", d: "Salty-sweet, like a peanut butter milkshake. Contains peanuts.", url: "shop.html", img: "img/b_pb.webp?v=nb6", k: "shake peanut butter pb nut allergy flavor 30g 45g protein bottle" },
    { t: "Lovely 45g", d: "The bigger 14 oz bottle with 45g protein.", url: "shop.html", img: "img/b_choc.webp?v=nb6", k: "45g fifty big bigger coral bottle 14oz more protein bulk gym" },
    { t: "Build a box", d: "Mix flavors in a 12-pack or 24-pack. Subscribe and save, skip anytime.", url: "shop.html", k: "shop buy order box 24 pack 12 pack subscribe subscription price cost save delivery shipping" },
    { t: "Lovely Super Greens Gummies", d: "60-gummy tub or a 30-pack of 10 gummies each (300 total). Watermelon, Blue Raspberry or Sour Apple.", url: "products.html#super-greens-info", img: "img/supergreens-v4/watermelon.png?v=th1", gum: "greens", param: "greens", k: "pouch daily heart spirulina kale spinach broccoli mushrooms vitamin c" },
    { t: "Lovely Protein Gummies", d: "60-gummy tub or a 30-pack of 10 gummies each (300 total). 2 g of protein per gummy. Watermelon, Blue Raspberry or Sour Apple.", url: "products.html#protein-gummies-info", img: "img/gummies-satin/protein/watermelon.webp?v=th1", gum: "protein", param: "protein-gummies", k: "pouch daily heart whey fiber BCAAs" },
    { t: "Lovely Energy Gummies", d: "60-gummy tub or a 30-pack of 10 gummies each (300 total). 5 mg of caffeine per gummy. Watermelon, Blue Raspberry or Sour Apple.", url: "products.html#caffeine-info", img: "img/gummies-satin/energy-shot/watermelon.webp?v=th1", gum: "energy", param: "energy", k: "pouch daily shot heart L-carnitine L-theanine citicoline" },
    { t: "Lovely Creatine + Collagen Gummies", d: "60-gummy tub. 2 to 3 gummies a day, with 3 g creatine and 300 mg collagen peptides in each. Watermelon, Blue Raspberry or Sour Apple.", url: "products.html#gummies-info", img: "img/gummies/watermelon_sm.webp?v=wt3", gum: "creatine", param: "creatine-gummies", k: "daily heart chew jar" },
    { t: "Ninja Creami recipes", d: "Turn a Lovely into protein ice cream at home.", url: "products.html#creami", k: "ninja creami recipe ice cream homemade freeze pint milkshake sorbet" },
    { t: "Lovely Health + Hydration Gummies", d: "60-gummy tub or a 30-pack of 10 gummies each (300 total). Watermelon, Blue Raspberry or Sour Apple.", url: "products.html#hydration-info", img: "img/gummies-satin/hydration/watermelon.webp?v=th1", gum: "hydration", param: "hydration", k: "pouch daily heart electrolytes magnesium zinc vitamin C" },
    { t: "Lovely Mini", d: "Lovely Mini: a little 5 fl oz bottle with 15g protein, in all five flavors.", url: "shop.html?p=15", img: "img/mini/van_tile.webp?v=nb6", k: "mini small little bottle 15g 5 oz kids snack lunchbox vanilla chocolate peanut butter cookie butter matcha" },
    { t: "Lovely Protein Stick Packs", d: "30 sticks per bag with 15g, 30g or 45g protein each, in five flavors.", url: "products.html#protein-sticks", img: "img/protein-sticks/chocolate-front.webp?v=mist1", k: "15g 30g 45g protein powder sticks packets sachets chocolate vanilla matcha peanut butter cookie butter" },
    { t: "Lovely Shaker Bottle", d: "18 colors, outline or filled logo. $16.99 each or $39.99 for a matching 3-pack.", url: "products.html#shaker-info", img: "img/shakers/powder-blush-filled.webp?v=ws2", shaker: true, k: "shakers accessories protein satin solid outlined orange green grey three 3 pack trio " + SHAKER_COLORS.join(" ") },
    { t: "All products", d: "Protein milkshakes, gummies, drink mixes, protein stick packs and shaker bottles.", url: "products.html", k: "products everything catalog" },
    { t: "Lovely Pass", d: "One membership for your box and the Lovely fridge. Member prices and points.", url: "index.html#lovelypass", img: "img/shot_pass.webp?v=th1", k: "pass membership member points rewards free shake qr code app" },
    { t: "Lovely Nootropic Gummies", d: "60-gummy tub or a 30-pack of 10 gummies each (300 total). Watermelon, Blue Raspberry or Sour Apple.", url: "products.html#nootropic-info", img: "img/gummies-satin/nootropic/watermelon.webp?v=th1", gum: "nootropic", param: "nootropic", k: "pouch daily heart lion's mane lions mane cordyceps reishi maitake chaga coriolus mushrooms" },
    { t: "Lovely Creatine + Collagen Stick Packs", d: "30 powdered drink mix sticks. Watermelon, Blue Raspberry or Sour Apple.", url: "products.html#gummies-info", img: "img/drink-sticks/creatine-watermelon.webp?v=ck2", sticks: true, param: "creatine-gummies", k: "powder water bag packets monohydrate peptides" },
    { t: "Lovely Super Greens Stick Packs", d: "30 powdered drink mix sticks. Watermelon, Blue Raspberry or Sour Apple.", url: "products.html#super-greens-info", img: "img/drink-sticks/greens-watermelon.webp", sticks: true, param: "greens", k: "powder water bag packets spirulina kale spinach broccoli mushrooms vitamin c" },
    { t: "Lovely Health + Hydration Stick Packs", d: "30 powdered drink mix sticks. Watermelon, Blue Raspberry or Sour Apple.", url: "products.html#hydration-info", img: "img/drink-sticks/hydration-watermelon.webp", sticks: true, param: "hydration", k: "powder water bag packets electrolytes magnesium zinc vitamin c" },
    { t: "Find a Lovely fridge", d: "Grab a cold Lovely at studios, gyms and campuses.", url: "index.html#find", img: "img/shot_map.webp?v=th1", k: "fridge find near me location map store where buy cold studio gym campus" },
    { t: "Stock Lovely at your studio", d: "Own a studio or gym? Get a Lovely fridge.", url: "index.html#host", k: "studio owner gym host fridge wholesale stock business partner" },
    { t: "Become an affiliate", d: "Creators and instructors earn commission.", url: "affiliate.html", k: "affiliate ambassador creator influencer commission earn partner code" },
    { t: "About Lovely", d: "Why we made the shake you actually want to drink.", url: "about.html", k: "about story founder company brand who" },
    { t: "FAQ", d: "Ingredients, shipping, subscriptions and more.", url: "faq.html", k: "faq questions help support contact" },
    { t: "Blog", d: "Protein, recipes and more.", url: "blog.html", k: "blog articles read" },
    { t: "Your account", d: "Subscriptions, payment, points and fridge history.", url: "account.html", k: "account login sign in profile subscription manage cancel skip" },
    { t: "Your cart", d: "See what's in your box.", url: "cart.html", k: "cart checkout bag" }
  ];

  var STOP = "a an the is are am do does did can could would should will i im i'm me my you your it its of to in on for and or with what how why when where which who this that there be have has any about lovely".split(" ");
  var SYN = { cost: "price", costs: "price", expensive: "price", cheap: "price", pricing: "price", dollars: "price",
    sweet: "sweetened", sweetener: "sweetened", sweeteners: "sweetened", sugars: "sugar", sugary: "sugar",
    dairy: "lactose", milk: "lactose", bloat: "lactose", bloating: "lactose", vegan: "lactose",
    ship: "shipping", shipped: "shipping", deliver: "shipping", delivery: "shipping",
    cals: "calories", calorie: "calories", kcal: "calories", proteins: "protein",
    flavour: "flavor", flavours: "flavors", taste: "flavor", tastes: "flavor",
    gummy: "gummies", pouches: "pouch",
    cancel: "subscription", subscribe: "subscription", skip: "subscription", pause: "subscription",
    pregnant: "pregnancy", nursing: "pregnancy", breastfeeding: "pregnancy",
    nut: "peanut", nuts: "peanut", allergy: "allergen", allergies: "allergen",
    near: "fridge", location: "fridge", locations: "fridge" };

  function words(s) {
    return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9\s]/g, " ").split(/\s+/)
      .filter(function (w) { return w && STOP.indexOf(w) < 0; })
      .map(function (w) { return SYN[w] || w; });
  }
  function has(hay, w) { var a = (" " + hay + " "), b = w.replace(/s$/, ""); return a.indexOf(" " + w + " ") >= 0 || a.indexOf(" " + b + " ") >= 0 || a.indexOf(" " + b + "s ") >= 0 || (w.length > 4 && a.indexOf(" " + w) >= 0); }
  function score(item, q) {
    var t = words(item.t).join(" "), b = words((item.k || "") + " " + item.d).join(" "), s = 0, hit = 0;
    q.forEach(function (w) {
      var x = 0;
      if (has(t, w)) x += 3;
      if (has(b, w)) x += 1;
      if (x) hit++;
      s += x;
    });
    return hit ? s * (hit / q.length) : 0;
  }

  // extra words people use for each FAQ question, so plain-language questions find the right answer
  var FAQ_K = [
    ["What is Lovely?", "protein grams calories nutrition healthy iron collagen"],
    ["What is Lovely 45g?", "45g protein more bigger coral gym"],
    ["Is Lovely lactose-free?", "lactose bloating stomach digest"],
    ["What else is in it", "vitamins iron collagen ingredients nutrition"],
    ["How much does it cost?", "price buy order single bottle box"],
    ["Is there a subscription discount?", "subscription save deal coupon"],
    ["How does reserving a box work?", "subscription order charged ship skip pause cancel"],
    ["Where are Lovely fridges?", "buy store near fridge"],
    ["Can I mix flavors", "box flavors mix shipping order"]
  ];
  var FAQ = null, faqLoading = null;
  function loadFaq() {
    if (FAQ) return null; if (faqLoading) return faqLoading;
    faqLoading = fetch(u("faq.html")).then(function (r) { return r.text(); }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, "text/html");
      FAQ = Array.prototype.map.call(doc.querySelectorAll(".acc details"), function (d) {
        var q = d.querySelector("summary"), a = d.querySelector(".ans");
        var t = q ? q.textContent.trim().replace(/\s+/g, " ") : "", k = ""; FAQ_K.forEach(function (x) { if (t.indexOf(x[0]) === 0) k = x[1]; });
        return { t: t, d: a ? a.textContent.trim().replace(/\s+/g, " ") : "", k: k, url: "faq.html" };
      }).filter(function (x) { return x.t; });
    }).catch(function () { FAQ = []; });
    return faqLoading;
  }

  var css = "" +
    ".srch-btn{display:grid;place-items:center;width:44px;height:44px;border:0;border-radius:50%;background:transparent;color:var(--fg,#da4d94);cursor:pointer;flex:none;-webkit-tap-highlight-color:transparent}" +
    ".srch-btn .sav{display:grid;place-items:center;width:38px;height:38px;border-radius:50%;background:var(--surface,#f8bed6);transition:transform .3s cubic-bezier(.34,1.56,.64,1)}" +
    ".srch-btn:active .sav{transform:scale(.9)}" +
    ".srch-btn.srch-m{display:none}" +
    "@media (max-width:1100px){.srch-btn.srch-m{display:grid}.srch-btn.srch-d{display:none}}" +
    ".srch-scrim{position:fixed;inset:0;z-index:95;background:rgba(21,8,13,.42);opacity:0;transition:opacity .25s}" +
    ".srch-open .srch-scrim{opacity:1}" +
    ".srch{position:fixed;z-index:96;left:50%;top:calc(14px + env(safe-area-inset-top,0px));width:min(680px,calc(100vw - 24px));max-height:calc(100dvh - 28px - env(safe-area-inset-top,0px));display:flex;flex-direction:column;background:var(--bg,#fbcbdf);border-radius:26px;box-shadow:0 30px 70px -20px rgba(38,12,23,.55);transform:translate(-50%,-14px) scale(.98);opacity:0;transition:transform .35s cubic-bezier(.22,1,.36,1),opacity .25s;overflow:hidden}" +
    ".srch-open .srch{transform:translate(-50%,0);opacity:1}" +
    ".srch-bar{display:flex;align-items:center;gap:10px;margin:12px;padding:0 8px 0 16px;height:56px;border-radius:999px;background:#fff;color:#da4d94;flex:none}" +
    ".srch-bar svg{flex:none;opacity:.7}" +
    ".srch-bar input{flex:1;min-width:0;border:0;outline:none;background:none;font:500 17px/1.2 var(--body,system-ui);color:#da4d94}" +
    ".srch-bar input::placeholder{color:#e97db2}" +
    ".srch-x{border:0;background:var(--surface,#f8bed6);color:#da4d94;width:38px;height:38px;border-radius:50%;font-size:22px;line-height:1;cursor:pointer;flex:none}" +
    ".srch-body{overflow-y:auto;padding:0 12px 14px;overscroll-behavior:contain}" +
    ".srch-h{font:700 11.5px/1 var(--body,system-ui);letter-spacing:.12em;text-transform:uppercase;color:#da4d94!important;-webkit-text-fill-color:#da4d94!important;margin:14px 6px 8px}" +
    ".srch-chips{display:flex;flex-wrap:wrap;gap:6px;padding:0 4px}" +
    ".srch-chips button{border:0;border-radius:999px;padding:9px 13px;background:rgba(255,255,255,.55);color:#da4d94;font:600 13.5px/1 var(--body,system-ui);cursor:pointer}" +
    ".srch-ans{background:#fff;border-radius:18px;padding:16px 18px;color:#da4d94}" +
    ".srch-ans>b{display:block;font:700 18px/1.25 var(--display,Georgia,serif);color:#da4d94;margin-bottom:6px}" +
    ".srch-ans p{margin:0;font-size:15px;line-height:1.5;color:#da4d94}" +
    ".srch-ans a{display:inline-block;margin-top:8px;font:700 13.5px var(--body,system-ui);color:#da4d94}" +
    ".srch-list{display:grid;gap:6px}" +
    ".srch-it{display:grid;grid-template-columns:44px 1fr;gap:12px;align-items:center;padding:8px 10px;border-radius:16px;background:rgba(255,255,255,.55);text-decoration:none;color:#da4d94}" +
    ".srch-it:hover,.srch-it:focus-visible{background:#fff;outline:none}" +
    ".srch-it .ic{width:44px;height:44px;border-radius:12px;background:#fff;display:grid;place-items:center;overflow:hidden}" +
    ".srch-it .ic img{width:40px!important;height:40px!important;max-height:40px!important;object-fit:contain!important}" +
    ".srch-it .tx>b{display:block;font:700 15px/1.25 var(--body,system-ui)}" +
    ".srch-it .tx>span{display:block;font-size:13px;line-height:1.35;color:#da4d94}" +
    ".srch-faq{display:block;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.55);text-decoration:none;color:#da4d94}" +
    ".srch-faq:hover,.srch-faq:focus-visible{background:#fff;outline:none}" +
    ".srch-faq>b{display:block;font:700 14.5px/1.3 var(--body,system-ui)}" +
    ".srch-faq>span{display:block;font-size:13px;line-height:1.4;color:#da4d94;margin-top:3px}" +
    ".srch-bar input::-webkit-search-cancel-button{-webkit-appearance:none;display:none}" +
    ".srch-none{padding:14px 8px;color:#da4d94;font-size:15px}" +
    ".srch-none a{color:#da4d94;font-weight:700}" +
    "html.srch-lock,html.srch-lock body{overflow:hidden}" +
    "@media (max-width:560px){.srch{top:calc(8px + env(safe-area-inset-top,0px));width:calc(100vw - 16px);border-radius:22px}.srch-bar{margin:10px;height:52px}}" +
    "@media (prefers-reduced-motion:reduce){.srch,.srch-scrim{transition:none}}";

  var ICON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="10.8" cy="10.8" r="6.3"/><path d="M15.6 15.6 20 20"/></svg>';
  var SUGGEST = ["How much protein is in it?", "Is it lactose-free?", "What is it sweetened with?", "Creatine gummies", "Nootropic gummies", "Lovely Pass", "Find a fridge"];

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function cut(s, n) { return s.length > n ? s.slice(0, n).replace(/\s+\S*$/, "") + "…" : s; }

  var root, input, body, lastFocus;
  function build() {
    root = document.createElement("div");
    root.innerHTML = '<div class="srch-scrim" data-srch-close></div><div class="srch" role="dialog" aria-modal="true" aria-label="Search Lovely">' +
      '<form class="srch-bar" role="search">' + ICON + '<label class="sr" for="srch-q" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Search Lovely or ask a question</label>' +
      '<input id="srch-q" type="search" autocomplete="off" enterkeyhint="search" placeholder="Search products or ask a question">' +
      '<button type="button" class="srch-x" data-srch-close aria-label="Close search">&times;</button></form>' +
      '<div class="srch-body" aria-live="polite"></div></div>';
    root.hidden = true;
    document.body.appendChild(root);
    input = root.querySelector("input"); body = root.querySelector(".srch-body");
    root.addEventListener("click", function (e) {
      if (e.target.closest("[data-srch-close]")) { close(); return; }
      var c = e.target.closest("[data-q]"); if (c) { input.value = c.dataset.q; run(); input.focus(); }
    });
    root.querySelector("form").addEventListener("submit", function (e) { e.preventDefault(); var a = body.querySelector("a"); if (a && input.value.trim()) a.click(); });
    input.addEventListener("input", run);
    root.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { close(); return; }
      if (e.key === "Tab") {
        var f = root.querySelectorAll("input,button,a"); if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  function empty() {
    body.innerHTML = '<p class="srch-h">Try</p><div class="srch-chips">' + SUGGEST.map(function (s) { return '<button type="button" data-q="' + esc(s) + '">' + esc(s) + "</button>"; }).join("") + "</div>" +
      '<p class="srch-h">Popular</p><div class="srch-list">' + ITEMS.slice(7, 9).concat(ITEMS[6], ITEMS[12]).map(card).join("") + "</div>";
  }
  function card(it) {
    var thumb = it.img ? '<img src="' + esc(u(it.img)) + '" alt="" loading="lazy">' : ICON;
    if (it.trio) thumb = '<span class="shaker-photo shaker-trio" style="--shaker-image:url(' + esc(u(it.img)) + ')">' + thumb + '</span>';
    return '<a class="srch-it" href="' + esc(u(it.url)) + '"><span class="ic">' + thumb + "</span><span class=\"tx\"><b>" + esc(it.t) + "</b><span>" + esc(it.d) + "</span></span></a>";
  }

  // Keep search thumbnails and product links on the selected variant.
  function productResult(it, query) {
    if (it.shaker) {
      var text = " " + query + " ";
      var colors = SHAKER_COLORS.filter(function (c) { return text.indexOf(" " + c + " ") >= 0; });
      var trio = /\b(?:3|three|trio|3pack)\b/.test(query);
      var filled = !/\b(?:outline|outlined)\b/.test(query);
      var key = colors.length === 1 ? colors[0].replace(/ /g, "-") : "powder-blush";
      return Object.assign({}, it, {
        img: "img/shakers/" + key + (filled ? "-filled" : "") + ".webp?v=th1", trio: trio,
        url: "products.html?shaker=" + key + (trio ? "&pack=3" : "") + (filled ? "&logo=filled" : "&logo=outline") + "#shaker-info"
      });
    }
    if (!it.gum && !it.sticks) return it;
    var pouch = it.gum && it.gum !== "creatine" && /\b(?:pouch|bags?|packs?|300|10 (?:gummies|count|ct))\b/.test(query);
    var matches = query.match(/\b(?:watermelon|blue raspberry|sour apple)\b/g) || [];
    if (!it.sticks && !pouch && matches.length !== 1) return it;
    var flavor = matches.length === 1 ? matches[0].replace(" ", "-") : "watermelon";
    var img;
    if (pouch) {
      img = "img/pouches/" + it.gum + "-" + flavor + ".webp?v=th1";
    } else {
      var shortName = { "blue-raspberry": "blue", "sour-apple": "apple" };
      img = it.img.replace("watermelon", it.gum === "creatine" && shortName[flavor] || flavor);
    }
    var params = it.param + "=" + flavor + (it.sticks ? "&package=sticks" : pouch ? "&package=pouch" : "");
    return Object.assign({}, it, { img: img, url: it.url.replace("#", "?" + params + "#") });
  }

  function run() {
    var raw = input.value.trim();
    if (!raw) { empty(); return; }
    var q = words(raw); if (!q.length) q = [raw.toLowerCase()];
    var prods = ITEMS.map(function (it) { return { it: it, s: score(it, q) }; }).filter(function (x) { return x.s > 0; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 5);
    var faqs = (FAQ || []).map(function (it) { var s = score(it, q); return { it: it, s: s }; }).filter(function (x) { return x.s > 0.9; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 4);
    // "how much protein" should answer with the basics (30g / 45g), not the vitamins question
    if (/protein/i.test(raw) && /(how much|how many|grams|\bg\b)/i.test(raw) && FAQ) {
      var basics = FAQ.filter(function (f) { return f.t.indexOf("What is Lovely?") === 0; })[0];
      if (basics) faqs = [{ it: basics, s: 99 }].concat(faqs.filter(function (x) { return x.it !== basics; }));
    }
    var looksLikeQuestion = /\?$|^(how|what|is|are|does|do|can|why|when|where|which|who|will|should)\b/i.test(raw) || q.length >= 3;
    var html = "";
    if (faqs.length && (looksLikeQuestion || faqs[0].s >= (prods[0] ? prods[0].s : 0))) {
      var top = faqs[0].it;
      html += '<p class="srch-h">Answer</p><div class="srch-ans"><b>' + esc(top.t) + "</b><p>" + esc(cut(top.d, 420)) + '</p><a href="' + esc(u("faq.html")) + '">More in the FAQ →</a></div>';
      faqs = faqs.slice(1);
    }
    if (prods.length) html += '<p class="srch-h">Products and pages</p><div class="srch-list">' + prods.map(function (x) { return card(productResult(x.it, q.join(" "))); }).join("") + "</div>";
    if (faqs.length) html += '<p class="srch-h">Related questions</p><div class="srch-list">' + faqs.map(function (x) { return '<a class="srch-faq" href="' + esc(u("faq.html")) + '"><b>' + esc(x.it.t) + "</b><span>" + esc(cut(x.it.d, 140)) + "</span></a>"; }).join("") + "</div>";
    if (!html) html = FAQ ? '<p class="srch-none">Nothing found for "' + esc(raw) + '". Try another word, or browse the <a href="' + esc(u("faq.html")) + '">FAQ</a>.</p>' : '<p class="srch-none">Searching…</p>';
    body.innerHTML = html;
  }

  function open() {
    if (!root) build();
    lastFocus = document.activeElement;
    root.hidden = false;
    document.documentElement.classList.add("srch-lock");
    requestAnimationFrame(function () { root.classList.add("srch-open"); });
    input.value = ""; empty();
    setTimeout(function () { input.focus(); }, 30);
    var p = loadFaq(); if (p) p.then(function () { if (input.value.trim()) run(); });
  }
  function close() {
    if (!root || root.hidden) return;
    root.classList.remove("srch-open");
    document.documentElement.classList.remove("srch-lock");
    setTimeout(function () { root.hidden = true; }, 260);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function makeBtn(cls) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "srch-btn press " + cls; b.setAttribute("aria-label", "Search");
    b.innerHTML = '<span class="sav" aria-hidden="true">' + ICON + "</span>";
    b.addEventListener("click", open);
    return b;
  }
  function addButton() {
    if (!document.getElementById("srch-css")) { var st = document.createElement("style"); st.id = "srch-css"; st.textContent = css; document.head.appendChild(st); }
    document.querySelectorAll("header.top").forEach(function (h) {
      if (h.querySelector(".srch-btn")) return;
      var r = h.querySelector(".right"); if (!r) return;
      r.insertBefore(makeBtn("srch-d"), r.firstChild);
      var bg = h.querySelector(".burger");
      if (bg) bg.parentNode.insertBefore(makeBtn("srch-m"), bg.nextSibling);
    });
  }
  document.addEventListener("keydown", function (e) {
    var t = e.target, typing = t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName));
    if (!typing && (e.key === "/" || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k"))) { e.preventDefault(); open(); }
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addButton); else addButton();
  window.LovelySearch = { open: open, close: close };
})();
