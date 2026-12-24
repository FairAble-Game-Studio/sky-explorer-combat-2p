
// ======================= WALKABLE AIRPLANE CABIN (inCabin) + PARACHUTE EJECT =======================
// The cabin lives in its own small scene, rendered instead of the world while the pilot walks inside.
const CS = new THREE.Scene(); CS.background = new THREE.Color(0x0b1420);
CS.add(new THREE.HemisphereLight(0xffffff, 0x8a8070, 2.3)); { const l = new THREE.DirectionalLight(0xfff4e0, 1.4); l.position.set(2, 6, -3); CS.add(l); const l2 = new THREE.DirectionalLight(0xdfeaff, 0.8); l2.position.set(-3, 4, 4); CS.add(l2); }
const CABM = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
const CABINS = [null, null];
const SEATC = [0x2f6fd6, 0xe0524a, 0xf2a93b, 0x3fae72, 0x8e5bd6, 0x2aa7c9];
function cabLayout(p) {
  const A = p.A, cap = A.cap, h = A.k === 'h', jet = A.c === 1;
  const per = jet ? 1 : cap >= 16 && !h ? 4 : 2, rows = Math.max(1, Math.ceil(cap / per)), pitch = jet ? 1.0 : 0.98;
  const hw = jet ? 0.95 : per === 4 ? 1.95 : h ? 1.5 : 1.45, ht = jet ? 2.15 : h ? 2.4 : 2.75;
  const ckL = jet ? 1.7 : 2.3, cabL = rows * pitch + 0.7, rearL = jet ? 0.7 : 1.7;
  const z0 = -ckL - cabL / 2, zC0 = z0 + ckL, zC1 = zC0 + cabL, z1 = zC1 + rearL, seats = [];
  for (let r = 0; r < rows; r++) { const z = zC0 + 0.55 + r * pitch;
    if (per === 4) for (const x of [-1.42, -0.8, 0.8, 1.42]) seats.push({ x, z, s: Math.sign(x) });
    else if (per === 2) for (const x of [-(hw - 0.42), hw - 0.42]) seats.push({ x, z, s: Math.sign(x) });
    else seats.push({ x: -0.3, z, s: -1 }); }
  return { hw, ht, per, rows, pitch, z0, zC0, zC1, z1, seats, cap, jet, h, doorZ: zC1 + rearL * 0.45 };
}
function cabWinTex() { return canvasTex(256, 160, (g) => { const t = g.createLinearGradient(0, 0, 0, 160); t.addColorStop(0, '#2f86e6'); t.addColorStop(0.62, '#a9dcff'); t.addColorStop(1, '#e8f6ff'); g.fillStyle = t; g.fillRect(0, 0, 256, 160);
  g.fillStyle = 'rgba(255,255,255,.95)'; for (const [x, y, r] of [[50, 95, 22], [78, 88, 28], [104, 98, 20], [180, 60, 16], [200, 54, 22], [222, 62, 15], [150, 125, 18], [172, 122, 22]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.fillStyle = '#6aa35a'; g.fillRect(0, 140, 256, 20); g.fillStyle = '#8a939c'; g.fillRect(0, 146, 256, 7); g.fillStyle = '#fff'; for (let x = 6; x < 256; x += 26) g.fillRect(x, 149, 12, 2); }); }
function cabPanelTex() { return canvasTex(256, 128, (g) => { g.fillStyle = '#10161e'; g.fillRect(0, 0, 256, 128); const dial = (x, y, c) => { g.fillStyle = '#05080c'; g.beginPath(); g.arc(x, y, 22, 0, 7); g.fill(); g.strokeStyle = '#8a98a6'; g.lineWidth = 3; g.stroke(); g.strokeStyle = c; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 16, 2.2, 5.4); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 9, y - 10); g.stroke(); };
  [[40, '#3ddc97'], [92, '#4fb4ff'], [164, '#ffb74d'], [216, '#ff6f61']].forEach((q, i) => dial(q[0], 46, q[1])); g.fillStyle = '#1d6fd1'; g.fillRect(112, 22, 32, 50); g.fillStyle = '#8a5a2c'; g.fillRect(112, 50, 32, 22);
  for (let i = 0; i < 12; i++) { g.fillStyle = ['#3ddc97', '#ffd54f', '#ff5252', '#4fb4ff'][i % 4]; g.fillRect(16 + i * 19, 92, 12, 8); } g.fillStyle = '#9fd2ff'; g.fillRect(16, 108, 224, 6); }); }
function buildCabin(p, i) {
  const old = CABINS[i]; if (old) { CS.remove(old.g); old.g.traverse((o) => { if (o.geometry && o.geometry !== old.keep) o.geometry.dispose && 0; }); }
  const L = cabLayout(p), g = new THREE.Group(), m = new MB(), { hw, ht, z0, z1, zC0, zC1 } = L, len = z1 - z0, zc = (z0 + z1) / 2;
  const wallC = L.jet ? 0x6f7a72 : 0xf3efe6, ceilC = 0xfbf8f1, trim = L.jet ? 0x3d4740 : 0x2d6fc4;
  // shell
  m.box(hw * 2 + 0.2, 0.12, len + 0.2, 0, -0.06, zc, L.jet ? 0x3a4038 : 0x3b4a6b); m.box(0.7, 0.13, len, 0, 0.005, zc, L.jet ? 0x4a5246 : 0xb8323a);
  for (const s of [-1, 1]) { m.box(0.12, ht, len, s * (hw + 0.06), ht / 2, zc, wallC); m.box(0.14, 0.16, len, s * (hw - 0.02), 0.08, zc, trim); m.box(0.03, 0.07, len, s * (hw - 0.01), ht * 0.42, zc, trim); }
  m.box(hw * 2 + 0.2, 0.12, len + 0.2, 0, ht + 0.06, zc, ceilC); m.box(0.5, 0.05, len - 0.4, 0, ht - 0.02, zc, 0xfff6d0);
  m.box(hw * 2 + 0.2, ht + 0.2, 0.12, 0, ht / 2, z0 - 0.06, wallC); m.box(hw * 2 + 0.2, ht + 0.2, 0.12, 0, ht / 2, z1 + 0.06, wallC);
  // cockpit: pilot seats, glowing dashboard, yoke, partition with open doorway
  const zCk = z0 + (zC0 - z0) * 0.55, seatX = L.jet ? 0 : 0.42;
  for (const x of L.jet ? [0] : [-seatX, seatX]) { m.box(0.62, 0.16, 0.6, x, 0.42, zCk + 0.1, 0x2b3240); m.box(0.62, 0.95, 0.16, x, 0.92, zCk + 0.42, 0x2b3240); m.box(0.4, 0.2, 0.12, x, 1.48, zCk + 0.42, 0x3c4658); }
  m.box(hw * 1.7, 0.62, 0.55, 0, 0.62, z0 + 0.32, 0x232a33); m.box(hw * 1.7, 0.08, 0.7, 0, 0.96, z0 + 0.36, 0x171c22);
  for (const x of L.jet ? [0] : [-seatX]) { m.cyl(0.035, 0.035, 0.42, x, 0.95, zCk - 0.42, 0x0e1115); m.box(0.38, 0.06, 0.06, x, 1.17, zCk - 0.42, 0x0e1115); }
  const dw = Math.min(0.5, hw * 0.45);
  for (const s of [-1, 1]) m.box(hw - dw, ht, 0.1, s * (hw + dw) / 2, ht / 2, zC0, trim === 0x2d6fc4 ? 0xe6e0d2 : 0x4c564d);
  for (const s of [-1, 1]) m.box(0.08, ht, 0.14, s * (dw + 0.03), ht / 2, zC0, 0xffc94a);
  // passenger seats + overhead bins
  L.seats.forEach((q, k) => { const c = SEATC[(k + p.ac) % SEATC.length], d = SEATC[(k + p.ac + 2) % SEATC.length];
    m.box(0.56, 0.14, 0.52, q.x, 0.42, q.z, c); m.box(0.56, 0.78, 0.13, q.x, 0.86, q.z + 0.31, d); m.box(0.34, 0.2, 0.05, q.x, 1.02, q.z + 0.235, 0xf7f3ea);
    m.box(0.5, 0.34, 0.06, q.x, 0.2, q.z + 0.05, 0x555f6b); for (const s of [-1, 1]) m.box(0.06, 0.08, 0.46, q.x + s * 0.29, 0.66, q.z + 0.02, 0x26303a); });
  if (!L.jet && ht > 2.3) for (const s of [-1, 1]) { m.box(0.62, 0.5, zC1 - zC0 - 0.2, s * (hw - 0.33), ht - 0.42, (zC0 + zC1) / 2, 0xf7f4ec); m.box(0.04, 0.06, zC1 - zC0 - 0.2, s * (hw - 0.64), ht - 0.6, (zC0 + zC1) / 2, trim);
    for (let z = zC0 + 0.3; z < zC1 - 0.2; z += L.pitch) m.box(0.03, 0.46, 0.03, s * (hw - 0.65), ht - 0.42, z, 0xcfc7b6); }
  // rear galley + exit door
  if (!L.jet) { m.box(0.7, 1.0, 0.9, -(hw - 0.38), 0.5, z1 - 0.5, 0xd9dde3); m.box(0.72, 0.06, 0.92, -(hw - 0.38), 1.02, z1 - 0.5, 0x9aa4b0); m.box(0.2, 0.2, 0.2, -(hw - 0.38), 1.15, z1 - 0.5, 0xff7043); }
  m.box(0.1, 1.95, 1.0, hw - 0.02, 0.98, L.doorZ, 0xdfe6ee); for (const yy of [0.05, 1.92]) m.box(0.12, 0.08, 1.1, hw - 0.04, yy, L.doorZ, 0xffc107); m.box(0.12, 1.9, 0.08, hw - 0.04, 0.98, L.doorZ - 0.52, 0xffc107); m.box(0.12, 1.9, 0.08, hw - 0.04, 0.98, L.doorZ + 0.52, 0xffc107);
  m.box(0.13, 0.1, 0.3, hw - 0.08, 1.0, L.doorZ + 0.3, 0xe53935); m.box(0.13, 0.26, 0.7, hw - 0.08, 1.72, L.doorZ, 0x2e9e57);
  g.add(m.mesh(CABM));
  // dashboard screen (glowing) + front windshield
  const pn = new THREE.Mesh(new THREE.PlaneGeometry(hw * 1.55, 0.5), new THREE.MeshBasicMaterial({ map: cabPanelTex(), fog: false })); pn.position.set(0, 1.02, z0 + 0.6); pn.rotation.x = -0.95; g.add(pn);
  const wt = cabWinTex(), wm = new THREE.MeshBasicMaterial({ map: wt, fog: false });
  const fw = new THREE.Mesh(new THREE.PlaneGeometry(hw * 1.5, Math.min(0.95, ht - 1.2)), wm); fw.position.set(0, ht - 0.62, z0 + 0.02); g.add(fw);
  // side windows
  const wins = []; for (let z = zC0 + 0.55; z < zC1 - 0.1; z += L.pitch) wins.push(z); if (L.jet) wins.push(zCk);
  const wg = new THREE.PlaneGeometry(0.5, 0.66), fg = new THREE.PlaneGeometry(0.62, 0.78);
  for (const z of wins) for (const s of [-1, 1]) { const w = new THREE.Mesh(wg, wm); w.position.set(s * (hw - 0.005), 1.5, z); w.rotation.y = -s * Math.PI / 2; g.add(w);
    const f = new THREE.Mesh(fg, bmat(0xd6dde6)); f.position.set(s * (hw + 0.03), 1.5, z); f.rotation.y = -s * Math.PI / 2; f.renderOrder = -1; g.add(f); }
  // ceiling lights
  for (let z = zC0 + 0.4; z < z1 - 0.3; z += 1.6) { const l = new THREE.Mesh(gget('cabl', () => new THREE.SphereGeometry(0.11, 10, 8)), bmat(0xfff3c4)); l.position.set(0, ht - 0.06, z); l.scale.set(1, 0.45, 1.6); g.add(l); }
  // people: co-pilot / pilot seat buddy, flight attendant, seated passengers (filled per frame)
  const mate = makeWalker((p.pl + 5) % PIL.length); mate.root.position.set(L.jet ? 0 : seatX, 0.05, zCk + 0.05); mate.root.rotation.y = 0; mate.root.scale.setScalar(0.8); g.add(mate.root);
  let att = null; if (!L.jet) { att = new THREE.Mesh(personGeo(11, 0), VMAT); att.position.set(hw - 0.45, 0, z1 - 0.55); att.rotation.y = Math.PI; g.add(att); }
  const pax = L.seats.map((q) => { const o = new THREE.Mesh(personGeo(0, 5), VMAT); o.position.set(q.x, 0.0, q.z + 0.02); o.visible = false; g.add(o); return o; });
  const me = makeWalker(p.pl); me.root.scale.setScalar(0.6); g.add(me.root);
  const sign = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(256, 64, (c) => { c.fillStyle = '#1f7a55'; c.beginPath(); c.roundRect(4, 4, 248, 56, 16); c.fill(); c.fillStyle = '#fff'; c.font = '900 30px Tahoma,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🚪 ทางออก EXIT', 128, 33); }), transparent: true, depthTest: true, fog: false }));
  sign.position.set(hw - 0.12, 2.05, L.doorZ); sign.scale.set(1.1, 0.28, 1); sign.rotation.y = -Math.PI / 2; if (ht > 2.2) g.add(sign);
  CS.add(g);
  const C = CABINS[i] = { g, L, pax, me, mate, att, ac: p.ac, pl: p.pl, wt, cam: new THREE.PerspectiveCamera(70, 1, 0.05, 80), hearts: [], paxN: -1 };
  for (let k = 0; k < 6; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(64, 64, (c) => { c.font = '52px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(k % 2 ? '💛' : '😊', 32, 34); }), transparent: true, depthTest: false, fog: false })); s.visible = false; g.add(s); C.hearts.push({ s, t: 0 }); }
  return C;
}
const inCab = (p) => !!p.inCabin;
// ---- enter / leave ----
function cabOf(p) { const i = Math.max(0, locals().indexOf(p)); let C = CABINS[i]; if (!C || C.ac !== p.ac || C.pl !== p.pl) C = buildCabin(p, i); return C; }
function enterCabin(p) {
  if (p.foot || p.inCabin || p.dead > 0) return; p.inCabin = true; p.ap = !p.gnd; p.sit = -1; p.cx = 0; p.cz = Math.min(cabOf(p).L.zC1 - 0.6, cabOf(p).L.zC0 + 2.6); p.cyaw = 0; p.ccy = 0; p.camP = 0; p.cvy = 0; p.cg = true; p.cph = 0; p.camOk = false; p.shop = null;
  sfx.board(); say(p, p.ap ? '🚶 เข้าห้องโดยสารแล้ว! 🤖 ออโต้ไพลอตบินให้อัตโนมัติ' : '🚶 เข้าห้องโดยสารแล้ว! เดินดูในเครื่องได้เลย', 2.6, 'ok');
}
function leaveCabin(p) { if (!p.inCabin) return; p.inCabin = false; p.ap = false; p.sit = -1; p.camOk = false; sfx.board(); say(p, '✈️ กลับห้องนักบินแล้ว บินต่อได้เลย!', 2, 'ok'); }
function cabinExit(p) { if (!p.inCabin) return; if (p.gnd) { if (p.spd >= 9) { say(p, 'เบรกให้หยุดก่อนนะ ⬇️', 1.6); sfx.nope(); return; } p.inCabin = false; p.ap = false; p.sit = -1; exitCraft(p); } else eject(p); }
function eject(p) {
  if (p.foot || p.dead > 0 || p.gnd) { say(p, '🪂 ดีดตัวได้ตอนบินอยู่บนฟ้าเท่านั้น', 1.6); return; }
  p.inCabin = false; p.ap = false; p.sit = -1; p.cr = { x: p.x, y: p.y, z: p.z, yaw: p.yaw, fly: 1, spd: Math.max(p.spd, p.A.v * 0.5), gnd: false, pit: 0 }; p.chp = p.hp;
  const sx = Math.cos(p.yaw), sz = Math.sin(p.yaw); p.foot = true; p.hp = mxHp(p); p.x += sx * (p.M.D.nav[0] * 0.6 + 2); p.z += sz * (p.M.D.nav[0] * 0.6 + 2); p.chute = true; p.vy = 1; p.vx = sx * 4; p.vz = sz * 4; p.spd = 4; p.pitch = p.roll = 0; p.thr = 0;
  p.camOk = false; p.camP = 0.1; p.tr = []; p.grace = Math.max(p.grace, 6); sfx.jump(); say(p, '🪂 ดีดตัวแล้ว! กางร่มชูชีพลอยลงพื้นอย่างปลอดภัย', 2.8, 'ok');
}
function stepAway(p, dt) { const c = p.cr; if (!c || !c.fly) return; const A = p.A, ez = !G.real; c.spd = lerp(c.spd, A.v * 0.55, Math.min(1, dt * 0.5)); const g = W.ground(c.x, c.z, c.y, 3), fl = Math.max(g, 0), agl = c.y - fl;
  let vy = 0; if (!c.gnd) { if (agl < 70) vy = 6; if (c.y > CEIL - 150) vy = -3; } c.x += Math.sin(c.yaw) * c.spd * dt; c.z -= Math.cos(c.yaw) * c.spd * dt; c.y += vy * dt;
  if (Math.abs(c.x) > BOUND || Math.abs(c.z) > BOUND) { c.x = clamp(c.x, -BOUND, BOUND); c.z = clamp(c.z, -BOUND, BOUND); c.yaw = wrapA(c.yaw + dt * 0.6); }
  const g2 = Math.max(W.ground(c.x, c.z, c.y, 3), A.sea ? -99 : 0); if (!c.gnd && c.y <= g2 + 0.2 && vy <= 0) { c.y = g2; c.gnd = true; c.spd = 0; } }
function landChute(p) { p.chute = false; const c = p.cr; if (c && c.fly) { const s = W.nearest(p.x, p.z), q = s.park[p.slot % s.park.length]; p.cr = { x: q.x, y: s.h, z: q.z, yaw: q.yaw }; say(p, '🪂 ลงพื้นปลอดภัย! ✈️ เครื่องบินรออยู่ที่ ' + s.fl + ' ' + s.code, 3, 'ok'); } }
// ---- autopilot for the piloted aircraft while the player is in the cabin ----
function stepAuto(p, h) {
  if (p.gnd) { p.spd = Math.max(0, p.spd - 30 * h); p.thr = 0; p.vx = p.vz = p.vy = 0; p.pitch = lerp(p.pitch, 0, h * 4); p.roll = lerp(p.roll, 0, h * 4); p.rpm = Math.max(0.3, p.rpm - h * 0.3); return; }
  const A = p.A; p.apYaw = p.apYaw == null ? p.yaw : p.apYaw; p.yaw = wrapA(p.yaw + clamp(wrapA(p.apYaw - p.yaw), -0.8 * h, 0.8 * h)); p.pitch = lerp(p.pitch, 0, Math.min(1, h * 1.6)); p.roll = lerp(p.roll, 0, Math.min(1, h * 2.2));
  const V = A.v * (A.k === 'h' ? 0.5 : 0.58); p.spd = lerp(p.spd, V, Math.min(1, h * 0.8)); p.thr = 0.6; p.rpm = Math.min(1, p.rpm + h);
  const g = W.ground(p.x, p.z, p.y, 3), fl = Math.max(g, 0), agl = p.y - fl; let vy = 0; if (agl < 70) vy = 7; if (p.y > CEIL - 150) vy = -3; p.vy = lerp(p.vy, vy, Math.min(1, h * 1.5));
  p.vx = Math.sin(p.yaw) * p.spd; p.vz = -Math.cos(p.yaw) * p.spd; p.x += p.vx * h; p.y += p.vy * h; p.z += p.vz * h; p.vsi = p.vy; p.fuel = Math.max(0, p.fuel - h * 0.1);
  if (Math.abs(p.x) > BOUND || Math.abs(p.z) > BOUND) { p.x = clamp(p.x, -BOUND, BOUND); p.z = clamp(p.z, -BOUND, BOUND); p.apYaw = Math.atan2(-p.x, p.z); }
  const f2 = Math.max(W.ground(p.x, p.z, p.y, 3), A.sea ? -99 : 0); if (p.y < f2) { p.y = f2; }
  p.agl = p.y - fl;
}
// ---- walking inside the cabin (cabin-local coordinates) ----
function stepCabin(p, h) {
  const C = cabOf(p), L = C.L, I = p.in; if (p.sit >= 0) { p.cx = L.seats[p.sit].x; return; }
  const m = Math.min(1, Math.hypot(I.x, I.y)); p.ccy = wrapA(p.ccy + I.x * 1.7 * h * (0.35 + 0.65 * Math.max(0, 1 - Math.abs(I.y) * 0.5)));
  let tx = 0, tz = 0; if (m > 0.05) { const a = p.ccy + Math.atan2(I.x, I.y); tx = Math.sin(a) * 3.4 * m; tz = -Math.cos(a) * 3.4 * m; p.cyaw = wrapA(p.cyaw + wrapA(a - p.cyaw) * Math.min(1, h * 12)); }
  const k = Math.min(1, h * 12); p.cvx = lerp(p.cvx || 0, tx, k); p.cvz = lerp(p.cvz || 0, tz, k);
  if (I.jump && p.cg && !p.jh) { p.cvy = 6.2; p.cg = false; p.jh = true; sfx.jump(); } if (!I.jump) p.jh = false;
  p.cvy -= 22 * h; p.cx += p.cvx * h; p.cz += p.cvz * h; p.cy = (p.cy || 0) + p.cvy * h; if (p.cy <= 0) { p.cy = 0; p.cvy = 0; p.cg = true; }
  const r = 0.3; p.cx = clamp(p.cx, -L.hw + r, L.hw - r); p.cz = clamp(p.cz, L.z0 + 1.25, L.z1 - r - 0.05);
  // seats block the sides of the aisle (jump over a row is not needed: keep to the aisle)
  for (const q of L.seats) if (Math.abs(p.cz - q.z - 0.05) < 0.36 && Math.abs(p.cx - q.x) < 0.3 + r && (p.cy || 0) < 0.9) { const dx = p.cx - q.x; p.cx = q.x + (Math.abs(dx) < 0.01 ? -q.s : Math.sign(dx)) * (0.3 + r); }
  p.cx = clamp(p.cx, -L.hw + r, L.hw - r); p.csp = Math.hypot(p.cvx, p.cvz);
}
function cabSeatedIdx(p) { const n = p.pax.length + (p.foot ? 0 : 0); return Math.min(n, cabOf(p).L.seats.length); }
function nearPax(p) { const C = cabOf(p), n = cabSeatedIdx(p); let b = -1, bd = 1.9; for (let k = 0; k < n; k++) { const q = C.L.seats[k], d = Math.hypot(q.x - p.cx, q.z - p.cz); if (d < bd) { bd = d; b = k; } } return b; }
function cabSeat(p) { if (!p.inCabin) return; const C = cabOf(p); if (p.sit >= 0) { const q = C.L.seats[p.sit]; p.sit = -1; p.cx = C.L.per === 1 ? 0.45 : Math.abs(q.x) > 1.2 ? q.s * 0.42 : 0; p.cz = q.z - 0.05; sfx.board(); say(p, '🧍 ลุกขึ้นแล้ว เดินต่อได้เลย', 1.4); return; }
  let b = 0, bd = 1e9; C.L.seats.forEach((q, k) => { const win = C.L.per === 4 ? Math.abs(q.x) > 1.2 : true, d = Math.hypot(q.x - p.cx, q.z - p.cz) + (win ? 0 : 0.7); if (d < bd) { bd = d; b = k; } }); p.sit = b; p.slk = 0; sfx.board(); say(p, '💺 นั่งดูวิวสบายๆ มองออกหน้าต่างได้เลย! (แตะอีกทีเพื่อลุก)', 2.2, 'ok'); }
function cabGreet(p) { if (!p.inCabin) return; const C = cabOf(p), k = nearPax(p); if (k < 0) { const n = cabSeatedIdx(p); say(p, n ? '👋 เดินเข้าไปใกล้ผู้โดยสารก่อนนะ' : '👋 ยังไม่มีผู้โดยสารบนเครื่อง ลองทักพนักงานต้อนรับดูนะ', 1.8); if (!n && C.att) cabHeart(C, C.att.position.x, 2.3, C.att.position.z); return; }
  const q = C.L.seats[k]; p.wv = G.t + 1.6; p.wvK = k; cabHeart(C, q.x, 2.1, q.z); sfx.ring(3); pop(p, ['👋 สวัสดีค่า!', '😊 หวัดดีครับ!', '💛 ขอบคุณค่ะ!'][k % 3]); }
function cabHeart(C, x, y, z) { const h = C.hearts.find((o) => o.t <= 0) || C.hearts[0]; h.t = 1.6; h.s.position.set(x, y, z); h.s.visible = true; }
function cabinCam(c, p, asp, dt) {
  const C = cabOf(p), L = C.L, tall = asp < 0.7; c.aspect = asp; c.clearViewOffset(); c.near = 0.05; c.fov = tall ? 76 : 66;
  const k = Math.min(1, dt * 7), py = p.cy || 0;
  if (p.sit >= 0) { const q = L.seats[p.sit], s = q.s || 1; c.fov = tall ? 82 : 72; const ox = q.x + s * 0.1, oy = 1.5, oz = q.z - 0.02; c.position.set(ox, oy, oz); const lk = p.slk || 0; c.lookAt(ox + s * 4, oy - 0.25, oz - 1.1 + lk * 2.4); if (lk < -0.9) c.lookAt(ox - s * 2.5 - lk * 1.5, oy - 0.3, oz - 2.2); }
  else { const cy = p.ccy, pt = 0.3 + clamp(p.camP || 0, -0.25, 0.35) * 0.5, hx = p.cx, hy = py + 1.75, hz = p.cz; let d = tall ? 3.1 : 2.7;
    const bx = (x) => clamp(x, -L.hw + 0.12, L.hw - 0.12), bz = (z) => clamp(z, L.z0 + 0.12, L.z1 - 0.12);
    let px = hx - Math.sin(cy) * Math.cos(pt) * d, pz = hz + Math.cos(cy) * Math.cos(pt) * d, pyy = hy + Math.sin(pt) * d; px = bx(px); pz = bz(pz); pyy = Math.min(pyy, L.ht - 0.15);
    if (Math.hypot(px - hx, pz - hz) < 0.9) pyy = Math.min(L.ht - 0.12, hy + 1.1);
    // over-the-shoulder: pulled back up to d, but never through the walls / ceiling / floor / cockpit partition
    const fx = Math.sin(cy) * Math.cos(pt), fz = -Math.cos(cy) * Math.cos(pt), fy = -Math.sin(pt); let dd = d;
    const lim = (o, dir, lo, hi) => { if (dir < -1e-4) dd = Math.min(dd, (o - lo) / -dir); else if (dir > 1e-4) dd = Math.min(dd, (hi - o) / dir); };
    lim(hx, fx, -L.hw + 0.12, L.hw - 0.12); lim(hz, fz, L.z0 + 0.15, L.z1 - 0.15); lim(hy, fy, 0.35, L.ht - 0.18); dd = Math.max(0.2, dd);
    px = hx - fx * dd; pz = hz - fz * dd; pyy = hy - fy * dd;
    const close = dd < 1.3 ? 1 : 0;
    if (!p.camOk || !C.cp) { C.cp = new THREE.Vector3(px, pyy, pz); p.camOk = true; } C.cp.x = lerp(C.cp.x, px, k); C.cp.y = lerp(C.cp.y, pyy, k); C.cp.z = lerp(C.cp.z, pz, k); C.cp.x = bx(C.cp.x); C.cp.z = bz(C.cp.z);
    c.position.copy(C.cp); if (close) { c.position.y = Math.min(L.ht - 0.15, c.position.y + 0.55); } c.lookAt(hx + fx * 3, hy + fy * 3 - 0.3, hz + fz * 3); }
  c.updateProjectionMatrix(); c.updateMatrixWorld();
}
function cabinUpdate(C, p, dt) {
  const L = C.L, t = G.t, n = Math.min(p.pax.length, L.seats.length); C.paxN = n;
  C.pax.forEach((o, k) => { o.visible = k < n && p.sit !== k; if (!o.visible) return; const look = (k * 3 + p.slot + 1) % 10, wv = p.wv > t && (p.wvK === k || Math.abs(p.wvK - k) === 1), pose = wv ? (Math.floor(t * 5) % 2 ? 3 : 4) : 5;
    o.geometry = personGeo(look, pose); const q = L.seats[k]; o.position.y = Math.sin(t * 2.2 + k) * 0.025; o.rotation.y = Math.sin(t * 0.7 + k * 1.3) * 0.35 + (wv ? -q.s * 0.6 : 0); });
  C.mate.root.position.y = 0.05 + Math.sin(t * 1.7) * 0.02; if (C.att) { C.att.geometry = personGeo(11, Math.floor(t * 3) % 2 && Math.sin(t * 0.5) > 0.3 ? 3 : 0); C.att.rotation.y = Math.PI + Math.sin(t * 0.8) * 0.5; }
  const w = C.me; w.root.visible = p.sit < 0; const q = p.sit >= 0 ? L.seats[p.sit] : null;
  if (q) { w.root.position.set(q.x, -0.38, q.z + 0.04); w.root.rotation.y = 0; w.legs[0].rotation.x = w.legs[1].rotation.x = -1.45; w.body.position.y = 0; }
  else { w.root.position.set(p.cx, p.cy || 0, p.cz); w.root.rotation.y = -p.cyaw; w.cph = (w.cph || 0) + (p.csp || 0) * dt * 2.2; const a = p.cg ? Math.sin(w.cph) * Math.min(1, (p.csp || 0) / 2.2) * 0.8 : 0.4; w.legs[0].rotation.x = a; w.legs[1].rotation.x = -a; }
  w.gun.visible = false; w.crown.visible = !!p.sv.crown; w.jet.visible = false;
  for (const h of C.hearts) if (h.t > 0) { h.t -= dt; h.s.position.y += dt * 0.5; h.s.material.opacity = clamp(h.t / 0.6, 0, 1); h.s.scale.setScalar(0.55); if (h.t <= 0) h.s.visible = false; }
  C.wt.offset.x = (C.wt.offset.x + dt * (p.gnd ? 0.005 : 0.06)) % 1;
}
function drawCabin(p, x, y, w, h, dt, flip) {
  const C = cabOf(p); cabinUpdate(C, p, dt); const c = C.cam; cabinCam(c, p, w / h, dt); if (flip) c.rotateZ(Math.PI);
  for (const o of CABINS) if (o) o.g.visible = o === C; CS.background.setHex(W && W.def ? W.def.sky[1] : 0xbfe6ff);
  renderer.setViewport(x, y, w, h); renderer.setScissor(x, y, w, h); renderer.render(CS, c);
}
