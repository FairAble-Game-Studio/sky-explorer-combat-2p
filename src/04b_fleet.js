
// ======================= VG-18 FLEET EXPANSION (builders 22+) =======================
const DK = 0x20262e;
const vgGear = (m, nose, main, r) => { wheel(m, 0, r, nose, r); m.box(0.1, 1.0, 0.1, 0, r + 0.5, nose, DK); for (const x of main) { wheel(m, x, r, nose + 4.2, r); m.box(0.1, 0.9, 0.1, x, r + 0.45, nose + 4.2, DK); } };
const vgWins = (m, n, x, y, z0, dz, c) => { for (const s of [-1, 1]) for (let k = 0; k < n; k++) m.box(0.05, 0.26, 0.26, x * s, y, z0 + k * dz, c || 0x16324a); };
function vgJet(D, o) { // sleek fighter, nose = -Z
  const m = D.m, A = o.A, B = o.B, L = o.L || 7, W = o.w || 1.05, sp = o.span || 5.6, sw = o.sweep == null ? 3.2 : o.sweep;
  m.fus([[-L - 0.6, 0.02], [-L + 0.6, 0.36], [-L + 2.6, 0.68], [0, 0.86], [L * 0.7, 0.78]], 0, 1.8, A, W, 0.9);
  m.box(W * 2.3, 0.55, L * 0.8, 0, 1.6, L * 0.25, A);
  D.g.sph(0.55, 0.42, 1.25, 0, 2.35, -L + 2.9, o.glass || 0x9fd8ff);
  if (o.fwd) m.wing([[0.6, 2.4], [sp, -0.6], [sp, 0.4], [0.6, 3.4]], 1.55, 0.16, B);
  else m.wing([[0.6, -1.2], [sp, sw], [sp, sw + 1.1], [0.6, 2.6]], 1.55, 0.16, B, 0);
  if (o.swing) for (const s of [-1, 1]) m.wing([[0.8 * s, -2.4], [4.4 * s, -3.3], [4.4 * s, -2.5], [0.8 * s, -1.2]], 1.62, 0.12, B, 0, 1);
  if (o.canard) m.wing([[0.5, -L + 2.2], [2.6, -L + 3.6], [2.6, -L + 4.3], [0.5, -L + 3.6]], 1.85, 0.12, B);
  m.wing([[0.4, L * 0.55], [2.8, L * 0.7 + 0.6], [2.8, L * 0.7 + 1.3], [0.4, L * 0.7 + 0.9]], 1.75, 0.12, B);
  const fH = o.finH || 4.1;
  if ((o.fins == null ? 2 : o.fins) === 2) for (const s of [-1, 1]) m.fin([[L * 0.25, 2.0], [L * 0.55, fH], [L * 0.72, fH], [L * 0.72, 2.0]], 0.9 * s, 0.12, o.finC || B, 0.22 * s);
  else m.fin([[L * 0.25, 2.0], [L * 0.55, fH], [L * 0.72, fH], [L * 0.72, 2.0]], 0, 0.14, o.finC || B);
  const eng = o.eng || 2;
  for (let k = 0; k < eng; k++) { const x = eng === 1 ? 0 : (k ? 1 : -1) * 0.55; m.cyl(0.42, 0.36, 0.7, x, 1.75, L * 0.7 + 0.2, DK, Math.PI / 2); D.fl.push([x, 1.75, L * 0.7 + 0.6, 0.5, o.flame || 0x66c8ff]); }
  if (o.stripe) for (const s of [-1, 1]) m.box(0.06, 0.18, L * 1.1, W * 0.8 * s, 1.95, -0.4, o.stripe);
  if (o.belly) m.box(W * 1.6, 0.3, L * 0.9, 0, 1.05, 0.2, o.belly);
  vgGear(m, -L + 2.2, [-1.1, 1.1], 0.26);
  D.nav = [sp, 1.6, sw + 0.6, L * 0.72, fH]; D.eye = [0, 2.55, -L + 3.1]; D.pil = [0, 2.3, -L + 3.2, 0.7]; D.cam = 20;
}
function vgAirliner(D, o) {
  const m = D.m, A = o.A, B = o.B, L = o.L || 9, R = o.R || 1.4, y = R + 1.1, sx = o.sx || 1, win = o.win || 12;
  m.fus([[-L - 0.8, 0.08], [-L, R * 0.62], [-L + 2.2, R], [L * 0.55, R], [L, R * 0.25], [L + 0.5, 0.06]], 0, y, A, sx, o.sy || 1);
  if (o.deck) { m.fus([[-L + 0.4, R * 0.55], [-L + 2.4, R * 0.9], [L * 0.3, R * 0.9], [L * 0.55, R * 0.3]], 0, y + R * 0.75, A, sx * 0.92, 1); vgWins(m, win, R * sx * 0.88, y + R * 1.05, -L + 2.2, L * 1.2 / win); }
  m.box(R * sx * 2.02, 0.18, L * 1.25, 0, y - R * 0.15, -0.4, B);
  if (o.stripe2) m.box(R * sx * 2.03, 0.12, L * 1.25, 0, y - R * 0.42, -0.4, o.stripe2);
  vgWins(m, win, R * sx * 0.99, y + R * 0.25, -L + 1.6, L * 1.35 / win);
  D.g.sph(R * 0.62, R * 0.3, R * 0.55, 0, y + R * (o.deck ? 1.0 : 0.45), -L + 0.9, 0xffffff);
  const sp = o.span || L * 1.05, swp = o.sweep || 3.4;
  m.wing([[R * 0.6, -1.6], [sp, swp], [sp, swp + 1.3], [R * 0.6, 2.6]], y - R * 0.55, 0.22, o.wingC || A, 0.06);
  if (!o.noTailPlane) m.wing([[0.3, L - 0.6], [sp * 0.36, L + 0.4], [sp * 0.36, L + 1.1], [0.3, L + 0.9]], y + R * 0.2, 0.14, o.wingC || A);
  if (!o.twinFin) m.fin([[L - 1.6, y + R * 0.5], [L - 0.2, y + R * 0.5 + (o.finH || 3.6)], [L + 0.6, y + R * 0.5 + (o.finH || 3.6)], [L + 0.5, y + R * 0.4]], 0, 0.2, o.tailC || B);
  const ne = o.eng == null ? 2 : o.eng;
  for (let k = 0; k < ne; k++) {
    if (ne === 3 && k === 2) { m.cyl(0.5, 0.55, 2.2, 0, y + R * 0.6, L - 0.8, B, Math.PI / 2); continue; }
    const s = k % 2 ? 1 : -1, x = s * sp * (k >= 2 ? 0.68 : 0.4) * (ne === 6 && k >= 4 ? 1.35 : 1);
    if (o.prop) { m.cyl(0.5, 0.55, 2.2, x, y - R * 0.3, -0.4, o.engC || B, Math.PI / 2); D.rot.push({ x, y: y - R * 0.3, z: -1.7, r: 1.9, n: 4, ax: 'z' }); }
    else { m.cyl(R * 0.42, R * 0.46, R * 1.9, x, y - R * 0.95, 0.2, o.engC || 0xdfe5ea, Math.PI / 2, 0, 0, 12); m.box(0.12, R * 0.5, 0.7, x, y - R * 0.5, 0.3, 0x555f6a); }
  }
  vgGear(m, -L + 1.4, [-R * 0.8, R * 0.8], 0.34);
  D.nav = [sp, y - R * 0.4, swp + 0.6, L + 0.5, y + R * 0.5 + (o.finH || 3.6)]; D.eye = [0, y + R * 0.5, -L + 0.6]; D.pil = [0, y + R * 0.35, -L + 0.9, 0.62]; D.cam = L * 2.6 + 4;
}
function vgProp(D, o) {
  const m = D.m, A = o.A, B = o.B, sp = o.span || 6.2;
  m.fus([[-4.2, 0.12], [-3.8, 0.55], [-2.4, 0.82], [1.4, 0.8], [4.6, 0.3], [5.0, 0.06]], 0, 1.9, A);
  D.g.sph(0.62, 0.5, 0.9, 0, 2.55, -1.4, 0xbfe8ff);
  m.wing([[0.4, -2.0], [sp, -1.9], [sp, -0.6], [0.4, -0.4]], o.hi || o.bi ? 3.3 : 1.55, 0.14, B, 0.03);
  if (o.bi) { m.wing([[0.4, -1.8], [sp, -1.7], [sp, -0.5], [0.4, -0.3]], 1.2, 0.14, o.biC || B, 0.03); for (const s of [-1, 1]) for (const x of [2.2, 4.6]) m.box(0.08, 2.1, 0.08, x * s, 2.25, -1.1, 0x3e2723); }
  if (o.hi) for (const s of [-1, 1]) m.box(0.08, 1.5, 0.08, 2.4 * s, 2.5, -1.2, 0x333333, 0, 0, 0.3 * s);
  m.wing([[0, 3.8], [2.2, 4.0], [2.2, 4.6], [0, 4.6]], 2.1, 0.1, B);
  m.fin([[3.6, 2.2], [4.4, 3.9], [5.0, 3.9], [4.9, 2.1]], 0, 0.12, o.finC || B);
  m.cyl(0.5, 0.62, 0.5, 0, 1.9, -4.25, o.cow || B, Math.PI / 2);
  D.rot.push({ x: 0, y: 1.9, z: -4.6, r: o.pr || 1.6, n: o.bl || 2, ax: 'z' });
  if (o.floats) for (const s of [-1, 1]) { m.box(0.6, 0.5, 6.2, 1.3 * s, 0.3, -0.4, 0xfafafa); m.box(0.1, 1.2, 0.1, 1.3 * s, 1.1, -0.6, 0x333333); }
  else vgGear(m, -2.4, [-1.2, 1.2], 0.3);
  if (o.tank) m.sph(0.7, 0.6, 2.2, 0, 0.75, 0.2, o.tank);
  D.nav = [sp, o.hi || o.bi ? 3.3 : 1.6, -1.2, 5.0, 3.9]; D.eye = [0, 2.7, -1.6]; D.pil = [0, 2.45, -1.5, 0.75]; D.cam = 18;
}
function vgHeli(D, A, B, o, deco) { heliHull(D, A, B, o); if (deco) deco(D.m); }
BUILD.push(
  // ---- military jets & bombers ----
  (D) => vgJet(D, { A: 0x4b525c, B: 0x3b414a, span: 5.4, sweep: 3.0, stripe: 0xf5c400 }),                                   // 22 F-35
  (D) => vgJet(D, { A: 0x8fa3b8, B: 0x6f8599, L: 7.4, span: 5.8, sweep: 2.6 }),                                             // 23 Su-57
  (D) => vgJet(D, { A: 0xb9c2c9, B: 0x8d99a3, L: 7.2, span: 6.2, sweep: 1.0, swing: 1, finH: 4.0 }),                         // 24 F-14
  (D) => vgJet(D, { A: 0x9aa4ad, B: 0x7d8891, L: 6.6, span: 5.3, sweep: 3.6, canard: 1, fins: 1, finH: 4.3 }),               // 25 Eurofighter
  (D) => vgJet(D, { A: 0x6d7b84, B: 0x56636b, L: 6.2, span: 4.6, sweep: 3.2, canard: 1, fins: 1, finH: 3.9, stripe: 0xd32f2f }), // 26 Gripen
  (D) => vgJet(D, { A: 0x8b949c, B: 0x6c757d, L: 6.6, span: 5.0, sweep: 3.4, fins: 1 }),                                     // 27 F-16
  (D) => vgJet(D, { A: 0x7f8f7a, B: 0x62725e, L: 6.8, span: 5.6, sweep: 3.0, stripe: 0xeeeeee }),                            // 28 MiG-29
  (D) => { const m = D.m, A = 0x14161a; // 29 SR-71
    m.fus([[-10.5, 0.02], [-8, 0.35], [-4, 0.62], [3, 0.7], [7.5, 0.6]], 0, 1.9, A, 1.3, 0.7);
    for (const s of [-1, 1]) { m.fus([[-9.5, 0.02], [-6, 0.42], [2, 0.5], [6.8, 0.42]], 1.25 * s, 1.85, A, 0.55, 0.5); m.cyl(0.78, 0.7, 6.2, 2.5 * s, 1.9, 2.2, 0x1d2026, Math.PI / 2, 0, 0, 12); m.cone(0.5, 1.8, 2.5 * s, 1.9, -1.8, 0x0c0d10, 10, Math.PI / 2); m.fin([[4.4, 2.3], [5.6, 4.2], [6.6, 4.2], [6.8, 2.3]], 2.5 * s, 0.12, A, 0.25 * s); D.fl.push([2.5 * s, 1.9, 5.5, 0.6, 0xff8a3c]); }
    m.wing([[1.2, 1.0], [6.2, 5.6], [6.2, 7.2], [1.2, 6.6]], 1.8, 0.14, A);
    D.g.sph(0.5, 0.3, 0.9, 0, 2.35, -5.6, 0x88aacc); vgGear(m, -5.5, [-1.3, 1.3], 0.28);
    D.nav = [6.2, 1.85, 6.4, 7.4, 2.4]; D.eye = [0, 2.5, -5.8]; D.pil = [0, 2.3, -5.7, 0.62]; D.cam = 26; },
  (D) => { vgAirliner(D, { A: 0x5d6a52, B: 0x46523e, L: 13, R: 1.5, span: 17, sweep: 6.5, eng: 0, win: 4, finH: 4.6 }); const m = D.m; // 30 B-52
    for (const s of [-1, 1]) for (const x of [5.2, 9.2]) { m.box(1.1, 0.9, 4.2, x * s, 1.25, 3.2, 0x3c4636); }
    m.cyl(0.12, 0.12, 2.2, 0, 2.4, 13.2, 0x222222, Math.PI / 2); },
  (D) => { vgAirliner(D, { A: 0x4f5a45, B: 0x3a4434, L: 8.5, R: 1.6, span: 11, sweep: 1.0, eng: 4, prop: 1, win: 8, finH: 4.2 }); const m = D.m; // 31 AC-130
    for (const [y, z, l] of [[1.9, -3.2, 2.2], [1.6, -1.4, 2.8], [1.5, 0.6, 3.2]]) m.cyl(0.12, 0.14, l, -1.7, y, z, 0x1b1f17, 0, 0, Math.PI / 2); },
  // ---- airliners & giants ----
  (D) => vgAirliner(D, { A: 0xf4f7fb, B: 0x1d4fa8, stripe2: 0xd4a72c, L: 12, R: 1.9, span: 14, deck: 1, eng: 4, win: 16, finH: 4.8, sy: 1.25 }), // 32 A380
  (D) => { vgAirliner(D, { A: 0xf7f8fa, B: 0xe8eaee, L: 12, R: 0.95, span: 5.4, sweep: 7.0, eng: 0, win: 18, finH: 3.4 }); const m = D.m; // 33 Concorde
    m.cone(0.45, 3.0, 0, 2.0, -14.2, 0xf7f8fa, 10, -Math.PI / 2); for (const s of [-1, 1]) m.box(1.5, 0.8, 3.6, 2.5 * s, 1.35, 5.6, 0xcfd5db); D.fl.push([-2.5, 1.35, 7.5, 0.4, 0xffa040], [2.5, 1.35, 7.5, 0.4, 0xffa040]); },
  (D) => { vgAirliner(D, { A: 0xe9eef3, B: 0x2f6fb5, stripe2: 0xf2c230, L: 14, R: 1.8, span: 18, eng: 6, win: 16, finH: 4.4, noTailPlane: 1, twinFin: 1 }); const m = D.m; // 34 An-225
    for (const s of [-1, 1]) { m.fin([[12.2, 4.2], [13.2, 8.0], [14.4, 8.0], [14.6, 4.0]], 4.2 * s, 0.2, 0x2f6fb5); }
    m.wing([[-4.6, 12.6], [4.6, 12.6], [4.6, 13.8], [-4.6, 13.8]], 8.0, 0.16, 0xe9eef3, 0, 1); },
  (D) => vgAirliner(D, { A: 0x4b1f78, B: 0xd8a93a, stripe2: 0xd8a93a, L: 8, R: 1.05, span: 7.5, eng: 2, win: 9, tailC: 0x4b1f78 }),  // 35 Thai VIP
  (D) => vgAirliner(D, { A: 0xf2c230, B: 0xc9971a, stripe2: 0xfff1b0, L: 7.5, R: 1.0, span: 7.2, eng: 2, win: 8, engC: 0xf2c230, tailC: 0xd4a017 }), // 36 Golden VIP
  (D) => vgAirliner(D, { A: 0xffffff, B: 0xe53935, stripe2: 0xe53935, L: 7, R: 1.0, span: 7, eng: 2, win: 7 }),  // 37 air ambulance plane
  // ---- special & fantasy ----
  (D) => { const m = D.m; // 38 Space Shuttle
    m.fus([[-8.5, 0.05], [-7, 0.9], [-4, 1.25], [6, 1.3], [7.2, 1.1]], 0, 2.4, 0xf2f2f2, 1, 1.05); m.box(1.6, 0.25, 9, 0, 1.25, 1.0, 0x1b1b1b);
    D.g.sph(0.8, 0.45, 0.9, 0, 3.25, -4.6, 0x222a33);
    m.wing([[0.9, -0.5], [6.2, 5.2], [6.4, 6.6], [1.0, 6.4]], 1.6, 0.25, 0xe8e8e8); m.box(0.3, 0.2, 6, 0, 1.2, 3, 0x111111);
    m.fin([[4.6, 3.4], [6.2, 7.2], [7.4, 7.2], [7.2, 3.2]], 0, 0.22, 0xf2f2f2);
    for (const [x, y] of [[-0.8, 2.6], [0.8, 2.6], [0, 1.5]]) { m.cyl(0.55, 0.62, 0.6, x, y, 7.3, 0x444444, Math.PI / 2); D.fl.push([x, y, 7.7, 0.6, 0x9fd8ff]); }
    m.box(0.25, 0.25, 3.2, 1.3, 2.2, 3.5, 0xd0d0d0); D.nav = [6.3, 1.7, 6.0, 7.3, 7.2]; D.eye = [0, 3.4, -4.8]; D.pil = [0, 3.1, -4.6, 0.65]; D.cam = 24; },
  (D) => { const m = D.m; // 39 UFO
    m.cyl(5.2, 3.4, 0.7, 0, 1.9, 0, 0x9aa7b5, 0, 0, 0, 28); m.cyl(3.4, 5.2, 0.6, 0, 2.55, 0, 0xc3ccd6, 0, 0, 0, 28); m.tor(4.9, 0.22, 0, 2.25, 0, 0x39ffb0, Math.PI / 2);
    D.g.sph(2.1, 1.6, 2.1, 0, 3.1, 0, 0x7dffea); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; m.sph(0.28, 0.2, 0.28, Math.cos(a) * 4.2, 1.55, Math.sin(a) * 4.2, k % 2 ? 0xff4fd8 : 0x4ffcff); }
    m.cyl(1.2, 1.8, 0.5, 0, 1.2, 0, 0x5d6b78, 0, 0, 0, 20); D.rot.push({ x: 0, y: 1.0, z: 0, r: 3.2, n: 3, ax: 'y', c: 0x39ffb0 });
    D.nav = [5.2, 2.2, 0, 5.2, 2.4]; D.eye = [0, 3.6, -1.2]; D.pil = [0, 3.0, -0.6, 0.8]; D.cam = 20; },
  (D) => { vgJet(D, { A: 0xc62828, B: 0xff7043, L: 7.2, span: 6.0, sweep: 2.2, finC: 0xffab40, flame: 0xff6d00, belly: 0xffca28 }); const m = D.m; // 40 Dragon jet
    m.sph(0.7, 0.6, 1.3, 0, 2.0, -7.4, 0xd32f2f); m.sph(0.25, 0.2, 0.3, -0.3, 2.3, -8.2, 0xffeb3b); m.sph(0.25, 0.2, 0.3, 0.3, 2.3, -8.2, 0xffeb3b);
    for (const s of [-1, 1]) { m.cone(0.25, 1.2, 0.45 * s, 2.7, -6.6, 0xfff3c4, 6, -0.6); m.wing([[3.0, 0.4], [6.0, -1.6], [5.4, 2.4], [3.0, 2.6]], 1.62, 0.08, 0xffab40); }
    for (let k = 0; k < 5; k++) m.cone(0.28, 0.8, 0, 2.75, -4 + k * 1.8, 0xffab40, 5); },
  (D) => { const m = D.m, A = 0xff3d7f, B = 0x2b2f3a; // 41 Flying car
    m.box(2.2, 0.9, 4.6, 0, 1.3, 0, A); m.box(2.0, 0.3, 4.4, 0, 0.8, 0, B); m.sph(1.0, 0.75, 1.5, 0, 1.95, -0.3, A);
    D.g.box(1.8, 0.8, 1.6, 0, 2.05, -0.9, 0xffffff); D.g.box(1.85, 0.7, 0.9, 0, 2.0, 0.5, 0xffffff);
    for (const s of [-1, 1]) { m.box(2.6, 0.12, 1.1, 2.3 * s, 1.5, 0.4, 0xeeeeee); m.box(0.12, 0.5, 1.0, 3.5 * s, 1.7, 0.4, 0xeeeeee); for (const z of [-1.4, 1.5]) { wheel(m, 1.15 * s, 0.38, z, 0.38); } m.box(0.5, 0.25, 0.1, 0.7 * s, 1.3, 2.32, 0xfff59d); m.box(0.5, 0.2, 0.1, 0.7 * s, 1.3, -2.32, 0xff1744); }
    m.wing([[0.3, 1.8], [1.6, 2.0], [1.6, 2.6], [0.3, 2.5]], 2.0, 0.1, B); D.fl.push([-0.6, 1.2, 2.4, 0.35, 0x40c4ff], [0.6, 1.2, 2.4, 0.35, 0x40c4ff]);
    D.nav = [3.5, 1.6, 0.4, 2.4, 2.2]; D.eye = [0, 2.2, -0.9]; D.pil = [0, 1.75, -0.6, 0.7]; D.cam = 14; },
  (D) => vgProp(D, { A: 0xe53935, B: 0xfff176, bi: 1, biC: 0xfff176, span: 5.4, finC: 0x1e88e5, cow: 0xeeeeee }),  // 42 Biplane
  (D) => vgProp(D, { A: 0xffd600, B: 0xe53935, hi: 1, floats: 1, span: 7.2, tank: 0xd32f2f, bl: 3 }),            // 43 Water bomber
  (D) => { const m = D.m, A = 0x1c2333, B = 0x00e5ff; // 44 Cyber drone
    m.box(1.4, 0.6, 3.6, 0, 1.6, 0, A); m.cone(0.7, 1.6, 0, 1.6, -2.5, A, 4, -Math.PI / 2, Math.PI / 4); D.g.box(0.9, 0.3, 1.2, 0, 1.95, -0.6, B);
    for (const s of [-1, 1]) { m.wing([[0.6, -0.4], [4.6, 1.4], [4.4, 2.2], [0.6, 1.6]], 1.6, 0.12, 0x2c3650); m.box(0.08, 0.08, 3.0, 0.72 * s, 1.75, 0, B); m.fin([[1.2, 1.8], [1.8, 2.9], [2.4, 2.9], [2.2, 1.8]], 1.0 * s, 0.1, B, 0.4 * s); }
    m.cyl(0.4, 0.35, 0.5, 0, 1.6, 2.0, 0x111111, Math.PI / 2); D.fl.push([0, 1.6, 2.3, 0.45, B]);
    D.nav = [4.5, 1.65, 1.8, 2.2, 2.9]; D.eye = [0, 2.1, -1.0]; D.pil = [0, 1.95, -0.6, 0.55]; D.cam = 16; },
  (D) => vgProp(D, { A: 0x1565c0, B: 0xffffff, span: 5.6, finC: 0xff1744, cow: 0xffeb3b, pr: 1.5 }),               // 45 Aerobatic
  // ---- helicopters & VTOL ----
  (D) => vgHeli(D, 0x6b7a4a, 0x4d5a36, { w: 1.9, L: 9.5, r: 8.2, n: 8, wheels: 1 }, (m) => { for (const s of [-1, 1]) m.cyl(0.55, 0.6, 3.4, 1.5 * s, 3.0, 0.2, 0x3e4a2c, Math.PI / 2); }), // 46 Mi-26
  (D) => vgHeli(D, 0x2b2f33, 0x15181b, { w: 0.85, L: 5.2, r: 4.4, n: 5 }, (m) => { m.cyl(0.06, 0.06, 1.4, 0, 1.0, -3.2, DK, Math.PI / 2); for (const s of [-1, 1]) m.box(0.3, 0.3, 1.2, 0.95 * s, 1.3, 0.2, 0x3a3f45); }), // 47 AH-6 Little Bird
  (D) => vgHeli(D, 0xfafafa, 0xe53935, { w: 1.25, L: 6.6, r: 5.8 }, (m) => { for (const s of [-1, 1]) { m.box(0.05, 0.5, 0.16, 1.26 * s, 1.9, 0.9, 0xe53935); m.box(0.05, 0.16, 0.5, 1.26 * s, 1.9, 0.9, 0xe53935); } }), // 48 Air ambulance
  (D) => vgHeli(D, 0xf2c230, 0xb8860b, { w: 1.2, L: 6.8, r: 5.8, n: 5, wheels: 1, rc: 0x5d4037 }, (m) => { m.box(2.45, 0.1, 3.2, 0, 1.2, 0.8, 0xfff1b0); }), // 49 Gold executive
  (D) => { const m = D.m, A = 0x20263a, B = 0x00e5ff; // 50 Sci-fi quad rotor
    m.sph(1.3, 0.7, 1.7, 0, 1.8, 0, A); D.g.sph(0.9, 0.55, 1.0, 0, 2.15, -0.7, 0x66f0ff); m.box(1.6, 0.2, 2.4, 0, 1.25, 0.2, 0x111522);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { m.box(0.22, 0.16, 3.6, 1.3 * sx, 2.0, 1.3 * sz, 0x3a4466, 0, Math.PI / 4 * sx * sz, 0); m.cyl(0.35, 0.4, 0.4, 2.6 * sx, 2.1, 2.6 * sz, B, 0, 0, 0, 10); D.rot.push({ x: 2.6 * sx, y: 2.35, z: 2.6 * sz, r: 1.9, n: 3, ax: 'y', c: B, rev: sx * sz < 0 }); }
    for (const s of [-1, 1]) { m.cyl(0.06, 0.06, 1.6, 0.9 * s, 0.8, 0, DK, 0, 0, Math.PI / 2); m.cyl(0.06, 0.06, 0.9, 0.9 * s, 1.2, -0.7, DK); m.cyl(0.06, 0.06, 0.9, 0.9 * s, 1.2, 0.7, DK); }
    D.nav = [4.4, 2.3, 2.6, 1.7, 2.4]; D.eye = [0, 2.3, -1.0]; D.pil = [0, 1.9, -0.7, 0.7]; D.cam = 17; },
  (D) => { const m = D.m, A = 0x3b4a3a, B = 0x2a352a; // 51 Ka-52 coaxial
    m.fus([[-5.2, 0.05], [-4.4, 0.6], [-2.4, 0.95], [1.5, 0.95], [5.5, 0.45], [6.2, 0.1]], 0, 1.8, A, 1.1, 1);
    D.g.sph(0.8, 0.6, 1.3, 0, 2.35, -2.6, 0x9fd8ff); m.sph(0.45, 0.4, 0.5, 0, 1.25, -4.4, 0x111111);
    for (const s of [-1, 1]) { m.wing([[0.8, -0.2], [3.4, 0.2], [3.4, 1.2], [0.8, 1.0]], 1.7, 0.14, B); m.cyl(0.3, 0.3, 1.4, 2.4 * s, 1.45, 0.6, 0x555555, Math.PI / 2); m.cyl(0.35, 0.35, 0.25, 1.0 * s, 0.35, 1.6, 0x111111, 0, 0, Math.PI / 2, 12); }
    m.cyl(0.25, 0.25, 0.22, 0, 0.25, -3.6, 0x111111, 0, 0, Math.PI / 2, 12);
    m.fin([[5.0, 2.0], [5.8, 3.6], [6.3, 3.6], [6.2, 1.9]], 0, 0.14, B); m.wing([[0, 5.2], [2.4, 5.4], [2.4, 6.0], [0, 5.9]], 2.2, 0.1, B);
    m.cyl(0.25, 0.3, 1.6, 0, 3.3, 0.2, DK);
    D.rot.push({ x: 0, y: 3.6, z: 0.2, r: 6.0, n: 3, ax: 'y' }, { x: 0, y: 4.3, z: 0.2, r: 6.0, n: 3, ax: 'y', rev: 1 });
    D.nav = [3.4, 1.75, 0.8, 6.2, 3.6]; D.eye = [0, 2.6, -2.8]; D.pil = [0, 2.2, -2.6, 0.7]; D.cam = 18; },
  (D) => vgHeli(D, 0x1e88e5, 0xffffff, { w: 1.15, L: 6.4, r: 5.6, n: 4 }, (m) => { m.cyl(0.05, 0.05, 1.2, 0, 3.9, 0.2, 0xdddddd); m.sph(0.2, 0.2, 0.2, 0, 4.5, 0.2, 0xff1744); m.box(2.35, 0.16, 0.5, 0, 1.9, 1.0, 0xffffff); }), // 52 News heli
  (D) => vgHeli(D, 0x263238, 0x00bcd4, { w: 1.1, L: 6.2, r: 5.5, n: 4, rc: 0x00bcd4 }, (m) => { for (const s of [-1, 1]) m.box(0.05, 0.12, 3.6, 1.12 * s, 1.9, 0.6, 0x00e5ff); m.sph(0.3, 0.3, 0.3, 0, 1.0, -2.6, 0x00e5ff); }), // 53 Cyber stealth scout
);
