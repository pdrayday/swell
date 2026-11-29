// Lovely bottle mesh: lathe from the bottle silhouette, with a ridged (knurled) cap.
// prof = {y0, r:[radius per source row]}; units: 1 source px = K world units; y = -row*K.
export function bottleGeometry(THREE, prof, o = {}) {
  const K = o.K ?? 1 / 1000, RID = o.ridges ?? 72, S = RID * (o.perRidge ?? 6);
  const CAP0 = o.cap0 ?? 222, CAP1 = o.cap1 ?? 350, DEPTH = o.depth ?? 0.016;
  const y0 = prof.y0, n = prof.r.length, y1 = y0 + n - 1, R = i => prof.r[Math.max(0, Math.min(n - 1, i))];
  // rows: every 1px through the cap, every 3px on the body, always ending at y1
  const rows = [];
  for (let y = y0; y <= y1; ) { rows.push(y); y += y < CAP1 + 30 ? 1 : 3; }
  if (rows[rows.length - 1] !== y1) rows.push(y1);
  rows.reverse(); // bottom -> top (y increasing in world)
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const rid = y => ss(CAP0, CAP0 + 9, y) * (1 - ss(CAP1 - 6, CAP1, y));
  const NR = rows.length + 2, pos = new Float32Array(NR * (S + 1) * 3), uv = new Float32Array(NR * (S + 1) * 2);
  let k = 0, q = 0;
  for (let j = 0; j <= S; j++) {
    const ph = j / S * Math.PI * 2, sn = Math.sin(ph), cs = Math.cos(ph), w = 0.5 + 0.5 * Math.cos(ph * RID);
    const ring = (r, y, v) => { pos[k++] = r * sn; pos[k++] = -y * K; pos[k++] = r * cs; uv[q++] = j / S; uv[q++] = v; };
    ring(1e-5, y1, 0);
    for (const y of rows) { const a = rid(y), r = R(y - y0) * K * (1 - DEPTH * a * (1 - w)); ring(r, y, 1 - (y + 0.5 - y0) / (y1 + 1 - y0)); }
    ring(1e-5, y0, 1);
  }
  const idx = [];
  for (let j = 0; j < S; j++) for (let i = 0; i < NR - 1; i++) {
    const a = j * NR + i, b = a + NR, c = b + 1, d = a + 1; idx.push(a, b, d, c, d, b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
  g.computeVertexNormals();
  const nm = g.attributes.normal.array; // weld the seam normals
  for (let i = 0; i < NR; i++) { const a = i * 3, b = (S * NR + i) * 3; for (let c = 0; c < 3; c++) { const m = (nm[a + c] + nm[b + c]) / 2; nm[a + c] = nm[b + c] = m; } }
  return g;
}
export function bottleLights(THREE, scene, renderer, RoomEnvironment, L = [1.0, 0.85, 0.5, 0.35]) {
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = L[3];
  scene.add(new THREE.HemisphereLight(0xffffff, 0xf0c8dc, L[0]));
  const key = new THREE.DirectionalLight(0xffffff, L[1]); key.position.set(-2.2, 1.4, 2.6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, L[2]); rim.position.set(3, 0.5, -1.5); scene.add(rim);
  return { hemi: scene.children[scene.children.length - 3], key, rim, set(l) { this.hemi.intensity = l[0]; key.intensity = l[1]; rim.intensity = l[2]; scene.environmentIntensity = l[3]; } };
}
