/* "What's in it" bottle: drag to spin, flavor + size tabs. Falls back to the static label image. */
const root = document.querySelector('[data-nfspin]');
const base = new URL('../../', import.meta.url).href;
const FRAME = { 15: [217, 1396], 30: [217, 1396], 50: [72, 1397] }, WIDTH = { 15: 340, 30: 340, 50: 370 }, GL = { 15: '15g', 30: '30g', 50: '45g' }, NMP = { 15: 'Lovely Mini ', 30: 'Lovely ', 50: 'Lovely ' };
const K = 1 / 1000, IW = 408, IH = 1400, CX = 192, CB = 1402, CTS = { 30: 205, 50: 60 }; let CT = 205;
const NAMES = { choc: 'Chocolate', van: 'Vanilla', pb: 'Peanut Butter', cbutter: 'Cookie Butter', matcha: 'Matcha' };
function hasGL() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }

if (root) {
  const stage = root.querySelector('.nfs-stage'), img = stage.querySelector('img'), cap = root.querySelector('.nfs-cap');
  const state = { f: 'van', p: 30 };
  const tabs = root.querySelectorAll('[data-nff],[data-nfp]');
  function syncTabs() {
    root.querySelectorAll('[data-nff]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.nff === state.f)));
    root.querySelectorAll('[data-nfp]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.nfp === state.p)));
    if (cap) cap.textContent = NMP[state.p] + GL[state.p] + ' · ' + NAMES[state.f];
  }
  syncTabs();
  let api = null;
  tabs.forEach(b => b.addEventListener('click', () => {
    if (b.dataset.nff) state.f = b.dataset.nff; else state.p = +b.dataset.nfp;
    syncTabs(); if (api) api.show();
  }));
  if (hasGL()) {
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); go().catch(() => { root.classList.remove('nfs-live'); }); } }, { rootMargin: '400px' });
    io.observe(root);
  }

  async function go() {
    const [THREE, { RoomEnvironment }, B] = await Promise.all([import('./three.module.min.js'), import('./RoomEnvironment.js'), import('./bottle.js?v=5')]);
    const [P, P15] = await Promise.all([fetch(base + 'img/spin/profile.json?v=2').then(x => x.json()), fetch(base + 'img/spin/profile15.json?v=1').then(x => x.json())]);
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.setClearColor(0, 0);
    const cv = r.domElement; cv.className = 'nfs-cv'; cv.setAttribute('role', 'img');
    const scene = new THREE.Scene();
    const LT = B.bottleLights(THREE, scene, r, RoomEnvironment, [1.35, 0.75, 0.25, 0.7]);
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.75, metalness: 0.15 });
    const geo = B.bottleGeometry(THREE, P, { K }), geo15 = B.bottleGeometry(THREE, P15, { K, cap0: 607, cap1: 764, capK: 128 / 157 });
    const mesh = new THREE.Mesh(geo, mat); scene.add(mesh);
    const cam = new THREE.OrthographicCamera(-CX * K, CX * K, -CT * K, -CB * K, -5, 5); cam.position.set(0, 0, 2);
    const y0 = P.y0, y1 = P.y0 + P.r.length - 1, L = new THREE.TextureLoader(), cache = {};
    const maxA = Math.min(8, r.capabilities.getMaxAnisotropy());
    function load(u, color, off) {
      return cache[u] || (cache[u] = L.loadAsync(base + u).then(t => { if (color) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; if (off) t.offset.x = 0.5; t.anisotropy = maxA; return t; }));
    }
    function frame(p) { CT = CTS[30]; cam.top = -CT * K; cam.updateProjectionMatrix(); fit(); if (p === 15) { mesh.geometry = geo15; mesh.scale.set(S15, S15, S15); mesh.position.set(0.03 * CX * K, (S15 - 1) * (P15.y0 + P15.r.length - 1) * K, 0); return; } mesh.geometry = geo; const f = FRAME[30], k = (FRAME[30][1] + 1 - FRAME[30][0]) / (FRAME[p][1] + 1 - FRAME[p][0]), sy = (f[1] + 1 - f[0]) / (y1 + 1 - y0), sx = WIDTH[p] / WIDTH[30] * k; mesh.scale.set(sx, sy, sx); mesh.position.set(0, -f[0] * K + y0 * K * sy, 0); }
    // the Mini is shown larger in this close-up viewer so its back label reads as clearly as the 30g's
    const S15 = 1.24;
    let token = 0;
    async function show() {
      const my = ++token, f = state.f, p = state.p;
      stage.classList.add('nfs-loading');
      const [map] = await Promise.all([load('img/spin/hi/' + f + p + '.webp?v=' + (p === 30 ? '52' : (p === 15 ? '72' : '52')), true, true)]), mm = null, rm = null;
      if (my !== token) return;
      mat.map = map; mat.metalnessMap = mm; mat.roughnessMap = rm; mat.metalness = p === 50 ? 0.05 : 0.15; mat.roughness = p === 50 ? 0.85 : 0.75; LT.set(p === 50 ? [0.98, 0.55, 0.2, 0.42] : [1.35, 0.75, 0.25, 0.7]); mat.needsUpdate = true; frame(p);
      cv.setAttribute('aria-label', NMP[p] + GL[p] + ' ' + NAMES[f] + ' bottle. Drag to turn it and read the Nutrition Facts.');
      stage.classList.remove('nfs-loading'); draw();
    }
    api = { show };
    // drag to spin, with a little glide
    let rot = Math.PI, vel = 0, drag = null, raf = 0;
    function draw() { mesh.rotation.y = rot; r.render(scene, cam); }
    function tick() { raf = 0; if (drag) return; if (Math.abs(vel) < 0.0004) return; rot += vel; vel *= 0.93; draw(); raf = requestAnimationFrame(tick); }
    cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, last: e.clientX, t: performance.now(), lock: null }; vel = 0; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => {
      if (!drag) return;
      if (drag.lock === null) { const dx = Math.abs(e.clientX - drag.x), dy = Math.abs(e.clientY - drag.y); if (dx + dy > 6) drag.lock = dx > dy; }
      if (drag.lock === false) return;
      const d = e.clientX - drag.last, now = performance.now(); drag.last = e.clientX;
      const k = 2 * Math.PI / Math.max(320, cv.clientWidth * 2.2);
      rot += d * k; vel = d * k * Math.min(1, 16 / Math.max(1, now - drag.t)); drag.t = now; draw();
    });
    const end = () => { if (!drag) return; drag = null; if (!raf) raf = requestAnimationFrame(tick); };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    cv.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { rot += (e.key === 'ArrowLeft' ? -1 : 1) * Math.PI / 8; draw(); e.preventDefault(); } });
    cv.tabIndex = 0;
    function fit() {
      const w = stage.clientWidth, h = Math.round(w * (CB - CT) / (2 * CX)); if (!w) return;
      cv.style.width = w + 'px'; cv.style.height = h + 'px';
      r.setPixelRatio(Math.min(devicePixelRatio || 1, 2.5)); r.setSize(w, h, false); draw();
    }
    stage.appendChild(cv); new ResizeObserver(() => fit()).observe(stage); fit();
    await show();
    root.classList.add('nfs-live');
  }
}
