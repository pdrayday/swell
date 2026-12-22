// Lovely bottle mesh: lathe from the bottle silhouette, with a ridged (knurled) cap.
// prof = {y0, r:[radius per source row]}; units: 1 source px = K world units; y = -row*K.
export function bottleGeometry(THREE, prof, o = {}) {
  const K = o.K ?? 1 / 1000, RID = o.ridges ?? 72, S = RID * (o.perRidge ?? 6);
  const CAP0 = o.cap0 ?? 222, CAP1 = o.cap1 ?? 350, DEPTH = o.depth ?? 0.016;
  const CAPK = o.capK ?? 1, yy = y => y < CAP1 ? CAP1 - (CAP1 - y) * CAPK : y; // capK < 1 makes the cap shorter (same ridges, same label mapping)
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
    const ring = (r, y, v) => { pos[k++] = r * sn; pos[k++] = -yy(y) * K; pos[k++] = r * cs; uv[q++] = j / S; uv[q++] = v; };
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

// Product-photo look: a small studio (two tall strip softboxes at the sides, a soft overhead, grey room) as the
// environment, plus a glossy shrink-sleeve material whose cap is a satin plastic.
const STUDIO = {
  p: { hemi: 1.4, key: 0.66, fill: 0.66, rim: 0, env: 0.42, strip: 1.6, top: 1.9, room: 0.8, clear: 0, cr: 0.6, rough: 0.86, capRough: 0.7, capClear: 0, under: 0.26, base: 0.02, capAO: 0.92, ground: 0xfff0f6 }, // pearl bottles: even light from both sides
  a: { hemi: 1.18, key: 0.55, rim: 0.12, env: 0.55, strip: 5.2, top: 2.2, room: 0.6, clear: 0.5, cr: 0.24, rough: 0.62, capRough: 0.48, capClear: 0.12, under: 0.42 },
  b: { hemi: 1.08, key: 0.62, rim: 0.14, env: 0.62, strip: 6.5, top: 2.6, room: 0.55, clear: 0.8, cr: 0.16, rough: 0.52, capRough: 0.4, capClear: 0.22, under: 0.46 },
  f: { hemi: 1.1, key: 0.73, rim: 0.18, env: 0.52, strip: 3.4, top: 2.1, room: 0.61, clear: 0, cr: 0.6, rough: 0.76, capRough: 0.58, capClear: 0, under: 0.45 },
  m: { hemi: 1.12, key: 0.66, rim: 0.16, env: 0.5, strip: 3.2, top: 2.0, room: 0.62, clear: 0, cr: 0.5, rough: 0.8, capRough: 0.62, capClear: 0, under: 0.44 },
  n: { hemi: 1.0, key: 0.8, rim: 0.2, env: 0.55, strip: 3.6, top: 2.2, room: 0.6, clear: 0.06, cr: 0.6, rough: 0.72, capRough: 0.55, capClear: 0, under: 0.46 }
};
export function studio(THREE, scene, renderer, v = 'f', ov) {
  const o = { ...(STUDIO[v] || STUDIO.f), ...ov }, env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.BoxGeometry(12, 8, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(o.room, o.room, o.room), side: THREE.BackSide })));
  const panel = (w, h, x, y, z, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, y * 0.4, 0); env.add(m); };
  panel(1.3, 6.5, -4.6, 0.2, -1.5, o.strip);       // left strip, a touch behind the bottle: long edge highlight
  if (o.fill) panel(1.3, 6.5, 4.6, 0.2, -1.5, o.strip); else panel(0.9, 6.5, 4.8, 0.2, -2.2, o.strip * 0.7);  // right strip, further round
  panel(7, 3, 0, 3.9, 1.5, o.top);                 // overhead softbox
  panel(5, 5, 0, 0.3, 5.6, o.top * 0.35);          // big dim front fill
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(env, 0.012).texture; scene.environmentIntensity = o.env;
  const hemi = new THREE.HemisphereLight(0xffffff, o.ground || 0xf6eef1, o.hemi); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xffffff, o.key); key.position.set(-2.7, 1.7, 2.3); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, o.rim); rim.position.set(3, 0.6, -1.4); scene.add(rim);
  if (o.fill) { const fill = new THREE.DirectionalLight(0xffffff, o.fill); fill.position.set(2.7, 1.7, 2.3); scene.add(fill); }
  return { hemi, key, rim, o };
}
export function sleeveMaterial(THREE, map, prof, caps, v = 'f', ov) {
  const o = { ...(STUDIO[v] || STUDIO.f), ...ov }, N = 1024, d = new Uint8Array(N * 4), e = new Uint8Array(N * 4), y0 = prof.y0, n = prof.r.length;
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < N; i++) {
    const y = y0 + (1 - (i + 0.5) / N) * n, cap = 1 - ss(caps.cap1 - 2, caps.cap1 + 3, y);        // 1 on the cap
    const under = ss(caps.cap1 - 1, caps.cap1 + 2, y) * (1 - ss(caps.cap1 + 3, caps.cap1 + 20, y)); // shadow line where the cap meets the neck
    const base = ss(y0 + n - 26, y0 + n - 2, y);                                                // the foot rolls under
    d[i * 4] = Math.round(255 * (cap * o.capClear / Math.max(o.clear, 1e-3) + (1 - cap)));      // R: clearcoat
    d[i * 4 + 1] = Math.round(255 * Math.min(1, cap * o.capRough + (1 - cap) * o.rough));       // G: roughness
    d[i * 4 + 3] = 255; e[i * 4] = e[i * 4 + 1] = e[i * 4 + 2] = Math.round(255 * ((1 - cap * (1 - (o.capAO ?? 1))) - o.under * under - (o.base ?? 0.2) * base)); e[i * 4 + 3] = 255;
  }
  const mk = a => { const t = new THREE.DataTexture(a, 1, N, THREE.RGBAFormat); t.needsUpdate = true; t.minFilter = t.magFilter = THREE.LinearFilter; return t; };
  const ctl = mk(d), ao = mk(e);
  return new THREE.MeshPhysicalMaterial({ map, metalness: 0, roughness: 1, roughnessMap: ctl, clearcoat: o.clear, clearcoatMap: ctl, clearcoatRoughness: o.cr, aoMap: ao, aoMapIntensity: 1 });
}
