
// ======================= EXTRA AIRCRAFT =======================
const wheel = (m, x, y, z, r) => m.cyl(r, r, r * 0.8, x, y, z, 0x111111, 0, 0, Math.PI / 2, 12);
BUILD.push(
  (D) => { const m = D.m, A = 0xffffff, B = 0xff7a1a, dk = 0x263238; // 18 regional jet
    m.fus([[-7.4, 0.1], [-6.9, 0.7], [-5.6, 1.12], [3.6, 1.15], [7.2, 0.35], [7.6, 0.08]], 0, 2.2, A); m.box(2.34, 0.2, 9, 0, 2.0, -0.8, B);
    for (const s of [-1, 1]) { for (let k = 0; k < 10; k++) m.box(0.05, 0.28, 0.28, 1.14 * s, 2.45, -4.6 + k * 0.82, 0x16324a); m.cyl(0.5, 0.42, 2.1, 1.75 * s, 2.9, 4.0, 0xf5f5f5, -Math.PI / 2); m.cyl(0.42, 0.42, 0.1, 1.75 * s, 2.9, 2.94, dk, Math.PI / 2); m.box(0.7, 0.16, 1, 1.3 * s, 2.8, 4, A); D.fl.push([1.75 * s, 2.9, 5.1, 0.26, 0xffb060]); wheel(m, 1.2 * s, 0.38, 0.7, 0.38); m.box(0.14, 1.2, 0.16, 1.2 * s, 1.0, 0.7, 0x90a4ae); m.fin([[1.2, 1.9], [1.7, 3.1], [2.3, 3.1], [2.3, 1.9]], 7.1 * s, 0.1, B); }
    D.g.sph(0.86, 0.42, 0.7, 0, 2.7, -6.3, 0xffffff); m.box(1.35, 0.3, 0.6, 0, 2.75, -6.45, 0x16324a, -0.5); m.wing([[0.9, -1.8], [7.1, 1.2], [7.1, 2.2], [0.9, 1.6]], 1.7, 0.22, 0xdfe6ec, 0.03); m.fin([[4.9, 3.0], [6.6, 5.6], [7.8, 5.6], [7.4, 2.5]], 0, 0.2, B); m.wing([[0, 6.4], [2.7, 7.2], [2.7, 8.0], [0, 7.9]], 5.6, 0.14, A); wheel(m, 0, 0.32, -5.4, 0.32); m.box(0.12, 1.2, 0.12, 0, 0.9, -5.4, 0x90a4ae);
    D.nav = [7.2, 1.9, 1.7, 7.8, 5.7]; D.eye = [0, 2.85, -6.4]; D.pil = [0, 2.75, -6.15, 0.6]; D.cam = 25; },
  (D) => { const m = D.m, A = 0x15181f, B = 0xd4a017, dk = 0x263238; // 19 VIP jet
    m.fus([[-6.6, 0.03], [-5.4, 0.55], [-4.0, 0.88], [2.4, 0.9], [5.6, 0.3], [6.0, 0.06]], 0, 1.85, 0xf7f5ee); m.box(1.86, 0.14, 8.0, 0, 1.75, -0.6, B); m.sph(0.8, 0.42, 3.6, 0, 1.35, -0.4, A);
    for (const s of [-1, 1]) { for (let k = 0; k < 6; k++) m.cyl(0.17, 0.17, 0.05, 0.89 * s, 2.1, -3 + k * 0.9, 0x16324a, 0, 0, Math.PI / 2, 12); m.cyl(0.42, 0.34, 1.9, 1.3 * s, 2.4, 3.1, A, -Math.PI / 2); D.fl.push([1.3 * s, 2.4, 4.1, 0.24, 0x7fd0ff]); m.fin([[1.6, 1.5], [2.4, 2.8], [2.8, 2.8], [2.6, 1.5]], 6.0 * s, 0.08, B); wheel(m, 1.0 * s, 0.32, 0.8, 0.32); m.box(0.1, 0.9, 0.12, 1.0 * s, 0.85, 0.8, dk); }
    D.g.sph(0.7, 0.42, 1.0, 0, 2.3, -4.4, 0xffffff); m.wing([[0.7, -1.2], [6.0, 1.6], [6.0, 2.5], [0.7, 1.6]], 1.4, 0.16, 0xf7f5ee, 0.02); m.fin([[3.8, 2.4], [5.2, 4.5], [6.3, 4.5], [5.9, 2.0]], 0, 0.16, A); m.wing([[0, 5.2], [2.2, 5.9], [2.2, 6.5], [0, 6.4]], 4.5, 0.1, B); wheel(m, 0, 0.28, -4.0, 0.28); m.box(0.1, 1.0, 0.1, 0, 0.8, -4.0, dk);
    D.nav = [6.1, 1.6, 2, 6.3, 4.6]; D.eye = [0, 2.45, -4.5]; D.pil = [0, 2.3, -4.3, 0.62]; D.cam = 21; },
  (D) => { const m = D.m, A = 0x9fb0bf, B = 0x5a6a7a, dk = 0x2a3038; // 20 F-18
    m.fus([[-7.2, 0.02], [-5.8, 0.4], [-3.6, 0.75], [0, 0.9], [4.8, 0.8]], 0, 1.8, A, 1.05, 0.95); m.box(2.5, 0.9, 5.6, 0, 1.6, 2.0, A); m.wing([[0.4, -4.2], [1.3, -1.4], [1.3, 0.4], [0.4, 0.4]], 1.9, 0.1, B); m.wing([[0.9, -0.4], [5.3, 1.5], [5.3, 2.9], [0.9, 3.4]], 1.85, 0.15, A); m.wing([[1.0, 4.4], [3.2, 5.7], [3.2, 6.6], [1.0, 6.2]], 1.6, 0.12, B); D.g.sph(0.5, 0.58, 1.7, 0, 2.4, -3.2, 0xffffff);
    for (const s of [-1, 1]) { m.fin([[2.6, 2.0], [4.0, 4.3], [5.0, 4.3], [4.9, 2.0]], 1.0 * s, 0.13, 0x1f4fa0, 0.22 * s); m.box(0.7, 0.7, 0.3, 1.0 * s, 1.5, -0.7, dk); m.cyl(0.5, 0.58, 0.9, 0.58 * s, 1.62, 5.2, dk, Math.PI / 2); D.fl.push([0.58 * s, 1.62, 5.7, 0.44, 0xff8a1f]); m.cyl(0.13, 0.13, 2.5, 5.35 * s, 1.85, 1.8, 0xf5f5f5, Math.PI / 2); m.cone(0.13, 0.4, 5.35 * s, 1.85, 0.4, 0xe53935, 8, -Math.PI / 2); m.cyl(0.14, 0.14, 2.4, 3.1 * s, 1.5, 1.7, 0xf5f5f5, Math.PI / 2); m.box(1.2, 0.17, 0.5, 3.4 * s, 1.86, 2.8, 0xffd21f); wheel(m, 1.2 * s, 0.32, 1.8, 0.32); m.box(0.12, 0.9, 0.12, 1.2 * s, 0.8, 1.8, dk); }
    wheel(m, 0, 0.26, -3.6, 0.26); m.box(0.1, 1.0, 0.1, 0, 0.8, -3.6, dk); D.nav = [5.5, 1.9, 2, 6, 4.4]; D.eye = [0, 2.55, -3.4]; D.pil = [0, 2.35, -3.4, 0.72]; D.cam = 20; },
  (D) => { const m = D.m, A = 0x6f7f5c, B = 0x55634a, dk = 0x23282e; // 21 A-10
    m.fus([[-6.0, 0.2], [-5.6, 0.55], [-4.0, 0.85], [2.0, 0.85], [6.0, 0.35], [6.4, 0.1]], 0, 1.95, A); m.cyl(0.16, 0.16, 1.7, 0, 1.55, -6.2, dk, Math.PI / 2); m.box(0.9, 0.35, 0.08, 0, 1.75, -5.72, 0xffffff); m.box(1.0, 0.12, 0.06, 0, 1.75, -5.77, 0xd32f2f); D.g.sph(0.56, 0.6, 1.3, 0, 2.6, -3.4, 0xffffff); m.wing([[0, -1.3], [7.0, -0.9], [7.4, 0.5], [0, 1.2]], 1.7, 0.28, A);
    for (const s of [-1, 1]) { m.sph(0.13, 0.2, 0.2, 0.62 * s, 2.2, -4.7, 0xffffff); m.sph(0.07, 0.1, 0.1, 0.7 * s, 2.2, -4.82, 0x111111, 1); m.cyl(0.78, 0.66, 2.5, 1.6 * s, 3.0, 2.8, B, -Math.PI / 2, 0, 0, 14); m.cyl(0.64, 0.64, 0.1, 1.6 * s, 3.0, 1.52, 0x111111, Math.PI / 2); m.box(0.9, 0.2, 1, 1.0 * s, 2.7, 2.8, A); D.fl.push([1.6 * s, 3.0, 4.1, 0.4, 0xffb060]); m.fin([[5.0, 1.7], [5.4, 4.0], [6.6, 4.0], [6.7, 1.7]], 3.0 * s, 0.16, B); m.sph(0.35, 0.35, 1.2, 2.6 * s, 1.35, -0.5, B); wheel(m, 2.6 * s, 0.4, -0.6, 0.4); m.box(0.14, 0.7, 0.14, 2.6 * s, 0.9, -0.6, dk); for (const x of [3.8, 4.8, 5.8]) m.cyl(0.13, 0.13, 1.8, x * s, 1.4, -0.4, 0xf5f5f5, Math.PI / 2); }
    m.wing([[0, 5.2], [3.0, 5.3], [3.0, 6.5], [0, 6.5]], 2.2, 0.16, B); wheel(m, 0.3, 0.3, -4.0, 0.3); m.box(0.12, 1.0, 0.12, 0.3, 0.9, -4.0, dk); D.nav = [7.4, 1.7, 0, 6.6, 4.1]; D.eye = [0, 2.75, -3.6]; D.pil = [0, 2.5, -3.6, 0.78]; D.cam = 21; },
);
// one-mesh version of an aircraft (parked spares, enemies)
const SGEO = {};
function staticGeo(ac) {
  if (SGEO[ac]) return SGEO[ac]; const D = acDef(ac), m = new MB(), a = D.mg.attributes; m.p = Array.from(a.position.array); m.n = Array.from(a.normal.array); m.c = Array.from(a.color.array);
  for (const r of D.rot) { const w = r.r > 3 ? 0.34 : 0.2, oy = r.off || 0; for (let k = 0; k < r.n; k++) { const t = k / r.n * TAU + 0.4, c = Math.cos(t), s = Math.sin(t), L = r.r * 0.94; if (r.ax === 'y') m.box(L, 0.07, w, r.x + c * L * 0.53, r.y + oy, r.z - s * L * 0.53, r.c || 0x2f353d, 0, t, 0); else if (r.ax === 'z') m.box(L, w, 0.07, r.x + c * L * 0.53, r.y + s * L * 0.53, r.z, 0x2f353d, 0, 0, t); else m.box(0.07, w, L, r.x, r.y - s * L * 0.53, r.z + c * L * 0.53, 0x2f353d, t, 0, 0); } if (r.nac) m.cyl(0.5, 0.62, 2.7, r.x, r.y + 0.35, r.z, r.nac, 0, 0, 0, 12); }
  return SGEO[ac] = m.geo();
}
const FOEM = new THREE.MeshPhongMaterial({ vertexColors: true, color: 0xff6a5a, shininess: 50, specular: 0x552222, emissive: 0x3a0604 });
const PAINT = [null, 0xffd54f, 0xff80c0, 0x7dff9a, 0x7fc8ff, 0xc59bff].map((c) => c ? new THREE.MeshPhongMaterial({ vertexColors: true, color: c, shininess: 90, specular: 0x888866, emissive: new THREE.Color(c).multiplyScalar(0.12) }) : AMAT);

// ======================= PEOPLE =======================
// look 0-9 = travellers, 10-13 = staff, 20 = enemy guard bot. pose: 0 stand 1/2 walk 3/4 wave 5 sit
const LOOKS = [[0xf2c199, 0x4e342e, 0xe53935, 0x37474f], [0xe8b088, 0x212121, 0x1e88e5, 0x5d4037], [0xf6d3b3, 0xffb300, 0xec407a, 0x3949ab], [0x9c6b45, 0x1b1b1b, 0xffca28, 0x2e7d32], [0xf2c199, 0xd84315, 0x43a047, 0x263238], [0xd99a6c, 0x3e2723, 0x8e24aa, 0x455a64], [0xf6d3b3, 0xeeeeee, 0x00897b, 0x6d4c41], [0xe8b088, 0x5d4037, 0xff7043, 0x1a237e], [0x8d5a3a, 0x111111, 0x29b6f6, 0xeeeeee], [0xf2c199, 0x6a1b9a, 0xffffff, 0xd81b60], [0xf2c199, 0x212121, 0x0d47a1, 0x0d1b3a], [0xe8b088, 0x4e342e, 0xffffff, 0x263238], [0xd99a6c, 0x212121, 0xff6f00, 0x37474f], [0xf6d3b3, 0x8d6e63, 0x6a1b9a, 0x212121]];
const PGEO = {};
function personGeo(look, pose) {
  const key = look + '_' + pose; if (PGEO[key]) return PGEO[key]; const m = new MB(), sit = pose === 5, y = sit ? -0.42 : 0, sw = pose === 1 ? 0.55 : pose === 2 ? -0.55 : 0;
  if (look === 20) { // guard bot
    const A = 0xb71c1c, B = 0x263238; for (const s of [-1, 1]) { m.box(0.24, 0.85, 0.28, 0.2 * s, 0.45, -Math.sin(sw * s) * 0.3, B, sw * s); m.cyl(0.1, 0.1, 0.75, 0.52 * s, 1.15, -0.15, B, s > 0 ? 1.2 : 0.7); m.sph(0.17, 0.17, 0.17, 0.5 * s, 1.45, 0, A, 1); } m.box(0.78, 0.75, 0.45, 0, 1.2, 0, A); m.box(0.4, 0.25, 0.05, 0, 1.25, -0.24, 0xffc107); m.box(0.62, 0.5, 0.52, 0, 1.85, 0, 0x37474f); m.box(0.5, 0.13, 0.06, 0, 1.88, -0.27, 0xff1744); m.cyl(0.02, 0.02, 0.35, 0.2, 2.25, 0, B); m.sph(0.07, 0.07, 0.07, 0.2, 2.44, 0, 0xff1744, 1); m.box(0.12, 0.16, 0.85, 0.42, 1.12, -0.6, 0x111111);
  } else {
    const L = LOOKS[look % LOOKS.length], kid = look % 5 === 4 ? 0.74 : 1; for (const s of [-1, 1]) { if (sit) { m.box(0.24, 0.24, 0.62, 0.16 * s, 0.5, -0.28, L[3]); m.box(0.22, 0.5, 0.24, 0.16 * s, 0.24, -0.52, L[3]); } else { m.box(0.24, 0.82, 0.26, 0.16 * s, 0.42, -Math.sin(sw * s) * 0.28, L[3], sw * s); m.box(0.25, 0.12, 0.36, 0.16 * s, 0.07, -0.05 - Math.sin(sw * s) * 0.5, 0x212121); } }
    m.box(0.66, 0.72, 0.38, 0, 1.18 + y, 0, L[2]); m.sph(0.34, 0.36, 0.34, 0, 1.86 + y, 0, L[0]); m.sph(0.37, 0.3, 0.37, 0, 2.0 + y, 0.06, L[1]); m.sph(0.045, 0.06, 0.04, -0.12, 1.88 + y, -0.32, 0x111111, 1); m.sph(0.045, 0.06, 0.04, 0.12, 1.88 + y, -0.32, 0x111111, 1); m.box(0.16, 0.035, 0.03, 0, 1.73 + y, -0.325, 0xb5524a); if (look % 3 === 2 && look < 10) m.sph(0.17, 0.4, 0.13, 0, 1.7 + y, 0.33, L[1]);
    m.cyl(0.09, 0.09, 0.62, -0.42, 1.18 + y, pose === 5 ? -0.12 : 0, L[2], sit ? 0.8 : -sw); if (pose === 3 || pose === 4) { const q = pose === 3 ? 0.25 : -0.3; m.cyl(0.09, 0.09, 0.72, 0.44 - Math.sin(q) * 0.3, 1.78, 0, L[2], 0, 0, q); m.sph(0.12, 0.12, 0.12, 0.44 - Math.sin(q) * 0.66, 2.16, 0, L[0], 1); } else m.cyl(0.09, 0.09, 0.62, 0.42, 1.18 + y, pose === 5 ? -0.12 : 0, L[2], sit ? 0.8 : sw);
    if (look === 10) { m.cyl(0.36, 0.33, 0.14, 0, 2.24, 0, 0x0d1b3a, 0, 0, 0, 12); m.box(0.4, 0.04, 0.22, 0, 2.18, -0.34, 0x111111); }
    if (look < 10 && look % 2 === 0 && !sit) { m.box(0.34, 0.52, 0.2, -0.62, 0.34, 0.1, [0xe91e63, 0x00acc1, 0xff9800, 0x7e57c2, 0x43a047][look / 2]); m.box(0.05, 0.4, 0.05, -0.62, 0.76, 0.1, 0x90a4ae); } if (look < 10 && look % 2 === 1) m.box(0.44, 0.5, 0.22, 0, 1.24 + y, 0.29, [0xff7043, 0x3f51b5, 0x00897b, 0xc2185b, 0xfbc02d][(look - 1) / 2]);
    if (kid !== 1) for (let i = 0; i < m.p.length; i++) m.p[i] *= kid;
  }
  return PGEO[key] = m.geo();
}
// immediate-mode crowd: call npc() every frame for everybody who should be visible
const CROWD = []; let crowdN = 0;
function npc(x, y, z, yaw, look, pose) { let o = CROWD[crowdN]; if (!o) { if (crowdN > 130) return; o = CROWD[crowdN] = new THREE.Mesh(personGeo(look, pose), VMAT); scene.add(o); } crowdN++; o.geometry = personGeo(look, pose); o.position.set(x, y, z); o.rotation.y = -yaw; o.visible = true; }
function crowdEnd() { for (let i = crowdN; i < CROWD.length; i++) CROWD[i].visible = false; crowdN = 0; }

// the player's own explorer: pilot head + body, moving legs, blaster
const legGeo = {}, gunGeo = () => gget('blaster', () => { const m = new MB(); m.box(0.16, 0.22, 0.9, 0, 0, -0.3, 0x263238); m.box(0.18, 0.12, 0.5, 0, 0.1, -0.35, 0x29b6f6); m.cyl(0.07, 0.07, 0.4, 0, 0.03, -0.9, 0xffc107, Math.PI / 2); m.box(0.12, 0.3, 0.14, 0, -0.2, 0.02, 0x263238); return m.geo(); });
const crownGeo = () => gget('crown', () => { const m = new MB(); m.cyl(0.36, 0.33, 0.18, 0, 0, 0, 0xffc107, 0, 0, 0, 12); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; m.cone(0.09, 0.26, Math.cos(a) * 0.31, 0.2, Math.sin(a) * 0.31, 0xffd54f, 5); m.sph(0.05, 0.05, 0.05, Math.cos(a) * 0.35, 0.02, Math.sin(a) * 0.35, i % 2 ? 0xe53935 : 0x29b6f6, 1); } return m.geo(); });
const jetGeo = () => gget('jetp', () => { const m = new MB(); for (const s of [-1, 1]) { m.cyl(0.17, 0.17, 0.6, 0.2 * s, 0, 0, 0xeceff1, 0, 0, 0, 12); m.sph(0.17, 0.17, 0.17, 0.2 * s, 0.3, 0, 0xe53935); m.cyl(0.1, 0.16, 0.16, 0.2 * s, -0.36, 0, 0x263238); } return m.geo(); });
function makeWalker(pl) {
  const root = new THREE.Group(), body = new THREE.Group(), t = PIL[pl].t; const dk = new THREE.Color(t).multiplyScalar(0.55).getHex();
  if (!legGeo[pl]) { const m = new MB(); m.box(0.28, 0.72, 0.32, 0, -0.36, 0, dk); m.box(0.3, 0.16, 0.44, 0, -0.74, -0.06, 0x1b1b1b); legGeo[pl] = m.geo(); }
  const b = pilotMesh(pl); b.position.y = 1.78; body.add(b); const legs = [-1, 1].map((s) => { const l = new THREE.Mesh(legGeo[pl], VMAT); l.position.set(0.2 * s, 0.84, 0.06); body.add(l); return l; });
  const gun = new THREE.Mesh(gunGeo(), VMAT); gun.position.set(0.34, 1.12, -0.5); body.add(gun); const crown = new THREE.Mesh(crownGeo(), VMAT); crown.position.y = 2.32; crown.visible = false; body.add(crown); const jet = new THREE.Mesh(jetGeo(), VMAT); jet.position.set(0, 1.2, 0.42); jet.visible = false; body.add(jet);
  root.add(body); root.scale.setScalar(0.95); return { root, body, legs, gun, crown, jet, ph: 0 };
}
