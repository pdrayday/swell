/* 360° spinning bottle on a shelf card. Usage: <script type="module" src="vendor/three/spin.js" data-card="#flavor-van" data-id="van"></script> */

const base = new URL('../../', import.meta.url).href;
const cards = [...document.querySelectorAll('[data-spin]')];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Image framing (source 408x1400) for each bottle: first/last opaque rows.
const FRAME = { 30: [217, 1396], 50: [72, 1397] };
const WIDTH = { 30: 340, 50: 370 };
const K = 1 / 1000, IW = 408, IH = 1400;

function hasGL() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
if (cards.length && !reduce && hasGL()) cards.forEach(setup);

async function setup(fl) {
  const id = fl.dataset.spin, pic = fl.querySelector('.pic'), img = pic && pic.querySelector('img');
  if (!img) return;
  let started = false;
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting) && !started) { started = true; io.disconnect(); go(); } }, { rootMargin: '200px' });
  io.observe(fl);

  async function go() {
    const THREE = await import('./three.module.min.js'), { RoomEnvironment } = await import('./RoomEnvironment.js');
    const prof = await (await fetch(base + 'img/spin/profile.json')).json();
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, premultipliedAlpha: true });
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.setClearColor(0x000000, 0);
    const cv = r.domElement; cv.className = 'spin-cv'; cv.setAttribute('aria-hidden', 'true');
    const scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.3;
    scene.add(new THREE.HemisphereLight(0xffffff, 0xd98fb2, 0.85));
    const key = new THREE.DirectionalLight(0xffffff, 0.95); key.position.set(-2.2, 1.4, 2.6); scene.add(key);
    const rim = new THREE.DirectionalLight(0xffffff, 0.7); rim.position.set(3, 0.5, -1.5); scene.add(rim);
    // lathe: y = -row*K so image rows map straight onto world y
    const pts = [new THREE.Vector2(0.0001, -prof.y0 * K)];
    prof.r.forEach((v, i) => pts.push(new THREE.Vector2(v * K, -(prof.y0 + 2 * i) * K)));
    pts.push(new THREE.Vector2(0.0001, -(prof.y0 + 2 * (prof.r.length - 1)) * K));
    const geo = new THREE.LatheGeometry(pts.reverse(), 200);
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0, transparent: false });
    const mesh = new THREE.Mesh(geo, mat); scene.add(mesh);
    const cam = new THREE.OrthographicCamera(-IW / 2 * K, IW / 2 * K, 0, -IH * K, -5, 5); cam.position.set(0, 0, 2);
    const loader = new THREE.TextureLoader(), texs = {};
    const y0 = prof.y0, y1 = prof.y0 + 2 * (prof.r.length - 1);
    function frame(p) {
      const f = FRAME[p], sy = (f[1] - f[0]) / (y1 - y0), sx = WIDTH[p] / WIDTH[30];
      mesh.scale.set(sx, sy, sx); mesh.position.set(0, -f[0] * K + y0 * K * sy, 0);
    }
    async function tex(p) {
      if (!texs[p]) { const t = await loader.loadAsync(base + 'img/spin/' + id + p + '.webp?v=1'); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.offset.x = 0.5; t.anisotropy = Math.min(8, r.capabilities.getMaxAnisotropy()); texs[p] = t; }
      return texs[p];
    }
    let p = fl.dataset.p === '50' ? 50 : 30, ready = false;
    async function apply() { const want = fl.dataset.p === '50' ? 50 : 30; const t = await tex(want); if ((fl.dataset.p === '50' ? 50 : 30) !== want) return; p = want; mat.map = t; mat.needsUpdate = true; frame(p); ready = true; }
    await apply();
    pic.style.position = 'relative'; pic.appendChild(cv);
    function size() {
      const w = img.offsetWidth, h = img.offsetHeight; if (!w || !h) return;
      cv.style.left = img.offsetLeft + 'px'; cv.style.top = img.offsetTop + 'px'; cv.style.width = w + 'px'; cv.style.height = h + 'px';
      r.setPixelRatio(Math.min(devicePixelRatio || 1, 2.5)); r.setSize(w, h, false);
    }
    size(); new ResizeObserver(size).observe(img); addEventListener('resize', size);
    new MutationObserver(apply).observe(fl, { attributes: true, attributeFilter: ['data-p'] });
    const T = 8000; let vis = true, t0 = performance.now(), raf = 0;
    function loop(now) { raf = 0; if (!vis) return; mesh.rotation.y = -((now - t0) % T) / T * Math.PI * 2; r.render(scene, cam); raf = requestAnimationFrame(loop); }
    new IntersectionObserver(es => { vis = es.some(e => e.isIntersecting); if (vis && !raf) raf = requestAnimationFrame(loop); }).observe(fl);
    document.addEventListener('visibilitychange', () => { vis = !document.hidden; if (vis && !raf) raf = requestAnimationFrame(loop); });
    r.render(scene, cam); fl.classList.add('spinning');
    raf = requestAnimationFrame(loop);
  }
}
