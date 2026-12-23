
// ======================= MESH BUILDER =======================
const _c = new THREE.Color(), _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _eu = new THREE.Euler(), _p3 = new THREE.Vector3(), _s3 = new THREE.Vector3(), _n3 = new THREE.Matrix3();
const GC = {};
function gget(k, f) { if (!GC[k]) { let g = f(); if (g.index) g = g.toNonIndexed(); GC[k] = g; } return GC[k]; }
class MB {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = null; }
  add(g, x, y, z, col, sx, sy, sz, rx, ry, rz) {
    _eu.set(rx || 0, ry || 0, rz || 0); _q.setFromEuler(_eu); _m4.compose(_p3.set(x, y, z), _q, _s3.set(sx, sy, sz)); _n3.getNormalMatrix(_m4);
    _c.setHex(col); const e = _m4.elements, m = _n3.elements, P = g.attributes.position.array, N = g.attributes.normal.array;
    for (let i = 0; i < P.length; i += 3) {
      const a = P[i], b = P[i + 1], c = P[i + 2]; this.p.push(e[0] * a + e[4] * b + e[8] * c + e[12], e[1] * a + e[5] * b + e[9] * c + e[13], e[2] * a + e[6] * b + e[10] * c + e[14]);
      const q = N[i], r = N[i + 1], s = N[i + 2]; let nx = m[0] * q + m[3] * r + m[6] * s, ny = m[1] * q + m[4] * r + m[7] * s, nz = m[2] * q + m[5] * r + m[8] * s; const L = Math.hypot(nx, ny, nz) || 1;
      this.n.push(nx / L, ny / L, nz / L); this.c.push(_c.r, _c.g, _c.b);
    }
    return this;
  }
  box(w, h, d, x, y, z, col, rx, ry, rz) { return this.add(gget('b', () => new THREE.BoxGeometry(1, 1, 1)), x, y, z, col, w, h, d, rx, ry, rz); }
  sph(rx, ry, rz, x, y, z, col, lo) { return this.add(gget(lo ? 's0' : 's1', () => lo ? new THREE.IcosahedronGeometry(1, 1) : new THREE.SphereGeometry(1, 16, 12)), x, y, z, col, rx, ry, rz); }
  cyl(rt, rb, h, x, y, z, col, rx, ry, rz, seg) { const k = 'c' + (rt / Math.max(rt, rb)).toFixed(2) + '_' + (rb / Math.max(rt, rb)).toFixed(2) + '_' + (seg || 10), R = Math.max(rt, rb);
    return this.add(gget(k, () => new THREE.CylinderGeometry(rt / R, rb / R, 1, seg || 10)), x, y, z, col, R, h, R, rx, ry, rz); }
  cone(r, h, x, y, z, col, seg, rx, ry, rz) { return this.add(gget('k' + (seg || 7), () => new THREE.ConeGeometry(1, 1, seg || 7)), x, y, z, col, r, h, r, rx, ry, rz); }
  tor(r, t, x, y, z, col, rx, ry, rz) { return this.add(gget('t' + (t / r).toFixed(3), () => new THREE.TorusGeometry(1, t / r, 6, 24)), x, y, z, col, r, r, r, rx, ry, rz); }
  // revolve profile [[z,r],...] around z axis; sx squashes width
  fus(prof, x, y, col, sx, sy) { const g = new THREE.LatheGeometry(prof.map((q) => new THREE.Vector2(Math.max(q[1], 0.001), q[0])), 16).toNonIndexed(); return this.add(g, x, y, 0, col, sx || 1, 1, sy || 1, Math.PI / 2, 0, 0); }
  tri(a, b, c, col) { _c.setHex(col); const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const L = Math.hypot(x, y, z) || 1;
    for (const q of [a, b, c]) { this.p.push(q[0], q[1], q[2]); this.n.push(x / L, y / L, z / L); this.c.push(_c.r, _c.g, _c.b); } }
  prism(top, bot, col) { // two matching polygons (any winding), made double sided
    const n = top.length, both = (a, b, c) => { this.tri(a, b, c, col); this.tri(a, c, b, col); };
    for (let i = 1; i < n - 1; i++) { both(top[0], top[i], top[i + 1]); both(bot[0], bot[i], bot[i + 1]); }
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; both(top[i], bot[i], bot[j]); both(top[i], bot[j], top[j]); } }
  wing(pts, y, th, col, dih, one) { for (const s of one ? [1] : [1, -1]) { const f = (o) => pts.map((q) => [q[0] * s, y + q[0] * (dih || 0) + o, q[1]]); this.prism(f(th / 2), f(-th / 2), col); } return this; }
  fin(pts, x, th, col, lean) { const f = (o) => pts.map((q) => [x + o + q[1] * (lean || 0), q[1], q[0]]); this.prism(f(th / 2), f(-th / 2), col); return this; }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); if (this.u) g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.computeBoundingSphere(); return g; }
  mesh(m) { return new THREE.Mesh(this.geo(), m || VMAT); }
}
const VMAT = new THREE.MeshLambertMaterial({ vertexColors: true });
const AMAT = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 55, specular: 0x444444 });
const GLASS = new THREE.MeshPhongMaterial({ color: 0x8fd6ff, transparent: true, opacity: 0.34, shininess: 120, specular: 0xffffff, depthWrite: false });
const BM = {};
function bmat(c, o) { const k = c + JSON.stringify(o || 0); if (!BM[k]) BM[k] = new THREE.MeshBasicMaterial(Object.assign({ color: c }, o || {})); return BM[k]; }
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const discTex = canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 10, 128, 128, 127); gr.addColorStop(0, 'rgba(30,36,44,.55)'); gr.addColorStop(0.85, 'rgba(60,68,80,.38)'); gr.addColorStop(0.93, 'rgba(255,225,90,.65)'); gr.addColorStop(1, 'rgba(255,225,90,0)'); g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 127, 0, 7); g.fill();
  for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(255,255,255,' + (0.05 + (i % 5) * 0.03) + ')'; g.beginPath(); g.arc(128, 128, 20 + i * 2.6, i, i + 2.2); g.stroke(); } });
const discMat = new THREE.MeshBasicMaterial({ map: discTex, transparent: true, depthWrite: false, side: THREE.DoubleSide });
const glowTex = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 1, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
const GMATS = {};
function glow(col, size) { if (!GMATS[col]) GMATS[col] = new THREE.SpriteMaterial({ map: glowTex, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }); const s = new THREE.Sprite(GMATS[col]); s.scale.setScalar(size); return s; }

// ======================= PILOTS =======================
const pilotGeo = {};
function pilotMesh(i) {
  if (!pilotGeo[i]) {
    const o = PIL[i], m = new MB(), dk = 0x15181d;
    m.box(0.78, 0.62, 0.42, 0, -0.62, 0.08, o.t); m.box(0.2, 0.5, 0.05, 0, -0.6, -0.15, 0xffffff); m.cyl(0.12, 0.12, 0.6, -0.46, -0.72, -0.14, o.t, 0.8, 0, 0); m.cyl(0.12, 0.12, 0.6, 0.46, -0.72, -0.14, o.t, 0.8, 0, 0);
    const hr = o.big ? 0.46 : 0.4;
    if (o.hat === 'robot') { m.box(0.72, 0.64, 0.66, 0, 0, 0, o.s); m.box(0.6, 0.2, 0.06, 0, 0.06, -0.34, 0x102027); m.box(0.4, 0.06, 0.06, 0, -0.2, -0.34, 0x37474f); }
    else m.sph(hr, o.big ? 0.5 : hr, hr, 0, 0, 0, o.s);
    const ec = o.eye || dk;
    if (o.big) { m.sph(0.15, 0.2, 0.08, -0.18, 0.05, -0.4, 0x101010); m.sph(0.15, 0.2, 0.08, 0.18, 0.05, -0.4, 0x101010); }
    else { if (o.eyeP) { m.sph(0.13, 0.15, 0.07, -0.16, 0.05, -0.34, 0x212121); m.sph(0.13, 0.15, 0.07, 0.16, 0.05, -0.34, 0x212121); }
      m.sph(0.065, 0.08, 0.05, -0.15, 0.06, -0.385, o.eyeP ? 0xffffff : ec, 1); if (!o.patch) m.sph(0.065, 0.08, 0.05, 0.15, 0.06, -0.385, o.eyeP ? 0xffffff : ec, 1); }
    if (o.patch) { m.sph(0.12, 0.12, 0.05, 0.15, 0.06, -0.37, 0x111111); m.box(0.8, 0.04, 0.8, 0, 0.12, 0, 0x111111, 0, 0, 0.18); }
    if (o.sn) { m.sph(0.19, 0.14, 0.2, 0, -0.12, -0.36, o.sn); m.sph(0.06, 0.05, 0.05, 0, -0.05, -0.55, dk, 1); }
    if (o.beard) { m.sph(0.3, 0.3, 0.2, 0, -0.28, -0.22, o.beard, 1); }
    if (o.band) { m.cyl(0.41, 0.41, 0.12, 0, 0.18, 0, o.band); m.box(0.08, 0.3, 0.04, 0.12, 0.1, 0.42, o.band, 0, 0, 0.4); }
    if (o.vis) m.box(0.62, 0.1, 0.1, 0, 0.07, -0.36, o.vis);
    if (o.gog) { m.cyl(0.42, 0.42, 0.09, 0, 0.24, 0, 0x5d4037); m.cyl(0.13, 0.13, 0.1, -0.15, 0.28, -0.36, 0x80deea, 1.3, 0, 0); m.cyl(0.13, 0.13, 0.1, 0.15, 0.28, -0.36, 0x80deea, 1.3, 0, 0); }
    const H = o.hat, h = o.h;
    if (H === 'helm') { m.sph(0.47, 0.45, 0.47, 0, 0.1, 0.06, h); m.sph(0.38, 0.19, 0.24, 0, 0.08, -0.29, o.v); m.sph(0.12, 0.17, 0.17, -0.44, -0.02, 0.02, 0x263238, 1); m.sph(0.12, 0.17, 0.17, 0.44, -0.02, 0.02, 0x263238, 1); m.box(0.3, 0.04, 0.04, -0.2, -0.24, -0.38, 0x263238, 0, 0.4, 0); if (o.stripe) m.box(0.14, 0.06, 0.8, 0, 0.53, 0.06, o.stripe); }
    if (H === 'dome') { m.sph(0.55, 0.54, 0.55, 0, 0.04, 0.05, h); m.sph(0.42, 0.33, 0.3, 0, 0.04, -0.31, o.v); m.cyl(0.42, 0.46, 0.14, 0, -0.42, 0, 0x90a4ae); }
    if (H === 'fire') { m.sph(0.46, 0.4, 0.48, 0, 0.16, 0.03, h); m.cyl(0.62, 0.66, 0.05, 0, 0.12, 0.06, h, 0, 0, 0, 14); m.box(0.24, 0.26, 0.05, 0, 0.32, -0.44, 0xe53935); m.box(0.08, 0.1, 0.72, 0, 0.55, 0.04, 0xffecb3); }
    if (H === 'cap') { m.cyl(0.5, 0.42, 0.2, 0, 0.32, 0.02, h, 0, 0, 0, 14); m.box(0.56, 0.05, 0.3, 0, 0.22, -0.42, 0x111111); m.sph(0.08, 0.08, 0.04, 0, 0.33, -0.47, 0xffd54f, 1); m.box(0.62, 0.13, 0.08, 0, 0.06, -0.36, 0x111111); }
    if (o.mcap) { m.cyl(0.4, 0.34, 0.16, 0, 0.42, 0, o.mcap); m.box(0.44, 0.04, 0.24, 0, 0.34, -0.36, 0x111111); m.sph(0.07, 0.07, 0.03, 0, 0.43, -0.38, 0xffd54f, 1); }
    if (H === 'pirate') { m.sph(0.44, 0.24, 0.44, 0, 0.28, 0.02, h); m.box(1.1, 0.4, 0.12, 0, 0.36, -0.28, h); m.box(1.12, 0.05, 0.14, 0, 0.56, -0.28, 0xffd54f); m.sph(0.1, 0.1, 0.04, 0, 0.38, -0.36, 0xffffff, 1); m.box(0.2, 0.04, 0.05, 0, 0.27, -0.36, 0xffffff); }
    if (H === 'wiz') { m.cyl(0.62, 0.62, 0.05, 0, 0.24, 0, h, 0, 0, 0, 14); m.cone(0.4, 0.95, 0, 0.7, 0.05, h, 12, 0.12); m.sph(0.09, 0.09, 0.04, -0.12, 0.52, -0.32, 0xffeb3b, 1); m.sph(0.06, 0.06, 0.03, 0.14, 0.74, -0.22, 0xffeb3b, 1); }
    if (H === 'knight') { m.sph(0.48, 0.48, 0.48, 0, 0.03, 0.02, h); m.box(0.62, 0.08, 0.1, 0, 0.08, -0.44, 0x1b1b1b); m.box(0.08, 0.4, 0.1, 0, -0.08, -0.47, 0xb8860b); m.sph(0.1, 0.3, 0.36, 0, 0.6, 0.14, o.plume, 1); }
    if (H === 'fur') { m.sph(0.5, 0.48, 0.42, 0, 0.1, 0.14, h, 1); m.sph(0.3, 0.2, 0.16, 0, -0.3, -0.2, h, 1); }
    const E = o.ear;
    for (const s of [-1, 1]) {
      if (E === 'cat' || E === 'fox') { const b = E === 'fox' ? 1.35 : 1; m.cone(0.15 * b, 0.34 * b, 0.24 * s, 0.42, 0.02, o.s, 5, 0, 0, -0.3 * s); m.cone(0.08 * b, 0.2 * b, 0.24 * s, 0.4, -0.08, 0xffb3c7, 5, 0, 0, -0.3 * s); }
      if (E === 'bear' || E === 'panda') m.sph(0.15, 0.15, 0.08, 0.3 * s, 0.34, 0.04, E === 'panda' ? 0x212121 : o.s);
      if (E === 'horn') m.cone(0.09, 0.42, 0.3 * s, 0.48, 0.05, 0xfff3d0, 6, 0, 0, -0.45 * s);
      if (E === 'ant') { m.cyl(0.02, 0.02, 0.34, 0.2 * s, 0.56, 0, 0x455a64, 0, 0, -0.35 * s, 5); m.sph(0.08, 0.08, 0.08, 0.26 * s, 0.74, 0, o.eye || 0xffeb3b, 1); }
    }
    if (E === 'spike') for (let k = 0; k < 4; k++) m.cone(0.09, 0.2, 0, 0.44 - k * 0.13, 0.06 + k * 0.13, 0xffb300, 5, 0.5 + k * 0.3);
    pilotGeo[i] = m.geo();
  }
  return new THREE.Mesh(pilotGeo[i], VMAT);
}

// ======================= AIRCRAFT =======================
function heliHull(D, A, B, o) { // generic single-rotor fuselage; nose = -Z, skids at y=0
  o = o || {}; const m = D.m, w = o.w || 1.2, L = o.L || 6.4, y = o.y || 1.75, dk = 0x20262e;
  m.sph(w, 1.22, 2.05, 0, y, 0.75, A); m.sph(w * 0.92, 0.66, 1.85, 0, y - 0.74, -1.3, B); m.box(w * 2.03, 0.26, 2.7, 0, y - 0.12, 0.8, B);
  D.g.sph(w * 0.93, 1.06, 1.75, 0, y + 0.14, -1.25, 0xffffff);
  for (const s of [-1, 1]) { m.box(0.07, 1.25, 0.08, w * 0.62 * s, y + 0.42, -2.2, A, -0.75, 0, 0.22 * s); m.box(0.05, 0.75, 0.9, w * 0.985 * s, y + 0.36, 0.45, 0x16324a); m.box(0.05, 0.6, 0.6, w * 0.93 * s, y + 0.34, 1.45, 0x16324a); }
  m.box(0.07, 1.3, 0.08, 0, y + 0.52, -2.3, A, -0.8);
  m.fus([[2.0, 0.62], [3.4, 0.42], [L + 0.7, 0.2], [L + 0.9, 0.02]], 0, y + 0.3, A);
  m.box(0.98, 0.62, 2.3, 0, y + 1.25, 0.65, B); m.cyl(0.26, 0.3, 0.5, -0.36, y + 1.3, 1.95, dk, Math.PI / 2); m.cyl(0.26, 0.3, 0.5, 0.36, y + 1.3, 1.95, dk, Math.PI / 2);
  m.cyl(0.13, 0.18, 0.75, 0, y + 1.8, 0.2, dk); m.cyl(0.3, 0.3, 0.2, 0, y + 2.1, 0.2, dk);
  m.fin([[L - 0.5, y + 0.3], [L + 0.3, y + 1.9], [L + 1.0, y + 1.9], [L + 0.8, y + 0.2]], 0, 0.14, B); m.fin([[L, y + 0.2], [L + 0.5, y - 0.65], [L + 0.85, y - 0.65], [L + 0.7, y + 0.2]], 0, 0.12, B);
  m.wing([[0, L - 1.6], [1.35, L - 1.4], [1.35, L - 0.9], [0, L - 0.8]], y + 0.32, 0.09, B);
  if (!o.wheels) for (const s of [-1, 1]) { m.cyl(0.075, 0.075, 4.3, 1.18 * s, 0.09, 0, dk, Math.PI / 2); m.cyl(0.075, 0.075, 0.6, 1.18 * s, 0.26, -2.35, dk, 0.75); for (const z of [-1.0, 1.2]) m.cyl(0.055, 0.055, 1.15, 1.0 * s, 0.55, z, dk, 0, 0, 0.38 * s); }
  else { for (const s of [-1, 1]) { m.cyl(0.34, 0.34, 0.26, 1.22 * s, 0.34, -0.6, 0x111111, 0, 0, Math.PI / 2, 12); m.box(0.12, 0.8, 0.14, 1.05 * s, 0.75, -0.6, dk); } m.cyl(0.26, 0.26, 0.2, 0, 0.26, L - 0.9, 0x111111, 0, 0, Math.PI / 2, 12); m.box(0.1, 1.5, 0.12, 0, 1.0, L - 0.9, dk); }
  D.rot.push({ x: 0, y: y + 2.22, z: 0.2, r: o.r || 5.7, n: o.n || 4, ax: 'y', c: o.rc }); D.rot.push({ x: 0.24, y: y + 1.55, z: L + 0.6, r: o.tr || 1.05, n: 3, ax: 'x', c: o.rc });
  D.nav = [w + 0.05, y, 0.8, L + 0.9, y + 1.2]; D.eye = [0, y + 0.52, -1.35]; D.pil = [0.0, y + 0.32, -1.5, 1.02]; D.cam = 17;
}
const BUILD = [
  (D) => { heliHull(D, 0xe0261c, 0xffffff); const m = D.m; for (const s of [-1, 1]) { m.box(0.04, 0.62, 0.2, 1.23 * s, 1.95, 1.0, 0xffffff); m.box(0.04, 0.2, 0.62, 1.23 * s, 1.95, 1.0, 0xffffff); } m.cyl(0.13, 0.13, 0.8, 1.3, 3.1, 0.2, 0xffc107, 0, 0, Math.PI / 2); },
  (D) => { heliHull(D, 0xff6d00, 0xfafafa, { w: 1.3, wheels: 1, r: 6 }); const m = D.m; for (const s of [-1, 1]) { m.sph(0.36, 0.36, 1.2, 1.52 * s, 1.0, 1.2, 0xfafafa); m.box(0.05, 1.1, 0.35, 1.29 * s, 1.9, 2.05, 0x0d47a1, 0.35); } m.sph(0.34, 0.34, 0.34, 0, 1.0, -3.0, 0x212121); },
  (D) => { const m = D.m, A = 0x5b6b3c, B = 0x46542e, dk = 0x20262e; m.box(2.3, 2.1, 9.2, 0, 2.0, 0.6, A); m.cyl(1.05, 1.15, 9.2, 0, 2.85, 0.6, A, Math.PI / 2, 0, 0, 14); m.sph(1.12, 1.0, 1.6, 0, 1.65, -4.0, B); D.g.sph(1.1, 0.98, 1.35, 0, 2.35, -4.1, 0xffffff);
    m.box(1.2, 1.5, 1.7, 0, 3.6, -3.2, B); m.box(1.3, 2.6, 2.0, 0, 4.1, 4.6, B); for (const s of [-1, 1]) { m.sph(0.42, 0.5, 3.6, 1.3 * s, 1.1, 0.4, B); m.cyl(0.45, 0.5, 1.8, 1.0 * s, 4.1, 4.4, dk, Math.PI / 2); for (const z of [-2.4, 3.6]) m.cyl(0.42, 0.42, 0.34, 1.2 * s, 0.42, z, 0x111111, 0, 0, Math.PI / 2, 12); for (let k = 0; k < 4; k++) m.cyl(0.24, 0.24, 0.05, 1.16 * s, 2.5, -1.6 + k * 1.6, 0x16324a, 0, 0, Math.PI / 2, 12); }
    m.cyl(0.18, 0.22, 0.8, 0, 4.6, -3.2, dk); m.cyl(0.18, 0.22, 0.8, 0, 5.7, 4.6, dk); D.rot.push({ x: 0, y: 5.0, z: -3.2, r: 6.0, n: 3, ax: 'y' }, { x: 0, y: 6.1, z: 4.6, r: 6.0, n: 3, ax: 'y', rev: 1 }); D.nav = [1.3, 2.2, 0.5, 5.4, 4.8]; D.eye = [0, 2.75, -4.2]; D.pil = [0, 2.5, -4.3, 1]; D.cam = 22; },
  (D) => { const m = D.m, A = 0x4a5232, B = 0x353c25, dk = 0x1b1f17; m.fus([[-4.3, 0.1], [-3.9, 0.45], [-2.6, 0.8], [0, 0.95], [2.2, 0.75], [4.2, 0.36], [7.2, 0.2], [7.3, 0]], 0, 1.75, A); D.g.sph(0.66, 0.8, 1.9, 0, 2.45, -1.7, 0xffffff); m.box(0.08, 0.9, 0.08, 0, 2.95, -1.4, B); m.box(1.3, 0.05, 0.08, 0, 2.6, -2.5, B); m.box(1.5, 0.05, 0.1, 0, 2.7, -0.6, B);
    m.sph(0.42, 0.42, 0.5, 0, 1.35, -4.2, dk); m.cyl(0.07, 0.07, 1.6, 0, 0.85, -3.1, dk, Math.PI / 2); m.box(0.4, 0.5, 0.7, 0, 1.0, -2.5, dk); for (const s of [-1, 1]) { m.cyl(0.42, 0.45, 2.3, 0.95 * s, 2.55, 0.9, B, Math.PI / 2); m.cyl(0.26, 0.26, 0.3, 0.95 * s, 2.55, 2.15, 0x111111, Math.PI / 2); m.cyl(0.32, 0.32, 1.5, 1.75 * s, 1.35, 0.3, dk, Math.PI / 2); m.cyl(0.32, 0.32, 1.5, 2.55 * s, 1.4, 0.3, 0x5b6340, Math.PI / 2); for (let k = 0; k < 4; k++) m.cyl(0.09, 0.09, 0.08, 1.75 * s + (k % 2 ? 0.13 : -0.13), 1.35 + (k > 1 ? 0.13 : -0.13), -0.48, 0xd84315, Math.PI / 2); m.cyl(0.4, 0.4, 0.3, 1.2 * s, 0.4, -1.3, 0x111111, 0, 0, Math.PI / 2, 12); m.box(0.13, 1.0, 0.16, 1.0 * s, 0.95, -1.3, B); }
    m.wing([[0.7, -0.4], [2.9, 0], [2.9, 0.8], [0.7, 1.1]], 1.85, 0.14, A); m.fin([[5.6, 1.9], [6.6, 3.9], [7.4, 3.9], [7.2, 1.7]], 0, 0.18, B); m.wing([[0, 6.6], [1.7, 6.8], [1.7, 7.4], [0, 7.4]], 1.8, 0.1, B); m.cyl(0.16, 0.2, 0.9, 0, 3.3, 0.3, dk); m.sph(0.4, 0.22, 0.4, 0, 4.05, 0.3, B); m.cyl(0.25, 0.25, 0.2, 0, 0.25, 6.4, 0x111111, 0, 0, Math.PI / 2); m.box(0.1, 1.2, 0.1, 0, 0.9, 6.4, B);
    D.rot.push({ x: 0, y: 3.72, z: 0.3, r: 5.9, n: 4, ax: 'y' }, { x: 0.3, y: 3.4, z: 6.9, r: 1.1, n: 4, ax: 'x' }); D.nav = [2.95, 1.9, 0.4, 7.4, 3.9]; D.eye = [0, 2.65, -2.0]; D.pil = [0, 2.42, -2.0, 0.82]; D.cam = 17; },
  (D) => { heliHull(D, 0x1746b0, 0xffffff, { w: 1.12, n: 5, r: 5.4 }); const m = D.m; m.box(1.3, 0.12, 0.34, 0, 3.02, -0.5, 0x222222); D.bar = [[-0.45, 3.16, -0.5, 0xff1744], [0.45, 3.16, -0.5, 0x2979ff]]; for (const s of [-1, 1]) { m.sph(0.05, 0.34, 0.34, 1.13 * s, 1.7, 0.95, 0xffd54f); m.box(0.03, 0.2, 3, 0.32 * s, 2.05, 4.4, 0xffffff); } m.sph(0.3, 0.3, 0.3, 0, 0.85, -2.6, 0x111111); m.cyl(0.24, 0.2, 0.4, 0.8, 0.75, -1.6, 0xeeeeee, 1.2); },
  (D) => { const m = D.m, A = 0xd91e18, B = 0xffc400, dk = 0x20262e; m.sph(1.15, 1.15, 1.6, 0, 2.6, -3.0, A); D.g.sph(1.08, 0.95, 1.4, 0, 2.85, -3.4, 0xffffff); m.box(0.95, 0.9, 7.0, 0, 3.5, 0.8, A); m.fus([[3.6, 0.55], [8.2, 0.25], [8.4, 0]], 0, 3.6, A); m.box(2.1, 1.75, 3.7, 0, 1.75, 0.9, B); m.box(2.14, 0.32, 3.74, 0, 1.75, 0.9, A); m.box(0.2, 0.9, 0.2, 0, 2.9, -0.6, dk); m.cyl(0.16, 0.16, 2.4, 0, 1.0, 3.2, 0x546e7a, 0.5);
    for (const s of [-1, 1]) { m.cyl(0.42, 0.46, 2.2, 0.72 * s, 4.15, -0.4, 0x455a64, Math.PI / 2); m.box(0.18, 0.18, 0.2, 1.4 * s, 3.2, 1.9, dk); m.box(1.7, 0.16, 0.22, 1.2 * s, 2.7, 2.6, dk, 0, 0, -0.5 * s); m.box(0.15, 2.2, 0.16, 2.0 * s, 1.35, 2.6, dk); m.cyl(0.42, 0.42, 0.32, 2.0 * s, 0.42, 2.6, 0x111111, 0, 0, Math.PI / 2, 12); } m.cyl(0.3, 0.3, 0.26, 0, 0.3, -3.0, 0x111111, 0, 0, Math.PI / 2, 12); m.box(0.13, 1.2, 0.13, 0, 0.95, -3.0, dk);
    m.fin([[7.4, 3.6], [8.0, 5.5], [8.9, 5.5], [8.6, 3.5]], 0, 0.18, B); m.wing([[0, 8.2], [1.6, 8.3], [1.6, 8.8], [0, 8.9]], 5.4, 0.1, B, 0, 1); m.cyl(0.2, 0.25, 0.8, 0, 4.4, 0.5, dk); D.rot.push({ x: 0, y: 4.9, z: 0.5, r: 6.7, n: 6, ax: 'y' }, { x: 0.25, y: 5.2, z: 8.6, r: 1.25, n: 4, ax: 'x' }); D.nav = [2.1, 2.8, 2.6, 8.9, 5.4]; D.eye = [0, 3.1, -3.4]; D.pil = [0, 2.95, -3.5, 1]; D.cam = 20; },
  (D) => { heliHull(D, 0x15171c, 0xd4a017, { w: 1.18, L: 6.6, n: 5, rc: 0x2b2b2b }); const m = D.m; for (const s of [-1, 1]) { m.box(0.03, 0.09, 4.2, 0.34 * s, 2.15, 4.2, 0xd4a017); m.box(0.03, 0.08, 3.0, 1.23 * s, 2.35, 0.7, 0xffe082); } m.sph(0.4, 0.4, 0.75, 0, 3.05, -0.3, 0x15171c); },
  (D) => { const m = D.m, A = 0x7d8791, B = 0x59626b, dk = 0x20262e; m.fus([[-5.4, 0.1], [-5.0, 0.6], [-3.6, 1.1], [3.2, 1.15], [6.4, 0.5], [6.8, 0.1]], 0, 1.95, A, 1, 1.05); D.g.sph(0.98, 0.82, 1.5, 0, 2.5, -3.9, 0xffffff); m.wing([[0, -1.3], [6.3, -1.0], [6.3, 0.9], [0, 1.1]], 3.2, 0.32, A); m.wing([[0, 5.6], [2.3, 5.9], [2.3, 7.0], [0, 7.0]], 2.7, 0.14, B); for (const s of [-1, 1]) { m.fin([[5.7, 2.2], [6.1, 4.5], [7.0, 4.5], [7.1, 2.2]], 2.3 * s, 0.16, A); m.cyl(0.35, 0.35, 0.3, 1.25 * s, 0.35, 0.8, 0x111111, 0, 0, Math.PI / 2, 12); m.box(0.8, 0.7, 2.2, 1.0 * s, 1.15, 0.8, B); } m.cyl(0.28, 0.28, 0.22, 0, 0.28, -3.6, 0x111111, 0, 0, Math.PI / 2, 12); m.box(0.1, 0.7, 0.1, 0, 0.7, -3.6, dk);
    for (const s of [-1, 1]) D.rot.push({ x: 6.3 * s, y: 3.3, z: 0, r: 4.6, n: 3, ax: 'y', off: 1.9, tilt: 1, nac: B, rev: s < 0 }); D.nav = [6.9, 3.2, 0, 7, 4.4]; D.eye = [0, 2.75, -4.0]; D.pil = [0, 2.55, -4.0, 0.9]; D.cam = 22; },
  (D) => { heliHull(D, 0x23272d, 0x14171b, { w: 1.3, L: 7.2, wheels: 1, n: 4, r: 6.3, tr: 1.2, rc: 0x111111 }); const m = D.m; for (const s of [-1, 1]) { m.box(0.05, 1.3, 1.5, 1.3 * s, 1.85, 0.4, 0x30363d); m.cyl(0.36, 0.42, 2.3, 0.85 * s, 3.05, 0.7, 0x14171b, Math.PI / 2); } m.wing([[0, 7.2], [2.0, 7.5], [2.0, 8.2], [0, 8.3]], 2.0, 0.12, 0x14171b); },
  (D) => { heliHull(D, 0xf4f8fb, 0x00acc1, { w: 1.32, L: 6.8, r: 6.1, n: 5 }); const m = D.m; for (const s of [-1, 1]) { m.box(0.5, 0.08, 5.2, 1.18 * s, 0.05, 0, 0xff7043); m.box(0.04, 0.5, 1.0, 0.36 * s, 2.05, 4.4, 0xff7043); m.sph(0.35, 0.35, 1.3, 1.5 * s, 1.1, 1.0, 0x00838f); } m.box(0.9, 0.2, 0.3, 0, 0.8, -3.0, 0xffeb3b); },
  // ---- airplanes ----
  (D) => { const m = D.m, A = 0xffffff, B = 0x1e6fd0, dk = 0x20262e; m.fus([[-3.6, 0.3], [-3.3, 0.6], [-1.9, 0.78], [0.8, 0.88], [4.9, 0.25], [5.3, 0.1]], 0, 1.55, A, 0.95, 1.1); m.box(1.72, 0.2, 7.2, 0, 1.45, 0.3, B); D.g.box(1.45, 0.85, 2.4, 0, 2.45, -0.5, 0xffffff); m.box(1.5, 0.1, 2.9, 0, 2.9, -0.3, A); for (const s of [-1, 1]) { m.box(0.07, 0.85, 0.07, 0.72 * s, 2.45, -1.7, B, -0.3); m.box(0.07, 0.8, 0.07, 0.72 * s, 2.45, 0.7, B); m.cyl(0.05, 0.05, 3.1, 1.95 * s, 2.15, -0.5, dk, 0, 0, -1.05 * s); m.cyl(0.3, 0.3, 0.2, 1.3 * s, 0.3, -0.1, 0x111111, 0, 0, Math.PI / 2, 12); m.cyl(0.06, 0.06, 1.1, 1.0 * s, 0.7, -0.1, dk, 0, 0, 0.7 * s); m.box(1.4, 0.18, 1.55, 5.0 * s, 2.98, -0.55, B); } m.wing([[0, -1.4], [5.7, -1.2], [5.7, 0.2], [0, 0.4]], 2.96, 0.16, A); m.wing([[0, 4.1], [2.0, 4.4], [2.0, 5.3], [0, 5.3]], 1.75, 0.1, A); m.fin([[3.9, 1.8], [4.9, 3.6], [5.6, 3.6], [5.4, 1.6]], 0, 0.12, B); m.cyl(0.26, 0.26, 0.18, 0, 0.26, -2.9, 0x111111, 0, 0, Math.PI / 2, 12); m.box(0.08, 0.8, 0.08, 0, 0.7, -2.9, dk); m.cone(0.3, 0.55, 0, 1.55, -3.9, B, 10, -Math.PI / 2);
    D.rot.push({ x: 0, y: 1.55, z: -3.75, r: 1.45, n: 2, ax: 'z' }); D.nav = [5.8, 2.96, -0.5, 5.6, 3.6]; D.eye = [0, 2.42, -0.7]; D.pil = [0, 2.3, -0.8, 0.8]; D.cam = 16; },
  (D) => { const m = D.m, A = 0x8a95a1, B = 0x6b7682, dk = 0x2a3038; m.fus([[-7.0, 0.02], [-5.6, 0.42], [-3.4, 0.8], [0, 0.95], [4.6, 0.85]], 0, 1.75, A, 1.15, 0.85); m.box(2.9, 0.95, 6.8, 0, 1.6, 1.4, A); m.wing([[0.9, -2.2], [1.6, -1.2], [5.4, 2.6], [5.4, 3.6], [0.9, 4.2]], 1.75, 0.15, A); m.wing([[1.0, 4.4], [3.4, 5.6], [3.4, 6.6], [1.0, 6.4]], 1.7, 0.12, B); D.g.sph(0.52, 0.58, 1.6, 0, 2.35, -3.3, 0xffffff); for (const s of [-1, 1]) { m.fin([[3.2, 2.0], [4.8, 4.2], [5.9, 4.2], [5.7, 2.0]], 1.2 * s, 0.13, B, 0); m.box(0.75, 0.8, 0.25, 1.15 * s, 1.55, -2.1, dk, 0, 0.35 * s, 0); m.cyl(0.55, 0.62, 0.9, 0.62 * s, 1.65, 5.1, dk, Math.PI / 2); m.cyl(0.32, 0.32, 0.24, 1.3 * s, 0.32, 1.6, 0x111111, 0, 0, Math.PI / 2, 12); m.box(0.12, 0.9, 0.12, 1.3 * s, 0.8, 1.6, dk); D.fl.push([0.62 * s, 1.65, 5.6, 0.48, 0xff8a1f]); m.cyl(0.14, 0.14, 2.6, 3.5 * s, 1.5, 2.2, 0xf5f5f5, Math.PI / 2); } m.cyl(0.26, 0.26, 0.2, 0, 0.26, -3.6, 0x111111, 0, 0, Math.PI / 2, 12); m.box(0.1, 1.0, 0.1, 0, 0.8, -3.6, dk);
    D.nav = [5.5, 1.8, 3, 6, 4.2]; D.eye = [0, 2.5, -3.5]; D.pil = [0, 2.3, -3.5, 0.72]; D.cam = 20; },
  (D) => { const m = D.m, A = 0xffffff, B = 0x1565c0; m.fus([[-9.6, 0.1], [-9.0, 0.9], [-7.4, 1.45], [5.2, 1.5], [9.6, 0.5], [10.2, 0.1]], 0, 3.0, A); m.sph(1.15, 0.75, 2.6, 0, 4.05, -5.8, A); m.box(3.06, 0.22, 12.4, 0, 2.75, -1.0, B); for (const s of [-1, 1]) for (let k = 0; k < 14; k++) m.box(0.05, 0.3, 0.3, 1.49 * s, 3.3, -6 + k * 0.82, 0x16324a); D.g.sph(1.1, 0.5, 0.9, 0, 3.6, -8.4, 0xffffff); m.box(1.75, 0.36, 0.7, 0, 3.68, -8.55, 0x16324a, -0.5); m.wing([[1.2, -2.4], [9.6, 2.9], [9.6, 4.1], [1.2, 2.2]], 2.3, 0.3, 0xdfe6ec, 0.07); m.wing([[0, 7.6], [3.6, 9.3], [3.6, 10.2], [0, 9.8]], 3.5, 0.16, 0xdfe6ec); m.fin([[6.7, 4.0], [9.0, 7.4], [10.4, 7.4], [9.9, 3.4]], 0, 0.24, B); for (const s of [-1, 1]) for (const q of [[3.8, -1.2], [6.6, 0.7]]) { m.cyl(0.62, 0.52, 2.3, q[0] * s, 1.75, q[1], 0xf5f5f5, -Math.PI / 2); m.cyl(0.52, 0.52, 0.1, q[0] * s, 1.75, q[1] - 1.16, 0x263238, Math.PI / 2); D.fl.push([q[0] * s, 1.75, q[1] + 1.2, 0.3, 0xffb060]); } for (const s of [-1, 1]) for (const z of [0.2, 1.3]) m.cyl(0.42, 0.42, 0.4, 1.5 * s, 0.42, z, 0x111111, 0, 0, Math.PI / 2, 12); m.box(2.8, 1.2, 0.3, 0, 1.2, 0.75, 0x90a4ae); m.cyl(0.36, 0.36, 0.4, 0, 0.36, -7, 0x111111, 0, 0, Math.PI / 2, 12); m.box(0.16, 1.4, 0.16, 0, 1.1, -7, 0x90a4ae);
    D.nav = [9.7, 3.0, 3.4, 10.4, 7.4]; D.eye = [0, 3.9, -8.6]; D.pil = [0, 3.75, -8.35, 0.7]; D.cam = 30; },
  (D) => { const m = D.m, A = 0xe21b1b, B = 0xffffff, dk = 0x20262e; m.fus([[-2.9, 0.45], [-2.6, 0.72], [-1.2, 0.76], [1.2, 0.68], [4.2, 0.2], [4.4, 0]], 0, 1.5, A); m.wing([[0, -1.9], [4.4, -1.7], [4.6, -0.6], [0, -0.5]], 1.15, 0.15, A); m.wing([[0, -2.2], [4.6, -2.0], [4.8, -0.9], [0, -0.8]], 3.0, 0.15, A); for (const s of [-1, 1]) { for (const x of [3.6]) { m.box(0.07, 1.85, 0.12, x * s, 2.08, -1.7, dk, 0.1); m.box(0.07, 1.85, 0.12, x * s, 2.08, -0.9, dk, 0.1); } m.box(0.07, 1.0, 0.1, 0.45 * s, 2.55, -1.5, dk, 0, 0, 0.2 * s); m.box(0.95, 0.17, 1.12, 2.4 * s, 3.0, -1.5, B); m.box(0.95, 0.17, 1.12, 2.4 * s, 1.15, -1.18, B); m.cyl(0.34, 0.34, 0.2, 0.95 * s, 0.34, -1.5, 0x111111, 0, 0, Math.PI / 2, 12); m.cyl(0.06, 0.06, 0.95, 0.7 * s, 0.75, -1.5, dk, 0, 0, 0.5 * s); } m.fin([[3.2, 1.6], [3.9, 3.0], [4.6, 3.0], [4.7, 1.4]], 0, 0.12, B); m.wing([[0, 3.4], [1.7, 3.6], [1.7, 4.4], [0, 4.5]], 1.6, 0.1, A); D.g.sph(0.45, 0.35, 0.3, 0, 2.3, -0.75, 0xffffff); m.cone(0.34, 0.6, 0, 1.5, -3.1, 0xffd54f, 10, -Math.PI / 2); m.cyl(0.16, 0.16, 0.12, 0, 0.7, 4.2, 0x111111, 0, 0, Math.PI / 2);
    D.rot.push({ x: 0, y: 1.5, z: -3.15, r: 1.4, n: 2, ax: 'z' }); D.nav = [4.8, 3.0, -1.4, 4.7, 3.0]; D.eye = [0, 2.5, 0.1]; D.pil = [0, 2.42, 0.1, 0.85]; D.cam = 15; },
  (D) => { const m = D.m, A = 0xffd21f, B = 0x0277bd, dk = 0x20262e; m.fus([[-3.6, 0.35], [-3.3, 0.66], [-1.8, 0.85], [1.2, 0.92], [5.2, 0.28], [5.6, 0.1]], 0, 2.45, A); m.box(1.78, 0.22, 7.2, 0, 2.3, 0.4, B); D.g.box(1.5, 0.85, 2.3, 0, 3.3, -0.8, 0xffffff); m.box(1.55, 0.12, 3.0, 0, 3.78, -0.4, A); m.wing([[0, -1.6], [6.4, -1.4], [6.4, 0.1], [0, 0.3]], 3.86, 0.18, A); for (const s of [-1, 1]) { m.box(0.07, 0.85, 0.07, 0.75 * s, 3.3, -1.95, B, -0.3); m.box(1.2, 0.2, 1.6, 5.8 * s, 3.87, -0.65, B); m.sph(0.42, 0.42, 3.2, 1.55 * s, 0.42, -0.5, 0xffffff); m.box(0.5, 0.1, 5.0, 1.55 * s, 0.75, -0.4, B); for (const z of [-1.8, 0.9]) m.cyl(0.07, 0.07, 1.4, 1.2 * s, 1.4, z, dk, 0, 0, 0.5 * s); m.cyl(0.05, 0.05, 3.5, 2.2 * s, 3.0, -0.6, dk, 0, 0, -1.0 * s); } m.cyl(0.05, 0.05, 3.1, 0, 0.9, -1.8, dk, 0, 0, Math.PI / 2); m.fin([[4.0, 2.7], [5.0, 4.7], [5.9, 4.7], [5.7, 2.4]], 0, 0.14, B); m.wing([[0, 4.5], [2.1, 4.8], [2.1, 5.7], [0, 5.7]], 2.7, 0.1, A); m.cone(0.34, 0.6, 0, 2.45, -3.9, B, 10, -Math.PI / 2);
    D.rot.push({ x: 0, y: 2.45, z: -3.8, r: 1.6, n: 3, ax: 'z' }); D.nav = [6.5, 3.86, -0.6, 5.9, 4.7]; D.eye = [0, 3.3, -0.9]; D.pil = [0, 3.15, -1.0, 0.8]; D.cam = 17; },
  (D) => { const m = D.m, A = 0x2b3038, B = 0x1d2127; m.wing([[0, -4.4], [9.0, 2.2], [9.4, 3.4], [6.2, 1.9], [3.8, 4.2], [1.9, 2.6], [0, 4.4]], 1.55, 0.3, A); m.sph(1.5, 0.75, 3.7, 0, 1.75, -0.4, A); m.sph(0.9, 0.5, 2.1, 1.9, 1.7, 0.4, B); m.sph(0.9, 0.5, 2.1, -1.9, 1.7, 0.4, B); D.g.sph(0.85, 0.62, 1.2, 0, 2.15, -2.0, 0xffffff); for (const s of [-1, 1]) { m.box(0.9, 0.3, 0.2, 1.9 * s, 1.95, -1.3, 0x0a0a0a); m.cyl(0.34, 0.34, 0.3, 2.2 * s, 0.34, 0.6, 0x111111, 0, 0, Math.PI / 2, 12); m.box(0.14, 1.1, 0.14, 2.2 * s, 0.9, 0.6, B); D.fl.push([1.9 * s, 1.68, 2.5, 0.34, 0xff9d5c]); } m.cyl(0.28, 0.28, 0.22, 0, 0.28, -2.6, 0x111111, 0, 0, Math.PI / 2, 12); m.box(0.12, 1.1, 0.12, 0, 0.85, -2.6, B);
    D.nav = [9.4, 1.6, 3.0, 4.4, 1.7]; D.eye = [0, 2.4, -2.1]; D.pil = [0, 2.12, -2.0, 0.75]; D.cam = 24; },
  (D) => { const m = D.m, A = 0x6d7a5a, B = 0x55614a, dk = 0x20262e; m.fus([[-7.0, 0.2], [-6.4, 0.95], [-5.0, 1.45], [3.4, 1.5], [8.2, 0.5], [8.6, 0.15]], 0, 2.25, A); D.g.sph(1.15, 0.7, 1.2, 0, 3.05, -5.4, 0xffffff); m.sph(0.55, 0.5, 0.6, 0, 1.9, -6.8, 0x111111); m.wing([[0, -1.6], [9.6, -1.1], [9.6, 0.6], [0, 1.2]], 3.9, 0.3, A); for (const s of [-1, 1]) for (const x of [3.3, 6.3]) { m.cyl(0.45, 0.32, 2.6, x * s, 3.6, -1.7, B, -Math.PI / 2); m.cone(0.28, 0.5, x * s, 3.6, -3.2, dk, 8, -Math.PI / 2); D.rot.push({ x: x * s, y: 3.6, z: -3.15, r: 1.55, n: 4, ax: 'z', rev: s < 0 }); } for (const s of [-1, 1]) { m.sph(0.5, 0.6, 2.4, 1.5 * s, 0.95, 0.4, B); for (const z of [-0.4, 0.9]) m.cyl(0.45, 0.45, 0.36, 1.5 * s, 0.45, z, 0x111111, 0, 0, Math.PI / 2, 12); } m.cyl(0.36, 0.36, 0.36, 0, 0.36, -5.4, 0x111111, 0, 0, Math.PI / 2, 12); m.fin([[5.8, 3.0], [7.4, 6.6], [8.9, 6.6], [8.6, 2.6]], 0, 0.24, A); m.wing([[0, 7.2], [3.6, 7.6], [3.6, 8.8], [0, 8.9]], 3.1, 0.16, A); m.cyl(0.6, 0.6, 0.05, 1.46, 2.5, 2.5, 0xffffff, 0, 0, Math.PI / 2);
    D.nav = [9.7, 3.9, -0.4, 8.9, 6.6]; D.eye = [0, 3.35, -5.5]; D.pil = [0, 3.05, -5.4, 0.8]; D.cam = 27; },
  (D) => { const m = D.m, A = 0xf5f7fa, B = 0x1540c8, dk = 0x20262e; m.fus([[-9.6, 0.02], [-7.4, 0.32], [-4.4, 0.72], [0, 0.95], [5.2, 0.85]], 0, 1.8, A, 0.95, 0.95); m.wing([[0.5, -3.6], [2.0, -0.4], [5.6, 4.0], [5.6, 5.0], [0.5, 5.2]], 1.55, 0.16, B); m.wing([[0.6, -5.4], [1.9, -4.5], [1.9, -4.0], [0.6, -4.2]], 1.95, 0.08, B); m.fin([[2.2, 2.5], [4.6, 5.0], [6.0, 5.0], [5.6, 2.2]], 0, 0.16, B); D.g.sph(0.52, 0.56, 1.7, 0, 2.45, -3.9, 0xffffff); m.box(0.2, 0.06, 7, 0, 2.72, 0.8, 0xffc107); for (const s of [-1, 1]) { m.cyl(0.5, 0.58, 5.4, 1.0 * s, 1.45, 2.6, A, Math.PI / 2, 0, 0, 12); m.cyl(0.42, 0.42, 0.1, 1.0 * s, 1.45, -0.12, dk, Math.PI / 2); D.fl.push([1.0 * s, 1.45, 5.4, 0.46, 0x40a4ff]); m.cyl(0.32, 0.32, 0.24, 1.3 * s, 0.32, 1.8, 0x111111, 0, 0, Math.PI / 2, 12); m.box(0.12, 0.8, 0.12, 1.3 * s, 0.75, 1.8, dk); } m.cyl(0.26, 0.26, 0.2, 0, 0.26, -4.2, 0x111111, 0, 0, Math.PI / 2, 12); m.box(0.1, 1.1, 0.1, 0, 0.85, -4.2, dk);
    D.nav = [5.7, 1.6, 4.5, 6, 5.0]; D.eye = [0, 2.6, -4.1]; D.pil = [0, 2.4, -4.1, 0.7]; D.cam = 22; },
];
const DEF = [];
function acDef(i) { if (!DEF[i]) { const D = { m: new MB(), g: new MB(), rot: [], fl: [], cam: 17 }; BUILD[AIR[i].b](D); D.mg = D.m.geo(); D.gg = D.g.geo(); D.m = D.g = null; DEF[i] = D; } return DEF[i]; }
const flameTex = canvasTex(32, 128, (g) => { const l = g.createLinearGradient(0, 0, 0, 128); l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(0.75, 'rgba(255,255,255,.7)'); l.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = l; g.fillRect(0, 0, 32, 128); });
function makeAircraft(ac, pl) {
  const D = acDef(ac), root = new THREE.Group(); root.rotation.order = 'YXZ';
  const ext = new THREE.Group(), rot = new THREE.Group(); root.add(ext, rot);
  ext.add(new THREE.Mesh(D.mg, AMAT));
  const pil = pilotMesh(pl); pil.position.set(D.pil[0], D.pil[1], D.pil[2]); pil.scale.setScalar(D.pil[3]); ext.add(pil);
  const gl = new THREE.Mesh(D.gg, GLASS); gl.renderOrder = 3; ext.add(gl);
  const rotors = [];
  for (const r of D.rot) {
    const piv = new THREE.Group(); piv.position.set(r.x, r.y, r.z);
    if (r.nac) { const nm = new MB(); nm.cyl(0.5, 0.62, 2.7, 0, 0.35, 0, r.nac, 0, 0, 0, 12); nm.cone(0.45, 0.7, 0, 2.05, 0, 0x20262e, 10); piv.add(nm.mesh()); }
    const spin = new THREE.Group(); if (r.off) spin.position.y = r.off;
    const orient = new THREE.Group(); if (r.ax === 'x') orient.rotation.z = Math.PI / 2; if (r.ax === 'z') orient.rotation.x = Math.PI / 2;
    const bm = new MB(), w = r.r > 3 ? 0.34 : 0.2; for (let k = 0; k < r.n; k++) { const a = k / r.n * TAU, L = r.r * 0.94; bm.box(L, 0.06, w, Math.cos(a) * L * 0.53, 0, -Math.sin(a) * L * 0.53, r.c || 0x2f353d, 0.06, a, 0); bm.box(L * 0.09, 0.065, w, Math.cos(a) * r.r * 0.96, 0, -Math.sin(a) * r.r * 0.96, 0xffd54f, 0.06, a, 0); }
    const blades = new THREE.Mesh(bm.geo(), new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true })); spin.add(blades);
    const disc = new THREE.Mesh(gget('disc', () => new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2)), discMat.clone()); disc.scale.setScalar(r.r); disc.position.y = 0.05; disc.renderOrder = 4;
    orient.add(spin, disc); if (r.off) disc.position.y = r.off + 0.05; piv.add(orient); rot.add(piv); rotors.push({ piv, spin, blades, disc, tail: r.ax === 'x', tilt: r.tilt, rev: r.rev ? -1 : 1 });
  }
  const flames = [];
  for (const f of D.fl) { const fm = new THREE.Mesh(gget('flame', () => new THREE.CylinderGeometry(0.25, 1, 1, 10, 1, true).translate(0, 0.5, 0)), new THREE.MeshBasicMaterial({ map: flameTex, color: f[4], transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); fm.material.map = flameTex; fm.rotation.x = Math.PI / 2; fm.position.set(f[0], f[1], f[2]); fm.scale.set(f[3], 3, f[3]); fm.renderOrder = 5; const g2 = glow(f[4], f[3] * 5); g2.position.set(f[0], f[1], f[2] + 0.2); ext.add(fm, g2); flames.push({ fm, g2, r: f[3] }); }
  const N = D.nav, li = { red: glow(0xff2020, 0.95), green: glow(0x20ff50, 0.95), strobe: glow(0xffffff, 1.8), beac: glow(0xff3030, 1.6), bar: [] };
  li.red.position.set(-N[0], N[1], N[2]); li.green.position.set(N[0], N[1], N[2]); li.strobe.position.set(0, N[4], N[3]); li.beac.position.set(0, 0.6, 0.5); ext.add(li.red, li.green, li.strobe, li.beac);
  if (D.bar) for (const b of D.bar) { const bx = new THREE.Mesh(gget('b', () => new THREE.BoxGeometry(1, 1, 1)), bmat(b[3])); bx.scale.set(0.5, 0.22, 0.32); bx.position.set(b[0], b[1], b[2]); const g3 = glow(b[3], 3); g3.position.copy(bx.position); ext.add(bx, g3); li.bar.push(g3); }
  return { root, ext, rot, rotors, flames, li, D, ac, pl, pil, ang: Math.random() * 6 };
}
function animAircraft(M, s, dt, t) { // s: {rpm, thr, spd}
  const rpm = s.rpm; M.ang += dt * rpm * 34; if (M.ang > 1e4) M.ang -= 1e4;
  for (const r of M.rotors) {
    r.spin.rotation.y = (r.tail ? 1.9 : 1) * r.rev * M.ang; const b = clamp((rpm - 0.35) / 0.5, 0, 1);
    r.blades.material.opacity = 1 - b * 0.55; r.disc.visible = b > 0.02; r.disc.material.opacity = b * 0.85;
    if (r.tilt) r.piv.rotation.x = -sstep(12, 46, s.spd || 0) * 1.45;
  }
  for (const f of M.flames) { const p = clamp(rpm * (0.35 + (s.thr || 0) * 0.9), 0, 1.3); f.fm.visible = f.g2.visible = p > 0.05; f.fm.scale.set(f.r, (1.2 + p * 4.6) * (0.86 + Math.random() * 0.28), f.r); f.g2.scale.setScalar(f.r * (2 + p * 4)); }
  const k = t % 1.2; M.li.strobe.visible = k < 0.07 || (k > 0.16 && k < 0.22); M.li.beac.visible = (t % 1) < 0.4;
  if (M.li.bar.length) { const q = Math.floor(t * 7) % 2; M.li.bar[0].visible = q === 0; M.li.bar[1].visible = q === 1; }
}
