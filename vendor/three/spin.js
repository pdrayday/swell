/* 360° spinning bottles on the shelf cards: <article class="fl" data-spin="van"> ... */
const base = new URL('../../', import.meta.url).href;
const cards = [...document.querySelectorAll('[data-spin]')];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Source photos are 408x1400; first/last opaque rows and bottle width per size, so the 3D bottle sits exactly on the photo.
const FRAME = { 30: [217, 1396], 50: [72, 1397] }, WIDTH = { 30: 340, 50: 370 };
const K = 1 / 1000, IW = 408, IH = 1400;
let libs = null, profP = null;
function lib() { return libs || (libs = Promise.all([import('./three.module.min.js'), import('./RoomEnvironment.js'), import('./bottle.js?v=2')])); }
function prof() { return profP || (profP = fetch(base + 'img/spin/profile.json?v=2').then(r => r.json())); }
function hasGL() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
if (cards.length && !reduce && hasGL()) cards.forEach(setup);

function setup(fl) {
  const id = fl.dataset.spin, pic = fl.querySelector('.pic'), img = pic && pic.querySelector('img');
  if (!img) return;
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); go().catch(() => fl.classList.remove('spinning')); } }, { rootMargin: '300px' });
  io.observe(fl);

  async function go() {
    const [[THREE, { RoomEnvironment }, B], P] = await Promise.all([lib(), prof()]);
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.setClearColor(0x000000, 0);
    const cv = r.domElement; cv.className = 'spin-cv'; cv.setAttribute('aria-hidden', 'true');
    const scene = new THREE.Scene();
    B.bottleLights(THREE, scene, r, RoomEnvironment, window.__SPIN_L);
    const geo = B.bottleGeometry(THREE, P, { K });
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0 });
    const mesh = new THREE.Mesh(geo, mat); scene.add(mesh);
    const cam = new THREE.OrthographicCamera(-IW / 2 * K, IW / 2 * K, 0, -IH * K, -5, 5); cam.position.set(0, 0, 2);
    const y0 = P.y0, y1 = P.y0 + P.r.length - 1, loader = new THREE.TextureLoader(), texs = {};
    const size = () => fl.dataset.p === '50' ? 50 : 30;
    function frame(p) { const f = FRAME[p], sy = (f[1] + 1 - f[0]) / (y1 + 1 - y0), sx = WIDTH[p] / WIDTH[30]; mesh.scale.set(sx, sy, sx); mesh.position.set(0, -f[0] * K + y0 * K * sy, 0); }
    async function tex(p) {
      if (!texs[p]) texs[p] = loader.loadAsync(base + 'img/spin/' + id + p + '.webp?v=2').then(t => { t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.offset.x = 0.5; t.anisotropy = Math.min(8, r.capabilities.getMaxAnisotropy()); return t; });
      return texs[p];
    }
    async function apply() { const want = size(), t = await tex(want); if (size() !== want) return; mat.map = t; mat.needsUpdate = true; frame(want); }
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
    function loop(now) { raf = 0; if (!vis || document.hidden) return; mesh.rotation.y = window.__SPIN_A ?? -(now % T) / T * Math.PI * 2; r.render(scene, cam); raf = requestAnimationFrame(loop); }
    const kick = () => { if (vis && !document.hidden && !raf) raf = requestAnimationFrame(loop); };
    new IntersectionObserver(es => { vis = es.some(e => e.isIntersecting); kick(); }).observe(fl);
    document.addEventListener('visibilitychange', kick);
    mesh.rotation.y = -(performance.now() % T) / T * Math.PI * 2; r.render(scene, cam); fl.classList.add('spinning'); kick();
  }
}
