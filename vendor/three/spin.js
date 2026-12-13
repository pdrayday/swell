/* 360° spinning bottles on the shelf cards: <article class="fl" data-spin="van"> ... */
const base = new URL('../../', import.meta.url).href;
const cards = [...document.querySelectorAll('[data-spin]')];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Source photos are 408x1400; first/last opaque rows and bottle width per size, so the 3D bottle sits exactly on the photo.
const FRAME = { 15: [601, 1399], 30: [217, 1396], 50: [72, 1397] }, WIDTH = { 15: 300, 30: 340, 50: 370 };
const K = 1 / 1000, IW = 408, IH = 1400;
let libs = null, profP = null;
function lib() { return libs || (libs = Promise.all([import('./three.module.min.js'), import('./RoomEnvironment.js'), import('./bottle.js?v=3')])); }
function prof() { return profP || (profP = fetch(base + 'img/spin/profile.json?v=2').then(r => r.json())); }
let prof15P = null; function prof15() { return prof15P || (prof15P = fetch(base + 'img/spin/profile15.json?v=1').then(r => r.json())); }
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
    const LT = B.bottleLights(THREE, scene, r, RoomEnvironment, [1.0, 0.85, 0.5, 0.35]);
    // 30g: blush-gold soft matte with a fine glimmer; 50g: matte red
    const LOOK = { 15: { L: [1.35, 0.75, 0.25, 0.7], mat: { metalness: 0.15, roughness: 0.75 }, mm: false }, 30: { L: [1.35, 0.75, 0.25, 0.7], mat: { metalness: 0.15, roughness: 0.75 }, mm: false }, 50: { L: [0.98, 0.55, 0.2, 0.42], mat: { metalness: 0.05, roughness: 0.85 }, mm: false } };
    const geo = B.bottleGeometry(THREE, P, { K }), geo15 = B.bottleGeometry(THREE, P15, { K, cap0: 607, cap1: 764 });
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0 });
    const mesh = new THREE.Mesh(geo, mat); scene.add(mesh);
    const cam = new THREE.OrthographicCamera(-IW / 2 * K, IW / 2 * K, 0, -IH * K, -5, 5); cam.position.set(0, 0, 2);
    const y0 = P.y0, y1 = P.y0 + P.r.length - 1, loader = new THREE.TextureLoader(), texs = {};
    const size = () => fl.dataset.p === '50' ? 50 : fl.dataset.p === '15' ? 15 : 30;
    function frame(p) { if (p === 15) { mesh.geometry = geo15; mesh.scale.set(1, 1, 1); mesh.position.set(0, 0, 0); return; } mesh.geometry = geo; const f = FRAME[p], sy = (f[1] + 1 - f[0]) / (y1 + 1 - y0), sx = WIDTH[p] / WIDTH[30]; mesh.scale.set(sx, sy, sx); mesh.position.set(0, -f[0] * K + y0 * K * sy, 0); }
    async function tex(p) {
      if (!texs[p]) texs[p] = loader.loadAsync(base + 'img/spin/' + id + p + '.webp?v=' + (p === 30 ? 43 : (p === 15 ? 61 : 44))).then(t => { t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.offset.x = 0.5; t.anisotropy = Math.min(8, r.capabilities.getMaxAnisotropy()); return t; });
      return texs[p];
    }
    const aux = {}; function auxTex(u) { return aux[u] || (aux[u] = loader.loadAsync(base + u).then(t => { t.wrapS = THREE.RepeatWrapping; if (u.indexOf('mm_') > -1) t.offset.x = 0.5; return t; })); }
    async function apply() {
      const want = size();
      // The 15g artwork is a carefully lit still; its older spin texture no
      // longer represents that packaging. Keep the still visible for 15g.
      if (want === 15) { cv.style.display = 'none'; fl.classList.remove('spinning'); return; }
      cv.style.display = '';
      const lk = LOOK[want], t = await tex(want);
      const mm = lk.mm ? await auxTex('img/spin/mm_' + id + want + '.webp?v=14') : null, rm = lk.mm ? await auxTex('img/spin/flake.webp?v=3') : null;
      if (size() !== want) return; mat.map = t; mat.metalnessMap = mm; mat.roughnessMap = rm; Object.assign(mat, lk.mat); mat.needsUpdate = true; LT.set(lk.L); frame(want); fl.classList.add('spinning'); }
    await apply();
    pic.style.position = 'relative'; pic.appendChild(cv);
    function fit() {
      const w = img.offsetWidth, h = img.offsetHeight; if (!w || !h) return;
      Object.assign(cv.style, { left: img.offsetLeft + 'px', top: img.offsetTop + 'px', width: w + 'px', height: h + 'px' });
      r.setPixelRatio(Math.min(devicePixelRatio || 1, 2.5)); r.setSize(w, h, false); r.render(scene, cam);
    }
    fit(); new ResizeObserver(fit).observe(img); addEventListener('resize', fit);
    new MutationObserver(apply).observe(fl, { attributes: true, attributeFilter: ['data-p'] });
    const T = 8000; let vis = true, raf = 0;
    function loop(now) { raf = 0; if (!vis || document.hidden) return; if (size() !== 15) { mesh.rotation.y = window.__SPIN_A ?? -(now % T) / T * Math.PI * 2; r.render(scene, cam); } raf = requestAnimationFrame(loop); }
    const kick = () => { if (vis && !document.hidden && !raf) raf = requestAnimationFrame(loop); };
    new IntersectionObserver(es => { vis = es.some(e => e.isIntersecting); kick(); }).observe(fl);
    document.addEventListener('visibilitychange', kick);
    mesh.rotation.y = -(performance.now() % T) / T * Math.PI * 2; r.render(scene, cam); fl.classList.toggle('spinning', size() !== 15); kick();
  }
}
