/* Lovely cart: slide-out drawer + cart page (localStorage "swell-cart") */
(function () {
  var P = document.documentElement.getAttribute("data-prefix") || "", NM = { choc: "Chocolate", van: "Vanilla", matcha: "Matcha", cbutter: "Cookie Butter", pb: "Peanut Butter" };
  /* Prices for everything in a cart. Saved carts are brought up to these, so an old cart never shows an old price. */
  var STICKS = { 30: 111.99, 45: 142.99 };
  var DRINK_STICKS = { "Creatine + Collagen": 30, "Super Greens": 34.99, "Health + Hydration": 34.99 };
  var TUBS = { "Creatine + Collagen": 54.99, "Super Greens": 24.99, "Energy": 24.99, "Protein": 29.99, "Health + Hydration": 24.99, "Nootropic": 24.99 };
  var PACKS = { "Super Greens": 79.99, "Energy": 79.99, "Protein": 119.99, "Health + Hydration": 79.99, "Nootropic": 84.99 };
  var BAG_LABEL = "30-pack of 10";
  function gummyImage(src) {
    if (typeof src !== "string") return src;
    var image = src.split("?")[0];
    if (/^img\/(?:pouches\/[\w-]+|gummies-satin\/[\w-]+\/[\w-]+|gummies\/(?:watermelon|blue|apple)(?:_sm|_tile)?)\.webp$/.test(image) ||
        /^img\/supergreens-v4\/[\w-]+\.png$/.test(image)) return image + "?v=gf5";
    return src;
  }
  function reprice(item) {
    var d = String(item.detail || ""), n = String(item.name || ""), m;
    // Normalize saved bag names before selecting the bag or tub price.
    d = item.detail = d.replace(/^Container\b/, "Tub")
      .replace(/\b30 (?:travel )?packs of 10 gummies \u00b7 300 gummies(?: per bag)?\b/, BAG_LABEL + " \u00b7 300 gummies")
      .replace(/\b30(?:-pack bag| travel packs)\b/, BAG_LABEL);
    if (item.was) item.was.detail = String(item.was.detail || "").replace(/^Container\b/, "Tub");
    if (/Protein Stick Packs$/.test(n)) { m = /(30|45)g/.exec(n + " " + d); item.price = STICKS[m ? m[1] : /protein-sticks\/45\//.test(item.img) ? 45 : 30]; }
    else if ((m = /^Lovely (.+) Stick Packs$/.exec(n)) && Object.hasOwn(DRINK_STICKS, m[1])) item.price = DRINK_STICKS[m[1]];
    else if ((m = /^Lovely (.+) Gummies$/.exec(n))) { var t = d.includes(BAG_LABEL) ? PACKS[m[1]] : TUBS[m[1]]; if (t) item.price = t; if (item.was && TUBS[m[1]]) item.was.price = TUBS[m[1]]; }
  }
  var hadCreatineBag = false, hadSinglePouch = false, hadPetalPink = false, hadPowderTub = false, hadMiniSticks = false;
  // Never turn a saved single into a full bag at a higher price.
  function get() {
    hadCreatineBag = hadSinglePouch = hadPetalPink = hadPowderTub = hadMiniSticks = false;
    try {
      var cart = JSON.parse(localStorage.getItem("swell-cart")) || [];
      cart = cart.filter(function (b) {
        if (b && b.type === "pods") return false;
        // Retire discontinued powder tubs without substituting a different package.
        if (isItem(b) && /^Lovely (Creatine \+ Collagen|Super Greens) Powder$/.test(b.name)) {
          hadPowderTub = true;
          return false;
        }
        // Retire 15g stick packs without swapping in another size.
        if (isItem(b) && /Protein Stick Packs$/.test(b.name) && (/\b15g\b/.test(b.name) || /^img\/protein-sticks\/15\//.test(b.img))) {
          hadMiniSticks = true;
          return false;
        }
        // Retire old creatine bags without changing a saved order into a different item.
        if (isItem(b) && (/^img\/pouches\/creatine-/.test(b.img) ||
            (/creatine.*gummies/i.test(b.name) && /\b(?:pouch|bag|30[ -]packs?|300 gummies)\b/i.test(b.detail)))) {
          hadCreatineBag = true;
          return false;
        }
        if (isItem(b) && b.img === "img/shakers/petal-pink.webp") {
          hadPetalPink = true;
          return false;
        }
        if (isItem(b) && /^img\/pouches\//.test(b.img) && /\bpouch\s*·\s*10 gummies\b/i.test(b.detail)) {
          hadSinglePouch = true;
          return false;
        }
        return true;
      });
      cart.forEach(function (item) {
        if (!isItem(item)) return;
        if (item.name === "Lovely Energy Shot Gummies") item.name = "Lovely Energy Gummies";
        if (item.name === "Lovely Nootropic Mushroom Gummies") item.name = "Lovely Nootropic Gummies";
        reprice(item);
        if (typeof item.img !== "string") return;
        var image = item.img.split("?")[0];
        if (/^img\/protein-sticks\/(?:45\/)?[\w-]+-front\.webp$/.test(image)) item.img = image + "?v=fe1";
        if (image.startsWith("img/shakers/") && +item.price === 34.99 && /^3-pack\b/.test(item.detail || "")) item.price = 39.99;
        if (image.startsWith("img/shakers/") && (+item.price === 25 || +item.price === 14.99)) {
          item.price = 16.99;
          if (!/^1 bottle/.test(item.detail)) item.detail = "1 bottle · " + item.detail;
        }
        item.img = gummyImage(item.img);
        if (item.was && item.was.img) item.was.img = gummyImage(item.was.img);
      });
      return cart;
    } catch (e) { return []; }
  }
  function put(c) { try { localStorage.setItem("swell-cart", JSON.stringify(c)); } catch (e) {} paint(); }
  function w(k) { return /~50$/.test(k); } function mk(k) { return /~15$/.test(k); } function bk(k) { return k.replace(/~(15|50)$/, ""); }
  function isItem(b) { return b && b.type === "item"; }
  function isPod(b) { return b && (b.type === "pods" || b.type === "item"); }
  function counts(b) { var a = 0, z = 0, m = 0; for (var k in (b.items || {})) { if (w(k)) z += b.items[k]; else if (mk(k)) m += b.items[k]; else a += b.items[k]; } return [a, z, m]; }
  function canSub(b) { return isItem(b) && !!b.subOk && +b.price > 0; }
  function priceAs(b, sub) { if (isItem(b)) { var ip = Math.max(0, +b.price || 0); return sub && canSub(b) ? Math.round(ip * 75) / 100 : ip; } if (isPod(b)) return b.size === 30 ? 49.99 : 29.99; var c = counts(b), t12 = b.size !== 24, t = Math.round((c[0] * (sub ? (t12 ? 4.85 : 99.6 / 24) : 5.1) + c[1] * (sub ? (t12 ? 5.75 : 4.99) : 7.25) + c[2] * (sub ? (t12 ? 4.15 : 3.45) : 4.65)) * 100) / 100; if (!sub && Math.abs(t - Math.round(t)) < 0.001) t -= 0.01; return Math.round(t * 100) / 100; }
  function price(b) { return priceAs(b, b.sub); }
  /* gummies: subscribed packages ship free; one-time gummies share one flat charge per order (added in totals) */
  function shipAs(b, size, sub) { if (isItem(b)) return 0; if (isPod(b)) return size === 30 ? 0 : 7.99; return size === 24 ? 0 : 9.99; }
  function ship(b) { return shipAs(b, b.size, b.sub); }
  function money(v) { return "$" + v.toFixed(2); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]; }); }
  function title(b) { if (isItem(b)) return esc(String(b.name || "Lovely").replace(/^Lovely\s+(?=\S)/, "")); if (isPod(b)) return "Protein Pods · " + b.size + " pods"; var c = counts(b), g = [c[2] ? "15g" : "", c[0] ? "30g" : "", c[1] ? "45g" : ""].filter(Boolean); return b.size + " bottles · " + (g.length > 1 ? g.join(" + ") + " mix" : c[2] ? "15g" : c[1] ? "45g" : "30g"); }
  function mix(b) { if (isItem(b)) return String(b.detail || ""); if (isPod(b)) return NM[b.flavor] || "Vanilla"; return Object.keys(b.items || {}).filter(function (k) { return b.items[k]; }).map(function (k) { return NM[bk(k)] + " × " + b.items[k]; }).join(", "); }
  function pics(b) {
    if (isItem(b) && /^img\/shakers\/[a-z-]+\.webp(\?v=\w+)?$/.test(b.img) && /^3-pack\b/.test(b.detail)) {
      var src = P + b.img;
      return '<span class="shaker-photo shaker-trio" style="--shaker-image:url(' + src + ')"><img class="pk" src="' + src + '" alt=""></span>';
    }
    if (isItem(b)) return /^img\/[\w\/.\-]+(\?v=[\w.]+)?$/.test(b.img || "") ? '<img class="pk" src="' + P + String(b.img).replace(/^(img\/gummies\/\w+)_(?:tile|sm)(\.webp)/, "$1$2") + '" alt="">' : ""; if (isPod(b)) { var names = {van:"vanilla",choc:"chocolate",cbutter:"cookie-butter",matcha:"matcha",pb:"peanut-butter"}; return '<img class="pk" src="' + P + 'img/pods15/' + (names[b.flavor] || "vanilla") + '-' + (b.size === 30 ? 30 : 15) + '.webp?v=nb6" alt="">'; } var ks = Object.keys(b.items || {}).filter(function (k) { return b.items[k]; }); if (ks.length === 1) return '<img class="pk" src="' + P + "img/pk_" + (w(ks[0]) ? "50_" : mk(ks[0]) ? "15_" : "30_") + bk(ks[0]) + (b.size === 24 ? '_two.webp?v=nb6' : '.webp?v=nb6') + '" alt="">'; var wrap = mk(ks[0]) ? '_15' : w(ks[0]) ? '_45' : ''; return '<img class="pk" src="' + P + (b.size === 24 ? 'img/pk_mix_two' : 'img/pk_mix_both') + wrap + '.webp?v=nb6' + '" alt="">'; }
  function totals(c) { var s = 0, h = 0, n = 0, save = 0; c.forEach(function (b) { s += price(b) * b.qty; h += ship(b) * b.qty; n += b.qty; if (b.sub && !isPod(b)) save += (priceAs(b, false) - price(b) + shipAs(b, b.size, false) - ship(b)) * b.qty; if (b.sub && canSub(b)) save += (priceAs(b, false) - price(b)) * b.qty; }); if (c.some(function (b) { return isItem(b) && +b.price > 0 && !(b.sub && canSub(b)); })) h += 7.99; return { sub: s, ship: h, total: s + h, n: n, save: save, hasBoxes: c.some(function (b) { return !isPod(b); }), hasPods: c.some(isPod), pending: c.some(function (b) { return isItem(b) && !price(b); }) }; }
  function planCtl(b, i) {
    var one = priceAs(b, false), sub = priceAs(b, true), pct = Math.round((1 - sub / one) * 100);
    return '<div class="cplan" role="group" aria-label="How often">' +
      '<button type="button" data-cplan="' + i + '" data-v="sub" aria-pressed="' + !!b.sub + '"><b>Subscribe</b><small>' + money(sub) + " · save " + pct + "%</small></button>" +
      '<button type="button" data-cplan="' + i + '" data-v="one" aria-pressed="' + !b.sub + '"><b>One time</b><small>' + money(one) + "</small></button></div>" +
      (b.sub ? '<label class="cevery">Delivers every <select data-cevery="' + i + '">' + [2, 4, 6, 8].map(function (n) { return '<option value="' + n + '"' + ((b.every || 4) === n ? " selected" : "") + ">" + n + " weeks</option>"; }).join("") + "</select></label>" : "");
  }
  /* gummy containers that subscribe as the 30-pack bag (only bags clear 3x LTV:CAC for these) */
  var BAGS = { "Super Greens": ["greens", 79.99], "Energy": ["energy", 79.99], "Protein": ["protein", 119.99], "Health + Hydration": ["hydration", 79.99], "Nootropic": ["nootropic", 84.99] };
  function bagOf(b) { if (!isItem(b) || b.subOk || !/^Tub\b/.test(b.detail || "")) return null; var m = /^Lovely (.+) Gummies$/.exec(b.name || ""); return m && BAGS[m[1]] ? BAGS[m[1]] : null; }
  function toBag(b) { var g = bagOf(b); if (!g) return; var fl = String(b.detail).split(" \u00b7 ").pop(); b.was = { price: b.price, detail: b.detail, img: b.img }; b.price = g[1]; b.detail = BAG_LABEL + " \u00b7 " + fl; b.img = "img/pouches/" + g[0] + "-" + fl.toLowerCase().replace(/\s+/g, "-") + ".webp?v=th1"; b.subOk = true; }
  function bagCtl(b, i) { var g = bagOf(b), sub = Math.round(g[1] * 75) / 100;
    return '<div class="cplan" role="group" aria-label="How often"><button type="button" data-cplan="' + i + '" data-v="sub" aria-pressed="false"><b>Subscribe</b><small>' + BAG_LABEL + ' \u00b7 ' + money(sub) + ' \u00b7 save 25%</small></button><button type="button" data-cplan="' + i + '" data-v="one" aria-pressed="true"><b>One time</b><small>' + money(+b.price) + '</small></button></div>'; }
  function line(b, i) { if (isItem(b)) return '<li class="cline cart-item"><div class="cimg">' + pics(b) + '</div><div class="cinfo"><b>' + title(b) + '</b><span>' + esc(mix(b)) + '</span>' + (canSub(b) ? planCtl(b, i) : bagOf(b) ? bagCtl(b, i) : '') + '<div class="cqty"><button type="button" data-cdec="' + i + '" aria-label="One fewer">\u2212</button><output>' + b.qty + '</output><button type="button" data-cinc="' + i + '" aria-label="One more">+</button><button type="button" class="crm" data-crm="' + i + '">Remove</button></div></div><b class="cprice">' + (+b.price > 0 ? money(price(b) * b.qty) : "Price at launch") + '</b></li>'; if (isPod(b)) return '<li class="cline"><div class="cimg">' + pics(b) + '</div><div class="cinfo"><b>' + title(b) + '</b><span>' + esc(mix(b)) + ' · 15g protein per pod</span><div class="cqty"><button type="button" data-cdec="' + i + '" aria-label="One fewer bag">−</button><output>' + b.qty + '</output><button type="button" data-cinc="' + i + '" aria-label="One more bag">+</button><a class="crm" href="' + P + 'products.html?pack=' + b.size + '&amp;flavor=' + encodeURIComponent(b.flavor) + '#pods-info">Edit flavor or size</a><button type="button" class="crm" data-crm="' + i + '">Remove</button></div></div><b class="cprice">' + money(price(b) * b.qty) + '</b></li>'; return '<li class="cline"><div class="cimg">' + pics(b) + '</div><div class="cinfo"><b>' + title(b) + "</b><span>" + mix(b) + "</span>" + planCtl(b, i) +
    '<div class="cqty"><button type="button" data-cdec="' + i + '" aria-label="One fewer box">−</button><output>' + b.qty + '</output><button type="button" data-cinc="' + i + '" aria-label="One more box">+</button><a class="crm" href="' + P + 'shop.html#build">Edit flavors</a><button type="button" class="crm" data-crm="' + i + '">Remove</button></div></div><b class="cprice">' + money(price(b) * b.qty) + "</b></li>"; }
  /* reward bar: free shipping + double points on 24-bottle boxes */
  function reward(c) {
    var bottles = c.filter(function (b) { return !isPod(b); }); if (!bottles.length) return "";
    var small = c.map(function (b, i) { return !isPod(b) && b.size === 12 ? i : -1; }).filter(function (i) { return i > -1; });
    if (!small.length) return c.some(isPod) ? '<div class="creward done"><p><b>24-bottle boxes</b> include free shipping and double points.</p></div>' : '<div class="creward done"><p><b>Free shipping unlocked</b> and double points on every box.</p><div class="cbar"><i style="width:100%"></i></div></div>';
    var b = c[small[0]], save = ship(b);
    return '<div class="creward"><p>Make it a 24 for <b>free shipping</b>' + (save ? " (save " + money(save) + ")" : "") + ' and <b>double points</b>.</p><div class="cbar"><i style="width:50%"></i><span>12 of 24</span></div><button type="button" class="cup" data-cup="' + small[0] + '">Upgrade to 24 bottles · same mix, doubled</button></div>';
  }
  function trust(c) { return c.some(isPod) ? '<ul class="ctrust"><li>Demo checkout · no payment collected</li>' + (c.some(function (b) { return !isPod(b); }) ? '<li>Skip, swap or pause bottle subscriptions anytime</li><li>Free shaker with your first box</li>' : '') + '</ul>' : '<ul class="ctrust"><li>No charge until your box ships</li><li>Skip, swap or pause anytime</li><li>Free shaker with your first box</li></ul>'; }
  /* The first-box and points gifts have independent color and logo selections. */
  var SHK = [["powder-blush","Powder Blush","#edb5ce"],["dusty-rose","Dusty Rose","#d96fa1"],["candy-pink","Candy Pink","#fca6d2"],["cherry-red","Cherry Red","#cc382e"],["tangerine","Tangerine","#f86b13"],["golden-yellow","Golden Yellow","#dba12e"],["sage","Sage","#96b193"],["emerald","Emerald","#018864"],["turquoise","Turquoise","#2fd5d6"],["royal-blue","Royal Blue","#3376e9"],["midnight-navy","Midnight Navy","#142a5a"],["lilac","Lilac","#bba3dd"],["deep-plum","Deep Plum","#6b2351"],["light-tan","Light Tan","#dcbc9b"],["espresso","Espresso","#5b2e25"],["pearl-gray","Pearl Gray","#d5d8e2"],["charcoal","Charcoal","#54565e"],["black","Black","#101114"]], FS_KEY = "lovely-free-shaker", PTS_FOR_SHAKER = 100;
  function fs(v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(FS_KEY)) || {}; localStorage.setItem(FS_KEY, JSON.stringify(v)); } catch (e) { return {}; } }
  function shk(key) { return SHK.filter(function (x) { return x[0] === key; })[0] || SHK[0]; }
  function giftShaker(kind, state) {
    var col = shk(state[kind]), filled = state[kind + "Logo"] !== "outline";
    return {
      key: col[0], color: col[1], hex: col[2], logo: filled ? "filled" : "outline",
      label: col[1] + (filled ? " · Filled logo" : " · Outline logo"),
      src: P + "img/shakers/" + col[0] + (filled ? "-filled" : "") + ".webp?v=th1"
    };
  }
  function giftOrder(kind, state, why) {
    var gift = giftShaker(kind, state);
    return { item: "Lovely Shaker Bottle", color: gift.color, logo: gift.logo, why: why };
  }
  function memberPts() { try { var m = JSON.parse(localStorage.getItem("swell-member")); return (m && m.points) || 0; } catch (e) { return 0; } }
  function freeCard(kind, label, sub) { var gift = giftShaker(kind, fs());
    return '<div class="cfree"><button type="button" class="cfree-pic" data-cshk="' + kind + '" aria-label="Choose your free shaker color and logo"><img src="' + gift.src + '" alt=""></button><div class="cfree-t"><b>' + label + ' <em>Free</em></b><span>' + sub + '</span><span>' + gift.label + '</span><button type="button" class="cfree-btn" data-cshk="' + kind + '"><i style="background:' + gift.hex + '"></i>Change color or logo</button></div></div>'; }
  function freeShaker(t) { var st = fs(), pts = memberPts(), can = pts >= PTS_FOR_SHAKER, out = "";
    if (t.hasBoxes) out += freeCard("box", "Free shaker bottle", "Comes with your first box");
    if (st.redeem && can) out += freeCard("pts", "Free shaker bottle", "For " + PTS_FOR_SHAKER + " of your " + pts + " points") + '<button type="button" class="cfree-undo" data-cshk-redeem="0">Keep my points instead</button>';
    else if (can) out += '<div class="cfree cfree-offer"><div class="cfree-t"><b>You have ' + pts + ' points</b><span>Use ' + PTS_FOR_SHAKER + ' for a free shaker bottle in any color.</span></div><button type="button" class="cfree-add" data-cshk-redeem="1">Get my free shaker</button></div>';
    return out ? '<div class="cfreewrap">' + out + '</div>' : ""; }
  function sum(t) {
    // A pouch has no confirmed price. Never present an unpriced reservation as free.
    if (t.pending && !t.total) return '<div class="csum"><div class="ctot"><span>Total</span><b>Price at launch</b></div></div>';
    var st = fs();
    return '<div class="csum"><div><span>Subtotal</span><b>' + money(t.sub) + "</b></div><div><span>Shipping</span><b>" + (t.ship ? money(t.ship) : "Free") + "</b></div>" +
    (t.hasBoxes ? '<div class="cgift"><span>Shaker bottle <em>first box · ' + giftShaker("box", st).label + '</em></span><b>Free</b></div>' : '') + (st.redeem && memberPts() >= PTS_FOR_SHAKER ? '<div class="cgift"><span>Shaker bottle <em>' + PTS_FOR_SHAKER + ' points · ' + giftShaker("pts", st).label + '</em></span><b>Free</b></div>' : '') +
    (t.save > 0.004 ? '<div class="csave"><span>Subscribe savings</span><b>−' + money(t.save) + "</b></div>" : "") +
    '<div class="ctot"><span>Total</span><b>' + money(t.total) + "</b></div>" + (t.pending ? '<p class="small">Items priced at launch are excluded from this total.</p>' : "") + '<div class="cgive"><svg class="rib" viewBox="0 0 40 56" width="14" height="20" aria-hidden="true" focusable="false"><defs><linearGradient id="rbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7b1cb"/><stop offset=".55" stop-color="#ee8bba"/><stop offset="1" stop-color="#dd679d"/></linearGradient></defs><path fill="url(#rbg)" d="M20 3c-6.2 0-10.4 4.6-10.4 10.2 0 4.6 2.6 9.3 6 14.1L4.2 49.6l6.8 3.4L20 35.4l9 17.6 6.8-3.4-11.4-22.3c3.4-4.8 6-9.5 6-14.1C30.4 7.6 26.2 3 20 3zm0 6.2c2.6 0 4.3 1.9 4.3 4.4 0 2.8-1.7 6.1-4.3 9.9-2.6-3.8-4.3-7.1-4.3-9.9 0-2.5 1.7-4.4 4.3-4.4z"/><path fill="#fff" opacity=".35" d="M14.6 11.5c.6-3.2 2.9-5.4 5.4-5.6-1.8.9-3.3 3-3.6 5.6z"/></svg><span>' + money(t.total * 0.05) + ' of this order funds breast cancer research</span></div></div>'; }
  var STARTERS = [
    { k: "choc", t: "Chocolate", s: "12 bottles · the best seller", items: { choc: 12 }, size: 12 },
    { k: "van", t: "All five flavors", s: "24 bottles · free shipping", items: { choc: 5, van: 5, matcha: 5, cbutter: 4, pb: 5 }, size: 24 },
    { k: "matcha", t: "Matcha", s: "12 bottles · new", items: { matcha: 12 }, size: 12 } ];
  function empty() { return '<div class="cempty"><p class="cempty-h">Your cart is empty.</p><p>Start with a favorite, or build your own.</p><ul class="cstart">' +
    STARTERS.map(function (s, i) { return '<li><img src="' + P + "img/b_" + s.k + '.webp?v=nb6" alt=""><div><b>' + s.t + "</b><small>" + s.s + '</small></div><button type="button" class="btn sm" data-cstart="' + i + '">Add</button></li>'; }).join("") +
    '</ul><a class="btn alt" href="' + P + 'shop.html#build">Build your own box</a></div>'; }
  var sc = document.createElement("div"), dr = document.createElement("aside");
  sc.className = "cscrim"; dr.className = "cdrawer"; dr.id = "cdrawer"; dr.setAttribute("aria-label", "Your cart"); dr.setAttribute("aria-hidden", "true"); dr.setAttribute("inert", "");
  document.body.appendChild(sc); document.body.appendChild(dr);
  /* cart thumbnails: the photos are large, so the browser's one-step shrink looks soft; redraw each one at its on-screen size in halving steps */
  var HQ = {};
  function hqOne(im) {
    var src = im.getAttribute("src") || ""; if (!src || /^data:/.test(src) || im.dataset.hqFor === src) return;
    if (!im.complete || !im.naturalWidth) { im.addEventListener("load", function () { hqOne(im); }, { once: true }); return; }
    var w = im.clientWidth, h = im.clientHeight; if (!w || !h) return;
    var d = Math.min(3, window.devicePixelRatio || 1), tw = Math.round(w * d), th = Math.round(h * d), key = src + "|" + tw + "x" + th;
    if (HQ[key]) { im.src = HQ[key]; im.dataset.hqFor = HQ[key]; return; }
    try {
      var nw = im.naturalWidth, nh = im.naturalHeight, fit = getComputedStyle(im).objectFit, sx = 0, sy = 0, sw = nw, sh = nh, dw = tw, dh = th, ox = 0, oy = 0;
      if (fit === "cover") { var k = Math.max(tw / nw, th / nh); sw = tw / k; sh = th / k; sx = (nw - sw) / 2; sy = (nh - sh) / 2; }
      else if (fit === "contain") { var k2 = Math.min(tw / nw, th / nh); dw = Math.round(nw * k2); dh = Math.round(nh * k2); ox = (tw - dw) / 2; oy = (th - dh) / 2; }
      var cur = document.createElement("canvas"), cw = Math.round(sw), ch = Math.round(sh); cur.width = cw; cur.height = ch;
      var x = cur.getContext("2d"); x.drawImage(im, sx, sy, sw, sh, 0, 0, cw, ch);
      while (cw / 2 > dw * 1.4) { var nx = document.createElement("canvas"); nx.width = Math.round(cw / 2); nx.height = Math.round(ch / 2); var g = nx.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(cur, 0, 0, nx.width, nx.height); cur = nx; cw = nx.width; ch = nx.height; }
      var out = document.createElement("canvas"); out.width = tw; out.height = th; var o = out.getContext("2d"); o.imageSmoothingQuality = "high"; o.drawImage(cur, 0, 0, cw, ch, ox, oy, dw, dh);
      var url = out.toDataURL("image/webp", .92); HQ[key] = url; im.src = url; im.dataset.hqFor = url;
    } catch (e) {}
  }
  function hq() { requestAnimationFrame(function () { document.querySelectorAll(".cdrawer .cimg img, #cartpage .cimg img, .cfree-pic img").forEach(hqOne); }); }
  function paint() { paint0(); hq(); }
  function paint0() { var c = get(), t = totals(c);
    var notice = hadSinglePouch ? '<p class="pack-notice" role="status">We removed single pouches from your cart because they’re no longer available. <a href="' + P + 'products.html?package=pouch#st-grid">Shop the ' + BAG_LABEL + '</a></p>' : '';
    if (hadPowderTub) notice += '<p class="pack-notice" role="status">We removed discontinued powder tubs from your cart. Shop 30-stick bags of <a href="' + P + 'products.html?creatine-gummies=watermelon&amp;package=sticks#gummies-info">Creatine + Collagen</a> or <a href="' + P + 'products.html?greens=watermelon&amp;package=sticks#super-greens-info">Super Greens</a>.</p>';
    if (hadCreatineBag) notice += '<p class="pack-notice" role="status">Creatine + Collagen pouches are no longer available. We removed them from your cart. <a href="' + P + 'products.html#gummies-info">View the 60-gummy tub</a></p>';
    if (hadMiniSticks) notice += '<p class="pack-notice" role="status">The 15g protein stick packs are no longer available and were removed from your cart. <a href="' + P + 'products.html#protein-sticks">Shop 30g and 45g</a></p>';
    if (hadPetalPink) notice += '<p class="pack-notice" role="status">The Petal Pink shaker is no longer available and was removed from your cart. <a href="' + P + 'products.html#shaker-info">Choose another color</a></p>';
    document.querySelectorAll(".cartcount").forEach(function (x) { x.hidden = !t.n; x.textContent = t.n; });
    dr.innerHTML = '<div class="chead"><h2>Your cart' + (t.n ? " <small>(" + t.n + (t.hasPods ? (t.n > 1 ? " items" : " item") : (t.n > 1 ? " boxes" : " box")) + ")</small>" : "") + '</h2><button type="button" class="cx" data-cclose aria-label="Close cart">×</button></div>' +
      (c.length ? '<div class="cscroll">' + notice + reward(c) + '<ul class="clist">' + c.map(line).join("") + "</ul>" + freeShaker(t) + "</div>" + '<div class="cfoot">' + sum(t) + '<a class="btn" href="' + P + 'cart.html#checkout">' + (t.pending ? 'Review cart' : 'Checkout · ' + money(t.total)) + '</a>' + trust(c) + "</div>" : notice + empty());
    var pg = document.getElementById("cartpage");
    if (pg && !pg.classList.contains("done")) pg.innerHTML = c.length ? '<div class="cmain">' + notice + reward(c) + '<ul class="clist">' + c.map(line).join("") + '</ul>' + freeShaker(t) + '</div><div class="cside">' + sum(t) +
      '<form id="cform" novalidate><label for="c-email">Email for your reservation</label><input type="email" id="c-email" placeholder="you@email.com" autocomplete="email" required><button class="btn" type="submit">Reserve my order' + (t.pending ? '' : ' · ' + money(t.total)) + '</button><p class="cmsg" id="c-msg" aria-live="polite"></p></form>' + trust(c) + '<a class="ckeep" href="' + P + 'shop.html">Keep shopping</a></div>' : notice + empty(); }
  function open() { paint(); setTimeout(hq, 450); dr.removeAttribute("inert"); dr.setAttribute("aria-hidden", "false"); dr.classList.add("on"); sc.classList.add("on"); document.documentElement.classList.add("cart-open"); var x = dr.querySelector(".cx"); if (x) setTimeout(function () { x.focus({ preventScroll: true }); }, 60); }
  function close() { dr.classList.remove("on"); sc.classList.remove("on"); dr.setAttribute("aria-hidden", "true"); dr.setAttribute("inert", ""); document.documentElement.classList.remove("cart-open"); }
  sc.addEventListener("click", close);
  addEventListener("keydown", function (e) { if (e.key === "Escape" && dr.classList.contains("on")) close(); });
  document.addEventListener("change", function (e) { var s = e.target.closest && e.target.closest("[data-cevery]"); if (!s) return; var c = get(), i = +s.getAttribute("data-cevery"); if (c[i]) { c[i].every = +s.value; put(c); } });
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-cart-open],[data-cclose],[data-cinc],[data-cdec],[data-crm],[data-cplan],[data-cup],[data-cstart]"); if (!t) return;
    if (t.hasAttribute("data-cart-open")) { if (document.getElementById("cartpage")) return; e.preventDefault(); try { (window.top || window).location.href = P + "cart.html"; } catch (x) { location.href = P + "cart.html"; } return; }
    if (t.hasAttribute("data-cclose")) { close(); return; }
    var c = get(), i;
    if ((i = t.getAttribute("data-cstart")) !== null) { var s = STARTERS[+i]; c.push({ size: s.size, items: JSON.parse(JSON.stringify(s.items)), sub: true, every: 4, qty: 1 }); put(c); return; }
    if ((i = t.getAttribute("data-cplan")) !== null) { var v = t.getAttribute("data-v"); if (c[i] && v === "sub" && bagOf(c[i])) toBag(c[i]); if (c[i] && v === "one" && c[i].was) { c[i].price = c[i].was.price; c[i].detail = c[i].was.detail; c[i].img = c[i].was.img; c[i].subOk = false; delete c[i].was; c[i].sub = false; put(c); return; } if (c[i] && (!isPod(c[i]) || canSub(c[i]))) { c[i].sub = t.getAttribute("data-v") === "sub"; if (c[i].sub && !c[i].every) c[i].every = 4; } put(c); return; }
    if ((i = t.getAttribute("data-cup")) !== null) { var b = c[i]; if (b && !isPod(b) && b.size === 12) { for (var k in b.items) b.items[k] *= 2; b.size = 24; } put(c); return; }
    if ((i = t.getAttribute("data-cinc")) !== null) c[i].qty = Math.min(9, c[i].qty + 1);
    else if ((i = t.getAttribute("data-cdec")) !== null) { c[i].qty--; if (c[i].qty < 1) c.splice(i, 1); }
    else if ((i = t.getAttribute("data-crm")) !== null) c.splice(i, 1);
    put(c);
  });
  document.addEventListener("submit", function (e) { if (e.target.id !== "cform") return; e.preventDefault();
    var em = document.getElementById("c-email"), m = document.getElementById("c-msg");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.value)) { m.textContent = "Enter a full email, like you@email.com."; em.focus(); return; }
    var c = get(), n = totals(c).n, o; try { o = JSON.parse(localStorage.getItem("swell-orders")) || []; var fsx = fs(), tt = totals(c), gifts = []; if (tt.hasBoxes) gifts.push(giftOrder("box", fsx, "first box")); if (fsx.redeem && memberPts() >= PTS_FOR_SHAKER) { gifts.push(giftOrder("pts", fsx, PTS_FOR_SHAKER + " points")); try { var mm = JSON.parse(localStorage.getItem("swell-member")); mm.points = Math.max(0, (mm.points || 0) - PTS_FOR_SHAKER); localStorage.setItem("swell-member", JSON.stringify(mm)); } catch (y) {} fsx.redeem = false; fs(fsx); } o.push({ at: Date.now(), email: em.value, cart: c, gifts: gifts }); localStorage.setItem("swell-orders", JSON.stringify(o)); } catch (x) {}
    var pg = document.getElementById("cartpage"); pg.classList.add("done"); put([]);
    pg.innerHTML = '<div class="cempty"><h2>Demo reservation saved.</h2><p>This reservation is saved on this device. No payment was collected and no email was sent.</p><a class="btn" href="' + P + 'index.html">Back home</a></div>'; pg.style.scrollMarginTop = "110px"; pg.setAttribute("tabindex", "-1"); requestAnimationFrame(function () { pg.scrollIntoView({ block: "start", behavior: "instant" }); pg.focus({ preventScroll: true }); }); });
  var pk = document.createElement("div"), pkKind = "box", pkFrom = null;
  pk.className = "cshk-pop"; pk.hidden = true; pk.setAttribute("role", "dialog"); pk.setAttribute("aria-modal", "true"); pk.setAttribute("aria-label", "Choose your free shaker color and logo");
  document.body.appendChild(pk);
  function drawPick() { var gift = giftShaker(pkKind, fs());
    pk.innerHTML = '<div class="cshk-card"><button type="button" class="cshk-x" data-cshk-close aria-label="Close">×</button><div class="cshk-img"><img src="' + gift.src + '" alt="Lovely Shaker Bottle in ' + gift.label + '"></div><div class="cshk-r"><p class="cshk-k">Your free shaker</p><h3>' + gift.color + '</h3><div class="cshk-sw" role="group" aria-label="Shaker color">' +
      SHK.map(function (x) { return '<button type="button" data-cshk-color="' + x[0] + '" aria-pressed="' + (x[0] === gift.key) + '" aria-label="' + x[1] + '" title="' + x[1] + '" style="--c:' + x[2] + '"></button>'; }).join("") +
      '</div><div class="shaker-logo" role="group" aria-label="Logo style">' +
      '<button type="button" data-cshk-logo="outline" aria-pressed="' + (gift.logo === "outline") + '">Outline logo</button>' +
      '<button type="button" data-cshk-logo="filled" aria-pressed="' + (gift.logo === "filled") + '">Filled logo</button>' +
      '</div><button type="button" class="btn cshk-done" data-cshk-close>Done</button></div></div>'; }
  function openPick(kind, from) { pkKind = kind; pkFrom = from || null; drawPick(); pk.hidden = false; requestAnimationFrame(function () { pk.classList.add("on"); var b = pk.querySelector('[aria-pressed="true"]'); if (b) b.focus({ preventScroll: true }); }); }
  function closePick() { pk.classList.remove("on"); pk.hidden = true; paint(); var f = pkFrom && document.querySelector('[data-cshk="' + pkKind + '"]'); if (f) f.focus({ preventScroll: true }); }
  document.addEventListener("click", function (e) {
    if (e.target === pk) { closePick(); return; }
    var t = e.target.closest && e.target.closest("[data-cshk],[data-cshk-color],[data-cshk-logo],[data-cshk-close],[data-cshk-redeem]"); if (!t) return;
    var st = fs();
    if (t.hasAttribute("data-cshk")) { openPick(t.getAttribute("data-cshk"), t); return; }
    if (t.hasAttribute("data-cshk-color") || t.hasAttribute("data-cshk-logo")) {
      var logo = t.hasAttribute("data-cshk-logo");
      st[logo ? pkKind + "Logo" : pkKind] = t.getAttribute(logo ? "data-cshk-logo" : "data-cshk-color");
      fs(st);
      drawPick();
      var b = pk.querySelector((logo ? "[data-cshk-logo]" : "[data-cshk-color]") + '[aria-pressed="true"]');
      if (b) b.focus({ preventScroll: true });
      return;
    }
    if (t.hasAttribute("data-cshk-close")) { closePick(); return; }
    if (t.hasAttribute("data-cshk-redeem")) { st.redeem = t.getAttribute("data-cshk-redeem") === "1"; fs(st); paint(); if (st.redeem) openPick("pts"); }
  });
  addEventListener("keydown", function (e) { if (e.key === "Escape" && !pk.hidden) { e.stopImmediatePropagation(); closePick(); } }, true);
  addEventListener("storage", function (e) { if (e.key === "swell-cart" || e.key === FS_KEY || e.key === "swell-member") paint(); });

  /* big product photos in the cart: full card width on the cart page, a large thumbnail in the drawer */
  (function () {
    var st = document.createElement("style"); st.id = "lv-cart-big";
    st.textContent =
      "#cartpage .clist.clist{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important;background:transparent!important;padding:0!important;border-radius:0!important}" +
      "@media (min-width:861px){#cartpage .clist.clist{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:14px!important}}" +
      "#cartpage .cline.cline{display:flex!important;flex-direction:column!important;gap:0!important;padding:8px 8px 12px!important;border:1px solid rgba(218,77,148,.12)!important;border-radius:20px!important;background:rgba(255,255,255,.72)!important;box-shadow:0 14px 30px -24px rgba(218,77,148,.45)!important;min-width:0}" +
      "#cartpage .cline.cline .cimg{width:100%!important;height:auto!important;padding:0!important;margin:0 0 8px!important;border-radius:14px!important;background:#fbd2e2!important;box-shadow:none!important;display:block!important;overflow:hidden}" +
      "#cartpage .cline.cline .cimg img{display:block!important;width:100%!important;height:auto!important;max-width:none!important;max-height:none!important;object-fit:contain!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;background:none!important;cursor:default}" +
      "#cartpage .cline.cline .cinfo{padding:0 4px;display:flex;flex-direction:column;flex:1 1 auto}" +
      "#cartpage .cline.cline .cinfo > b{font-size:14px!important;line-height:1.2!important}" +
      "#cartpage .cline.cline .cinfo > span{font-size:11.5px!important;line-height:1.35!important}" +
      "#cartpage .cline.cline .cplan{grid-template-columns:1fr!important;gap:5px!important;margin:8px 0 4px!important}" +
      "#cartpage .cline.cline .cplan button{padding:6px 9px!important;border-radius:11px!important}" +
      "#cartpage .cline.cline .cplan button b{font-size:12px!important}#cartpage .cline.cline .cplan button small{font-size:11px!important}" +
      "#cartpage .cline.cline .cevery{font-size:11px!important;flex-wrap:wrap}" +
      "#cartpage .cline.cline .cqty{flex-wrap:nowrap!important;gap:3px!important;margin-top:auto!important;padding:8px 2px 0!important;min-width:0}" +
      "#cartpage .cline.cline .cqty button:not(.crm){width:26px!important;height:26px!important;flex:none}#cartpage .cline.cline .cqty output{min-width:14px!important}" +
      "#cartpage .cline.cline .cqty .crm{width:auto!important;height:auto!important;margin-left:auto!important;margin-right:0!important;font-size:12px!important;padding:4px 0!important}" +
      "#cartpage .cline.cline .cprice{padding:6px 4px 0;font-size:15px}" +
      "@media(max-width:600px){#cartpage .cline.cline{display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;column-gap:12px!important;padding:8px 8px 14px!important}#cartpage .cline.cline .cimg{grid-column:1/-1!important;grid-row:1!important}#cartpage .cline.cline .cinfo{display:contents!important}#cartpage .cline.cline .cinfo > *{margin-left:4px!important;margin-right:4px!important;min-width:0}#cartpage .cline.cline .cinfo > b{grid-column:1;grid-row:2;font-size:16px!important;align-self:center}#cartpage .cline.cline .cprice{grid-column:2;grid-row:2;justify-self:end;align-self:center;margin:0 4px 0 0!important;padding:0!important;font-size:17px!important}#cartpage .cline.cline .cinfo > :not(b){grid-column:1/-1}#cartpage .cline.cline .cinfo > span{max-width:none!important;font-size:13px!important;margin-top:3px!important}#cartpage .cline.cline .cplan{grid-template-columns:1fr 1fr!important;gap:8px!important;margin-top:10px!important;margin-bottom:8px!important;width:auto!important;max-width:none!important}#cartpage .cline.cline .cplan button b{font-size:13.5px!important}#cartpage .cline.cline .cplan button small{font-size:12.5px!important}#cartpage .cline.cline .cevery{display:flex!important;align-items:center;justify-content:space-between!important;font-size:13px!important}#cartpage .cline.cline .cqty{padding:10px 0 0!important;gap:6px!important}#cartpage .cline.cline .cqty button:not(.crm){width:32px!important;height:32px!important}#cartpage .cline.cline .cqty output{min-width:20px!important}#cartpage .cline.cline .cqty .crm{font-size:13px!important}#cartpage .cline.cline .cqty .crm + .crm{margin-left:12px!important}}" +
      "#cartpage .cline.cart-item .cimg > img{-webkit-mask:linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent),linear-gradient(transparent,#000 7%,#000 93%,transparent);-webkit-mask-composite:source-in;mask:linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent) intersect,linear-gradient(transparent,#000 7%,#000 93%,transparent)}" +
      ".cdrawer .cline.cline{grid-template-columns:108px minmax(0,1fr) auto!important}" +
      ".cdrawer .cline.cline .cprice{grid-column:3!important;grid-row:1!important;align-self:start;font-size:inherit}.cdrawer .cline.cline .cimg{grid-column:1!important;grid-row:1!important}.cdrawer .cline.cline .cinfo{grid-column:2/-1!important;grid-row:1!important;min-width:0}.cdrawer .cline.cline .cinfo > b,.cdrawer .cline.cline .cinfo > span{display:block;padding-right:76px!important}.cdrawer .cline.cline .cprice{z-index:1}.cdrawer .cline.cline .cplan{width:100%!important;max-width:none!important;grid-template-columns:1.15fr 1fr!important}" +
      ".cdrawer .cline.cline .cimg{width:108px!important;height:124px!important;padding:0!important;border-radius:16px!important;background:#fbd2e2!important;display:block!important;overflow:hidden}" +
      ".cdrawer .cline.cline .cimg img{width:100%!important;height:100%!important;max-width:none!important;object-fit:cover!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;background:none!important}" +
      ".cdrawer .cline.cline .cimg img[src*='img/pk_']{object-fit:contain!important;object-position:50% 50%!important}" +
      ".cdrawer .cline.cline .cqty button[data-cdec],.cdrawer .cline.cline .cqty button[data-cinc]{flex:none!important}" +
      ".cdrawer .cline.cline .cqty a.crm{margin-left:4px!important}.cdrawer .cline.cline .cqty a.crm+.crm{margin-left:2px!important}" +
      "#sidebox .cdrawer .cline.cline .cqty:has(a.crm){flex-wrap:wrap!important;row-gap:0!important}#sidebox .cdrawer .cline.cline .cqty:has(a.crm)::before{content:'';flex:0 0 100%;order:1;height:0}#sidebox .cdrawer .cline.cline .cqty:has(a.crm) .crm{order:2;margin-left:0!important;margin-right:4px!important}@media(max-width:389px){.cdrawer .cline.cline .cqty:has(a.crm){flex-wrap:wrap!important;row-gap:0!important}.cdrawer .cline.cline .cqty:has(a.crm)::before{content:'';flex:0 0 100%;order:1;height:0}.cdrawer .cline.cline .cqty:has(a.crm) .crm{order:2;margin-left:0!important;margin-right:4px!important}}" +
      ".cdrawer .cline.cline .cimg img[src*='img/shakers/']{object-fit:contain!important;background:#fbd2e2!important}" +
      ".cfreewrap{margin:12px 0 0;display:grid;gap:10px}.cfree{display:grid;grid-template-columns:72px minmax(0,1fr);gap:12px;align-items:center;padding:10px;border-radius:18px;background:#fff;border:1px solid rgba(218,77,148,.16)}.cfree-pic{width:72px;height:92px;border:0;padding:0;border-radius:12px;background:#fbd2e2;overflow:hidden;cursor:pointer}.cfree-pic img{width:100%;height:100%;object-fit:contain;display:block}.cfree-t{display:flex;flex-direction:column;gap:3px;min-width:0}.cfree-t b{font:700 14px/1.25 var(--body,inherit);color:#da4d94}.cfree-t b em{font-style:normal;margin-left:6px;padding:2px 8px;border-radius:99px;background:#fde3ef;color:#da4d94!important;-webkit-text-fill-color:#da4d94!important;font-family:var(--body,inherit)!important;font-size:11px;vertical-align:1px}.cfree-t span{font-size:12.5px;line-height:1.35;color:#da4d94}.cfree-btn{align-self:flex-start;display:inline-flex;align-items:center;gap:7px;margin-top:4px;padding:7px 12px;border-radius:99px;border:1.5px solid rgba(218,77,148,.35);background:#fff;color:#da4d94;font:700 12.5px/1 var(--body,inherit);cursor:pointer}.cfree-btn i{flex:none;width:14px;height:14px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(0,0,0,.14)}.cfree-offer{grid-template-columns:minmax(0,1fr) auto}.cfree-add{padding:10px 14px;border-radius:99px;border:0;background:#da4d94;color:#fff;font:700 12.5px/1 var(--body,inherit);cursor:pointer;white-space:nowrap}.cfree-undo{justify-self:start;border:0;background:none;color:#da4d94;font:600 12px var(--body,inherit);text-decoration:underline;cursor:pointer;padding:0 4px}.cshk-pop{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:16px;background:rgba(218,77,148,.45);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);opacity:0;transition:opacity .2s}.cshk-pop[hidden]{display:none}.cshk-pop.on{opacity:1}.cshk-card{position:relative;width:min(580px,100%);display:grid;grid-template-columns:200px minmax(0,1fr);gap:18px;align-items:center;padding:18px;border-radius:26px;background:#fff7fb;color:#da4d94;box-shadow:0 30px 70px -30px rgba(84,15,42,.6)}.cshk-img{border-radius:18px;background:#fbd2e2;overflow:hidden;aspect-ratio:4/5}.cshk-img img{width:100%;height:100%;object-fit:contain;display:block}.cshk-k{margin:0;font:700 11px/1 var(--body,inherit);letter-spacing:.14em;text-transform:uppercase;color:#da4d94}.cshk-r h3{margin:6px 0 12px;font:500 26px/1.1 var(--body,inherit);color:#da4d94}.cshk-sw{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}.cshk-sw button{aspect-ratio:1;width:100%;border-radius:50%;border:2px solid #fff;background:var(--c);box-shadow:0 0 0 1px rgba(218,77,148,.25);cursor:pointer;padding:0}.cshk-sw button[aria-pressed=true]{box-shadow:0 0 0 2.5px #da4d94}.cshk-done{margin-top:16px;width:100%}.cshk-x{position:absolute;top:10px;right:10px;width:38px;height:38px;border-radius:50%;border:0;background:#fff;color:#da4d94;font-size:22px;line-height:1;cursor:pointer;box-shadow:0 4px 12px rgba(84,15,42,.15)}@media (max-width:560px){.cshk-card{grid-template-columns:110px minmax(0,1fr);gap:12px;padding:14px}.cshk-sw{gap:6px}.cshk-r h3{font-size:20px;margin-right:34px}}" +
      ".cshk-card{max-height:calc(100dvh - 32px);overflow:auto}" +
      "@media(max-width:440px){.cshk-card{grid-template-columns:1fr;max-width:340px;gap:8px}.cshk-img{width:min(45vw,26svh);justify-self:center}.cshk-k,.cshk-r h3{text-align:center;margin-right:0}.cshk-done{margin-top:10px}}";
    (document.head || document.documentElement).appendChild(st);
  })();
  window.SwellCart = { add: function (b) { var c = get(); if (isItem(b)) { b.name = String(b.name || "Lovely").slice(0, 80); b.detail = String(b.detail || "").slice(0, 140); b.price = Math.max(0, +b.price || 0); b.img = String(b.img || "").slice(0, 160); b.subOk = b.subOk === true; b.sub = b.subOk && +b.price > 0; if (b.sub) b.every = 4; } else if (isPod(b)) { b.size = +b.size === 30 ? 30 : 15; b.flavor = Object.prototype.hasOwnProperty.call(NM, b.flavor) ? b.flavor : "van"; b.sub = false; } b.qty = 1; c.push(b); put(c); open(); }, open: open, close: close };
  paint();
  if (document.getElementById("cartpage") && location.hash === "#checkout") setTimeout(function () { var x = document.getElementById("c-email"); if (x) x.focus(); }, 300);
})();
