/* 360° spinning bottles on the shelf cards: <article class="fl" data-spin="van"> ... */
const base = new URL('../../', import.meta.url).href;
const cards = [...document.querySelectorAll('[data-spin]')];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Source photos are 408x1400: each size keeps its real width (45g = 392px) and stands on row 1397, so the 3D bottle sits exactly on the photo.
const PW = { 15: 304, 30: 329.6, 50: 360 }, FLOOR = 1397;
const K = 1 / 1000, IW = 408, IH = 1400;
let libs = null, profP = null;
function lib() { return libs || (libs = Promise.all([import('./three.module.min.js'), import('./RoomEnvironment.js'), import('./bottle.js?v=eb1')])); }
function prof() { return profP || (profP = fetch(base + 'img/spin/profile.json?v=nb3').then(r => r.json())); }
let prof15P = null; function prof15() { return prof15P || (prof15P = fetch(base + 'img/spin/profile15.json?v=nb3').then(r => r.json())); }
function hasGL() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
if (cards.length && !reduce && hasGL()) cards.forEach(setup);

function setup(fl) {
  const id = fl.dataset.spin, pic = fl.querySelector('.pic'), img = pic && pic.querySelector('img');
  if (!img) return;
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); go().catch(() => fl.classList.remove('spinning')); } }, { rootMargin: '300px' });
  io.observe(fl);

  async function go() {
    const [[THREE, { RoomEnvironment }, B], P, P15] = await Promise.all([lib(), prof(), prof15()]);
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.setClearColor(0x000000, 0);
    const cv = r.domElement; cv.className = 'spin-cv'; cv.setAttribute('aria-hidden', 'true');
    const scene = new THREE.Scene();
    // one studio for every size: matte shrink sleeve, satin cap, soft key light (see bottle.js)
    B.studio(THREE, scene, r, 'p');
    const SH = { 15: P15, 30: P, 50: P.p50 }, geos = {}, mats = {}, scales = {};
    for (const p of [15, 30, 50]) { const o = SH[p], c = { cap0: o.cap0, cap1: o.cap1 }; geos[p] = B.bottleGeometry(THREE, o, { K, ...c, depth: 0.03 }); mats[p] = B.sleeveMaterial(THREE, null, o, c, 'p'); scales[p] = PW[p] / 2 / Math.max(...o.r); }
    const mesh = new THREE.Mesh(geos[30], mats[30]); scene.add(mesh);
    const cam = new THREE.OrthographicCamera(-IW / 2 * K, IW / 2 * K, 0, -IH * K, -5, 5); cam.position.set(0, 0, 2);
    const loader = new THREE.TextureLoader(), texs = {};
    const size = () => fl.dataset.p === '50' ? 50 : fl.dataset.p === '15' ? 15 : 30;
    function frame(p) { const k = scales[p]; mesh.geometry = geos[p]; mesh.scale.set(k, k, k); mesh.position.set(0, FLOOR * K * (k - 1), 0); }
    async function tex(p) {
      if (!texs[p]) texs[p] = loader.loadAsync(base + 'img/spin/' + id + p + '.webp?v=' + 'nb3').then(t => { t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.offset.x = 0.5; t.anisotropy = Math.min(8, r.capabilities.getMaxAnisotropy()); return t; });
      return texs[p];
    }
    async function apply() {
      const want = size();
      cv.style.display = '';
      const t = await tex(want);
      if (size() !== want) return; const mat = mats[want]; mat.map = t; mat.needsUpdate = true; mesh.material = mat; frame(want); fl.classList.add('spinning'); }
    await apply();
    pic.style.position = 'relative'; pic.appendChild(cv);
    function fit() {
      const w = img.offsetWidth, h = img.offsetHeight; if (!w || !h) return;
      Object.assign(cv.style, { left: img.offsetLeft + 'px', top: img.offsetTop + 'px', width: w + 'px', height: h + 'px' });
      r.setPixelRatio(Math.min(devicePixelRatio || 1, 2.5)); r.setSize(w, h, false); r.render(scene, cam);
    }
    fit(); new ResizeObserver(fit).observe(img); addEventListener('resize', fit);
    new MutationObserver(apply).observe(fl, { attributes: true, attributeFilter: ['data-p'] });
    // gentle left-right sway: front label always facing out, both sides of the bottle show
    const T = 7000, SWAY = 0.05, MIDS = { 15: -0.1751, 30: -0.1407, 50: -0.1672 }, MID = () => MIDS[size()]; // turned so the whole label (logo, flavor line, grams) sits in the middle of the view
    let vis = true, raf = 0;
    function loop(now) { raf = 0; if (!vis || document.hidden) return; mesh.rotation.y = window.__SPIN_A ?? MID() + SWAY * Math.sin(now / T * Math.PI * 2); r.render(scene, cam); raf = requestAnimationFrame(loop); }
    const kick = () => { if (vis && !document.hidden && !raf) raf = requestAnimationFrame(loop); };
    new IntersectionObserver(es => { vis = es.some(e => e.isIntersecting); kick(); }).observe(fl);
    document.addEventListener('visibilitychange', kick);
    mesh.rotation.y = MID() + SWAY * Math.sin(performance.now() / T * Math.PI * 2); r.render(scene, cam); fl.classList.add('spinning'); kick();
  }
}
