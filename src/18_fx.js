
// ======================= VG-19 FX: shockwaves, camera shake, boost VFX, contrails, fireworks, fanfares (lightweight, pooled) =======================
const FX = { rings: [], fw: [], lines: null, lineP: null, trails: new Map(), t: 0, sonic: new WeakMap(), boostWas: new WeakMap() };
(() => {
  const geo = new THREE.RingGeometry(0.82, 1, 40).rotateX(-Math.PI / 2);
  for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); m.visible = false; m.frustumCulled = false; scene.add(m); FX.rings.push({ m, l: 0 }); }
  const N = 260, g = new THREE.BufferGeometry(); FX.lineP = new Float32Array(N * 6); FX.lineC = new Float32Array(N * 6); g.setAttribute('position', new THREE.BufferAttribute(FX.lineP, 3)); g.setAttribute('color', new THREE.BufferAttribute(FX.lineC, 3));
  FX.lines = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending })); FX.lines.frustumCulled = false; scene.add(FX.lines);
  FX.sl = []; for (let i = 0; i < N; i++) FX.sl.push({ l: 0 });
})();
let fxRI = 0, fxSI = 0;
function shockwave(x, y, z, r1, col, life, flat) { const o = FX.rings[fxRI = (fxRI + 1) % FX.rings.length]; o.m.position.set(x, y, z); o.m.material.color.setHex(col); o.m.rotation.set(flat ? 0 : 0, 0, 0); o.r0 = Math.max(2, r1 * 0.08); o.r1 = r1; o.l = o.L = life || 0.7; o.m.visible = true; }
function fxShake(k) { G.shake = Math.max(G.shake || 0, k); }
function speedLine(x, y, z, dx, dy, dz, len, col) { const i = fxSI = (fxSI + 1) % FX.sl.length, k = i * 6; FX.sl[i].l = 0.22; FX.sl[i].d = [dx, dy, dz]; const P = FX.lineP, C = FX.lineC; P[k] = x; P[k + 1] = y; P[k + 2] = z; P[k + 3] = x - dx * len; P[k + 4] = y - dy * len; P[k + 5] = z - dz * len; _c.setHex(col); for (const o of [0, 3]) { C[k + o] = _c.r; C[k + o + 1] = _c.g; C[k + o + 2] = _c.b; } }
// explosions: add expanding glowing shockwave ring + shake when close
{ const _ex = explode; explode = function (x, y, z, k) { _ex(x, y, z, k); shockwave(x, y + 1.5, z, 18 + k * 16, k >= 3 ? 0xffc060 : 0xffe6a0, 0.55 + k * 0.08); if (k >= 2.5) shockwave(x, y + 2, z, 10 + k * 10, 0xffffff, 0.4); const d = nearCam(x, z); if (d < 700) fxShake(Math.min(1.4, (0.25 + k * 0.18) * (1 - d / 700))); }; }
// nukes: giant multi-ring shockwaves + strong shake
{ const _nb = nukeBoom; nukeBoom = function (...a) { const r = _nb.apply(this, a); const x = a[0], y = a[1], z = a[2]; if (Number.isFinite(x) && Number.isFinite(z)) { shockwave(x, (y || 0) + 6, z, 900, 0xfff2a0, 2.2); shockwave(x, (y || 0) + 8, z, 650, 0xff9030, 1.8); shockwave(x, (y || 0) + 10, z, 420, 0xffffff, 1.4); const d = nearCam(x, z); fxShake(d < 3000 ? 2.4 : 1.2); if (d < 3000 && sfx.bass) sfx.bass(); } return r; }; }
function fxCapture(f) { if (!f) return; fireworks(f.flag.x, f.h + 30, f.flag.z, 3); if (sfx.fanfare) sfx.fanfare(false); }
function fxVictory() { for (const p of locals()) fireworks(p.x, p.y + 40, p.z - 60, 6); if (sfx.fanfare) sfx.fanfare(true); }
function fireworks(x, y, z, n) { for (let j = 0; j < n && FX.fw.length < 10; j++) FX.fw.push({ x: x + (Math.random() - 0.5) * 120 * j, y, z: z + (Math.random() - 0.5) * 80 * j, t: -j * 0.28, hue: Math.random() }); }
const FWC = [0xff4f7a, 0xffd54f, 0x7dff9a, 0x80d8ff, 0xd08cff, 0xffffff, 0xff9a3c];
function tickFX(dt) {
  FX.t += dt;
  for (const o of FX.rings) if (o.l > 0) { o.l -= dt; if (o.l <= 0) { o.m.visible = false; continue; } const k = 1 - o.l / o.L, r = lerp(o.r0, o.r1, 1 - (1 - k) * (1 - k)); o.m.scale.set(r, 1, r); o.m.material.opacity = 0.9 * (1 - k); }
  for (let i = FX.fw.length - 1; i >= 0; i--) { const f = FX.fw[i]; f.t += dt; if (f.t < 0) continue; if (!f.done) { f.done = true; f.y += 50; const c = FWC[Math.floor(f.hue * FWC.length)]; burst(f.x, f.y, f.z, [c, 0xffffff, FWC[(Math.floor(f.hue * 7) + 3) % 7]], 46, 34, 1.8); shockwave(f.x, f.y, f.z, 40, c, 0.6); if (nearCam(f.x, f.z) < 1500 && sfx.fw) sfx.fw(); } if (f.t < 1.2 && Math.random() < 0.5) part(f.x + (Math.random() - 0.5) * 50, f.y - Math.random() * 30, f.z + (Math.random() - 0.5) * 50, 0, -8, 0, FWC[Math.floor(Math.random() * FWC.length)], 0.8, 6); if (f.t > 1.4) FX.fw.splice(i, 1); }
  // speed lines decay
  let dirty = false; for (let i = 0; i < FX.sl.length; i++) { const s = FX.sl[i]; if (s.l > 0) { s.l -= dt; const k = i * 6, P = FX.lineP; if (s.l <= 0) { P[k + 1] = P[k + 4] = -9999; } else { for (const o of [0, 3]) { P[k + o] += s.d[0] * dt * 60; P[k + o + 1] += s.d[1] * dt * 60; P[k + o + 2] += s.d[2] * dt * 60; } } dirty = true; } }
  if (dirty) { FX.lines.geometry.attributes.position.needsUpdate = true; FX.lines.geometry.attributes.color.needsUpdate = true; }
  if (G.state !== 'play' || !W) return;
  for (const p of G.P) {
    if (p.foot || p.dead > 0) continue; const cp = Math.cos(p.pitch), fx = Math.sin(p.yaw) * cp, fy = Math.sin(p.pitch), fz = -Math.cos(p.yaw) * cp, boost = !!p.in.boost && p.fuel > 0 && !p.gnd;
    const was = FX.boostWas.get(p) || false; FX.boostWas.set(p, boost);
    const fast = !p.gnd && p.spd > (p.A.v || 100) * 1.15;
    if (boost && !was) { shockwave(p.x - fx * 6, p.y + 1.5, p.z - fz * 6, 26, 0xbfe8ff, 0.5); if (p.local && sfx.sonic) sfx.sonic(); }
    if ((boost || fast) && !p.gnd) {
      const rx = Math.cos(p.yaw), rz = Math.sin(p.yaw);
      if (boost) for (let j = 0; j < 2; j++) part(p.x - fx * 9 + (Math.random() - 0.5) * 2, p.y + 1.4, p.z - fz * 9 + (Math.random() - 0.5) * 2, -fx * 30 + (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 6, -fz * 30 + (Math.random() - 0.5) * 8, j ? 0xffa030 : 0x80e0ff, 0.35, 0);
      if (p.local && Math.random() < (boost ? 0.9 : 0.35)) { const a = Math.random() * TAU, rr = 14 + Math.random() * 26, ox = Math.cos(a) * rr, oy = Math.sin(a) * rr * 0.6; speedLine(p.x + fx * 40 + rx * ox, p.y + 2 + oy, p.z + fz * 40 + rz * ox, fx, fy, fz, boost ? 26 : 16, boost ? 0xdff6ff : 0xffffff); }
      if (boost && p.local && Math.random() < 0.08 && sfx.burn) sfx.burn();
    }
    // wingtip contrails (only when flying reasonably fast, skipped for helicopters)
    if (!p.gnd && p.A.k !== 'h' && p.spd > (p.A.v || 100) * 0.75 && (p.local || nearCam(p.x, p.z) < 900)) { const rx = Math.cos(p.yaw), rz = Math.sin(p.yaw), span = (p.A.span || 12) * 0.48; for (const s of [-1, 1]) part(p.x - fx * 4 + rx * span * s, p.y + 1.2, p.z - fz * 4 + rz * span * s, 0, 0, 0, 0xf4fbff, 1.3, 0); }
  }
}
// hit marker spark + bass boom when the local player's shot hits an enemy
{ const _he = hurtEn; hurtEn = function (e, d, slot) { const before = e.hp; _he(e, d, slot); const p = G.P.find((q) => q.slot === slot); if (p && p.local && !e.dead) { burst(e.x, aimY(e), e.z, [0xffffff, 0xfff176, 0xffab40], 5, 16, 0.3); if (sfx.marker) sfx.marker(); } }; }
