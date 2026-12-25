
// ======================= VG-20 part 2: runways/taxiways, life, stations, upgrades, airlines, day/night =======================
// ---------- 10 numbered landing lanes + yellow taxiway turnoffs into Gate 1..10 ----------
function runwayComplex(w, s, L) {
  const h = s.h, { d1, d2 } = s, M = MEGA;
  const LW = 15, PITCH = 24, X_OUT = -372, LEN = 1000;
  s.rwy = []; s.thr = []; s.taxiL = []; s.rwyL = [];
  for (let k = 0; k < 10; k++) {
    const cx = X_OUT + k * PITCH, no = String(k + 1).padStart(2, '0');
    L.bx(d1, LW, 0.18, LEN, cx, h + 0.02, 0, 0x3a4049);
    for (const e of [-1, 1]) L.bx(d2, 0.6, 0.19, LEN - 8, cx + e * (LW / 2 - 1), h + 0.05, 0, 0xffffff);
    for (let z = -LEN / 2 + 50; z < LEN / 2 - 40; z += 34) L.bx(d2, 0.8, 0.19, 16, cx, h + 0.05, z, 0xffffff);
    for (const e of [-1, 1]) for (let q = 0; q < 4; q++) L.bx(d2, 1.4, 0.19, 22, cx + (q - 1.5) * 3.2, h + 0.05, e * (LEN / 2 - 22), 0xffffff); // threshold bars
    L.sign(s.far, ['RWY ' + no], '#ffffff', '#1b1b1b', 13, 5, cx, h + 0.25, -LEN / 2 + 62, 0).rotation.x = -Math.PI / 2;
    L.sign(s.far, ['RWY ' + no], '#ffffff', '#1b1b1b', 13, 5, cx, h + 0.25, LEN / 2 - 62, Math.PI).rotation.x = -Math.PI / 2;
    L.sign(s.det, ['RWY ' + no], '#111a2a', '#ffd21f', 9, 3, cx, h + 2.2, -LEN / 2 - 6, 0);
    s.rwy.push(cx);
    // edge lights left & right: white, amber near the ends
    for (let z = -LEN / 2; z <= LEN / 2; z += 50) for (const e of [-1, 1]) s.rwyL.push({ p: L.p(cx + e * (LW / 2 + 1), z), c: Math.abs(z) > LEN / 2 - 150 ? 0xffb300 : 0xffffff });
    // threshold lights: green at approach end, red at far end (flashing sequentially)
    for (let q = -3; q <= 3; q++) { s.thr.push({ p: L.p(cx + q * 2.2, -LEN / 2 - 2), c: 0x00ff66, i: q + 3, k }); s.thr.push({ p: L.p(cx + q * 2.2, LEN / 2 + 2), c: 0xff2020, i: 6 - (q + 3), k }); }
  }
  // collector taxiway beside the lanes, cross taxiways around the runway ends, apron taxiway, turnoffs to each gate
  const YEL = 0xffd21f;
  const strip = (x0, x1, z0, z1, col) => L.bx(d1, Math.abs(x1 - x0), 0.18, Math.abs(z1 - z0), (x0 + x1) / 2, h + 0.03, (z0 + z1) / 2, col || 0x4a515b);
  const line = (x0, x1, z0, z1) => { // yellow centre line, striped look
    if (Math.abs(x1 - x0) > Math.abs(z1 - z0)) { const a = Math.min(x0, x1), b = Math.max(x0, x1); for (let x = a; x < b; x += 6) L.bx(d2, 3.6, 0.2, 0.9, x + 1.8, h + 0.06, z0, YEL); }
    else { const a = Math.min(z0, z1), b = Math.max(z0, z1); for (let z = a; z < b; z += 6) L.bx(d2, 0.9, 0.2, 3.6, x0, h + 0.06, z + 1.8, YEL); }
  };
  const blue = (x, z) => s.taxiL.push(L.p(x, z));
  const XC = -128; // collector taxiway (west of lanes... actually east side toward main runway)
  strip(XC - 9, XC + 9, -560, 560); line(XC, XC, -560, 560);
  for (let z = -560; z <= 560; z += 30) for (const e of [-1, 1]) blue(XC + e * 10, z);
  // lane exits onto collector
  for (const cx of s.rwy) for (const z of [-300, 300]) { strip(cx, XC, z - 7, z + 7); line(cx, XC, z, z); }
  // cross taxiways around both runway ends, from collector across to the apron taxiway
  const XA = 84; // apron taxiway parallel in front of the gates
  for (const e of [-1, 1]) { const z = e * 545; strip(XC, XA, z - 9, z + 9); line(XC, XA, z, z); for (let x = XC; x <= XA; x += 30) for (const q of [-1, 1]) blue(x, z + q * 10); }
  strip(XA - 9, XA + 9, -545, 545); line(XA, XA, -545, 545);
  for (let z = -545; z <= 545; z += 30) for (const e of [-1, 1]) blue(XA + e * 10, z);
  // turnoffs into each gate bay
  s.turn = [];
  s.gateZ.forEach((gz, gi) => {
    const xEnd = 128;
    strip(XA, xEnd, gz - 6, gz + 6); line(XA, xEnd, gz, gz);
    // striped lead-in chevrons
    for (let x = XA + 4; x < xEnd; x += 8) for (const e of [-1, 1]) L.bx(d2, 2.4, 0.2, 0.7, x, h + 0.06, gz + e * 4.6, YEL);
    for (let x = XA + 6; x < xEnd; x += 12) blue(x, gz + 6.8);
    L.sign(s.det, ['TAXI → GATE ' + (gi + 1)], '#1b1b1b', '#ffd21f', 10, 2.2, XA + 12, h + 1.8, gz - 8, -Math.PI / 2);
    s.turn.push({ gz });
  });
  s.taxiXA = XA;
}
const _mega = megaTerminal;
megaTerminal = function (w, s, L, P) { _mega(w, s, L, P); runwayComplex(w, s, L); };

// ---------- glow light pools (runway edges, thresholds, taxiway) ----------
function mkPoints(list, size) { const n = list.length, p = new Float32Array(n * 3), c = new Float32Array(n * 3); list.forEach((l, i) => { p.set(l.p, i * 3); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ size, map: glowTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.frustumCulled = false; return m; }
function ensureLights(s) {
  if (s.lp || !s.rwyL) return;
  s.lp = { edge: mkPoints(s.rwyL.map((l) => ({ p: [l.p[0], s.h + 0.7, l.p[1]] })), 5), thr: mkPoints(s.thr.map((l) => ({ p: [l.p[0], s.h + 0.7, l.p[1]] })), 7), taxi: mkPoints(s.taxiL.map((l) => ({ p: [l[0], s.h + 0.6, l[1]] })), 4.5) };
  const setC = (pts, fn) => { const c = pts.geometry.attributes.color; for (let i = 0; i < c.count; i++) { const q = new THREE.Color(fn(i)); c.setXYZ(i, q.r, q.g, q.b); } c.needsUpdate = true; };
  setC(s.lp.edge, (i) => s.rwyL[i].c); setC(s.lp.thr, (i) => s.thr[i].c); setC(s.lp.taxi, (i) => (i % 5 === 0 ? 0x00e676 : 0x2f7bff));
  W.g.add(s.lp.edge, s.lp.thr, s.lp.taxi);
}

// ---------- living passengers with passports & suitcases ----------
const PAXN = 44, paxPool = [];
function paxGeo(look, pc, bc) {
  const key = 'aptpax' + look + '_' + pc + '_' + bc; return gget(key, () => { const src = personGeo(look, 1), m = new MB(); m.p = Array.from(src.attributes.position.array); m.n = Array.from(src.attributes.normal.array); m.c = Array.from(src.attributes.color.array);
    m.box(0.2, 0.3, 0.05, 0.5, 1.05, -0.3, pc); // passport held in hand
    m.box(0.46, 0.66, 0.26, -0.72, 0.36, 0.42, bc); m.box(0.05, 0.55, 0.05, -0.72, 0.95, 0.42, 0x90a4ae); m.box(0.2, 0.05, 0.05, -0.72, 1.22, 0.42, 0x37474f); // rolling suitcase
    for (const e of [-1, 1]) m.cyl(0.06, 0.06, 0.05, -0.72 + e * 0.15, 0.05, 0.42, 0x111111, 0, 0, Math.PI / 2, 8);
    return m.geo(); });
}
const PASSCOLS = [0x8e1b2c, 0x1a3d8f, 0x1b5e20, 0x4a148c, 0x212121], BAGCOLS2 = [0xe53935, 0x1e88e5, 0xfdd835, 0x43a047, 0x8e24aa, 0xff7043, 0xec407a];
function paxPath(s) { // loop: back entrance -> check-in -> security -> immigration -> shops -> gates -> back along the side
  const L = [[332, 0], [314, 6], [300, -4], [290, 0], [272, 4], [256, 0], [240, 10], [224, 24], [206, 50], [198, 84], [232, 94], [268, 96], [300, 94], [330, 60]];
  return L;
}
function updatePax(s, t, dt) {
  if (!s.pax) { s.pax = []; const path = paxPath(s); for (let k = 0; k < PAXN; k++) { const m = new THREE.Mesh(paxGeo(k % 10, PASSCOLS[k % 5], BAGCOLS2[k % 7]), VMAT); s.aptG.add(m); const side = k % 2 ? 1 : -1; s.pax.push({ m, u: k / PAXN, sp: 0.012 + (k % 5) * 0.002, off: side * (4 + (k % 4) * 5), path, side }); } }
  for (const o of s.pax) {
    o.u = (o.u + o.sp * dt) % 1; const P = o.path, f = o.u * P.length, i = Math.floor(f), a = P[i], b = P[(i + 1) % P.length], q = f - i;
    let lx = lerp(a[0], b[0], q), lz = lerp(a[1], b[1], q) + o.off * (i >= 10 ? -1 : 1) * 0.6 + o.off * 0.4;
    lz = clamp(lz, -100, 100);
    const nx = b[0] - a[0], nz = b[1] - a[1];
    const w = s.L.p(lx, lz); o.m.position.set(w[0], s.h + 0.1 + Math.abs(Math.sin(t * 7 + o.off)) * 0.08, w[1]);
    const w2 = s.L.p(lx + nx, lz + nz); o.m.rotation.y = Math.atan2(-(w2[0] - w[0]), -(w2[1] - w[1]));
    o.lx = lx; o.lz = lz;
  }
}

// ---------- belt / tray animation ----------
function updateBelts(t) {
  for (const b of APT.sites.length ? [] : []) {}
  for (const s of APT.sites) { if (!s.belts) continue; if (s.aptG && !s.aptG.parent) continue;
    for (const b of s.belts) { if (b.s !== s) continue; const f = (t * b.sp + b.ph) % 1, lx = lerp(b.x0, b.x1, f); let y = b.y; if (b.loader) y = s.h + 0.9 + f * 2.2; const w = s.L.p(lx, b.z); b.m.position.set(w[0], y, w[1]); b.m.rotation.y = -s.L.yaw; b.m.visible = f < 0.96; }
    for (const tr of s.trays || []) { const f = (t * 0.12 + tr.ph) % 1, lx = lerp(tr.x0, tr.x1, f), w = s.L.p(lx, tr.z); tr.g.position.set(w[0], s.h + 1.05, w[1]); tr.g.rotation.y = -s.L.yaw; tr.g.visible = f < 0.97; }
    for (const sp of s.bubbles || []) { sp.position.y = sp.userData.y0 || (sp.userData.y0 = sp.position.y); sp.position.y += Math.sin(t * 2 + sp.userData.ph) * 0.25; }
  }
}

// ---------- stations ----------
const _useOf = useOf;
useOf = function (p) {
  if (p.foot && !(p.dead > 0) && W) { const s = W.siteAt(p.x, p.z); if (s && s.mega) { for (const q of s.stations) if (Math.hypot(q.x - p.x, q.z - p.z) < q.r && Math.abs(p.y - s.h) < 4) return { k: 'apt', q, t: q.t }; } }
  const u = _useOf(p); if (u && u.k === 'shop' && u.q.k === 'upg') return { k: 'upg', t: '🔧 อัปเกรดเครื่องบิน' }; return u;
};
const _doUse = doUse;
doUse = function (p) {
  const u = useOf(p); if (!u) return;
  if (u.k === 'upg') { openUpg(p.seat || 0); return; }
  if (u.k === 'apt') {
    const k = u.q.k; p.aptCd = p.aptCd || {}; if ((p.aptCd[k] || 0) > G.t) { say(p, '⏳ รอแป๊บนึงนะ แล้วค่อยทำใหม่', 1.2); return; } p.aptCd[k] = G.t + 3;
    if (k === 'checkin') { reward(p, 10, 15); sfx.buy(); say(p, '🎫 เช็กอินเรียบร้อย! โหลดกระเป๋าแล้ว +15 🪙', 2.2, 'ok'); }
    else if (k === 'uv') { reward(p, 10, 15); sfx.marker(); say(p, '🟣 สแกนกระเป๋า UV ผ่าน! +15 🪙', 2.2, 'ok'); }
    else if (k === 'imm') { reward(p, 15, 20); sfx.marker(); setTimeout(() => sfx.buy(), 180); say(p, '🛂 ตรวจพาสปอร์ต & 📷 สแกนหน้าผ่าน! ประทับตราแล้ว +20 🪙', 2.4, 'ok'); flashGate(p); }
    burst(p.x, p.y + 2, p.z, [0xffd54f, 0x7dffb0, 0xffffff], 14, 8, 0.7); return;
  }
  return _doUse(p);
};
function flashGate(p) { const f = document.createElement('div'); f.style.cssText = 'position:fixed;inset:0;background:#3dff8a;opacity:.45;pointer-events:none;z-index:40;transition:opacity .7s'; document.body.appendChild(f); setTimeout(() => f.style.opacity = 0, 60); setTimeout(() => f.remove(), 900); }
// body scanner arch walk-through
function archCheck(p) {
  if (!p.foot || !W) return; const s = W.siteAt(p.x, p.z); if (!s || !s.mega) return; const q = aptLocal(s, p.x, p.z);
  for (const a of s.arches) { const inz = Math.abs(q[1] - a.z) < 2.2, inx = Math.abs(q[0] - a.lx) < 1.2; if (inz && inx && !(p.archT > G.t)) { p.archT = G.t + 4; sfx.marker(); say(p, '✅ ผ่านเครื่องสแกนตัวแล้ว!', 2, 'ok'); a.lamp.material.color.setHex(0x00e676); } }
}

// ---------- upgrades ----------
const UPG = [['uSpd', '🚀 เครื่องยนต์', 'ความเร็ว / แรงขับ +8%'], ['uArm', '🛡️ เกราะตัวเครื่อง', 'พลังชีวิตสูงสุด +25'], ['uWpn', '🔫 อาวุธ & มิสไซล์', 'พลังโจมตี +12% · กระสุน+30 · มิสไซล์+1'], ['uFuel', '⛽ ถังน้ำมัน & บูสต์', 'น้ำมันหมดช้าลง · บูสต์แรงขึ้น']];
const upgPrice = (lv) => [0, 0, 40, 80, 130, 190][lv + 1] || 0;
let upgSeat = 0;
function upgPanel() {
  let d = document.getElementById('upgOv'); if (d) return d;
  d = document.createElement('div'); d.id = 'upgOv'; d.className = 'ov hidden'; d.innerHTML = '<div class="box" style="max-width:460px"><h2>🔧 อัปเกรดเครื่องบิน</h2><div class="sub" id="upgCo"></div><div id="upgList" style="display:grid;gap:6px"></div><button class="big" id="upgX">✖ ปิด</button></div>';
  document.body.appendChild(d); d.querySelector('#upgX').onclick = () => { d.classList.add('hidden'); sfx.click(); }; return d;
}
function renderUpg() {
  const d = upgPanel(), v = S.sv[upgSeat] || S.sv[0]; d.querySelector('#upgCo').textContent = (S.sv.length > 1 && isSplit() ? 'P' + (upgSeat + 1) + ' · ' : '') + '🪙 ' + v.co + ' เหรียญ · เลเวล 1 → 5';
  const peaceUpg = (G.state === 'play' ? G.gm : S.gm) === 0; d.querySelector('#upgList').innerHTML = UPG.filter(([k]) => !(peaceUpg && k === 'uWpn')).map(([k, n, ds]) => { const lv = v[k] || 1, pr = lv >= 5 ? null : upgPrice(lv); return '<button class="sm upgB" data-k="' + k + '" style="text-align:left;' + (pr == null || pr > v.co ? 'opacity:.6' : '') + '"><b>' + n + '</b> · Lv.' + lv + ' ' + '⭐'.repeat(lv) + '<br><small>' + ds + '</small> — <b>' + (pr == null ? 'MAX' : '🪙 ' + pr) + '</b></button>'; }).join('') + (isSplit() ? '<button class="sm" id="upgSeat">🔁 สลับผู้เล่น P' + (upgSeat + 1) + '</button>' : '');
  d.querySelectorAll('.upgB').forEach((b) => b.onclick = () => buyUpg(upgSeat, b.dataset.k)); const sb = d.querySelector('#upgSeat'); if (sb) sb.onclick = () => { upgSeat = 1 - upgSeat; renderUpg(); };
}
function buyUpg(seat, k) {
  const v = S.sv[seat] || S.sv[0], lv = v[k] || 1; if (lv >= 5) { sfx.nope(); return false; } const pr = upgPrice(lv); if (v.co < pr) { sfx.nope(); const p = locals().find((q) => (q.seat || 0) === seat); if (p) say(p, '🪙 เหรียญไม่พอ', 1.5); return false; }
  v.co -= pr; v[k] = lv + 1; saveS(); sfx.buy(); for (const p of G.P) if (p.local && (p.seat || 0) === seat) { p.sv = v; refit(p, false); if (!p.foot) p.hp = Math.min(mxHp(p), p.hp + 25); }
  renderUpg(); return true;
}
function openUpg(seat) { upgSeat = seat || 0; renderUpg(); upgPanel().classList.remove('hidden'); sfx.click(); }
SHOPS.upg = SHOPS.upg || { n: '🔧 อัปเกรดเครื่องบิน', it: [] };
APT.openUpg = openUpg; APT.buyUpg = buyUpg;
function addUpgButtons() {
  const tabs = document.getElementById('tabs'); if (tabs && !document.getElementById('upgTab')) { const b = document.createElement('button'); b.id = 'upgTab'; b.textContent = '🔧 อัปเกรด'; b.onclick = () => openUpg(0); tabs.appendChild(b); }
  const pb = document.getElementById('pauseOv'); if (pb && !document.getElementById('pUpg')) { const b = document.createElement('button'); b.id = 'pUpg'; b.className = 'sm'; b.textContent = '🔧 อัปเกรดเครื่องบิน'; b.onclick = () => openUpg(0); pb.querySelector('.box').appendChild(b); }
}

// ---------- airlines: always 10 total ----------
const AI_AIRLINES = [['Thai Sky', 0x6a1b9a], ['Nippon Air', 0xe53935], ['EuroJet', 0x1565c0], ['Pacific Star', 0x00897b], ['Dubai Gold', 0xd4a017], ['AeroNova', 0x00acc1], ['Dragon Wing', 0xc62828], ['Polar Express', 0x5c6bc0], ['SunJet', 0xfb8c00]];
try { APT.myAirline = localStorage.getItem('skyexp_airline') || 'FairAir'; } catch (e) { APT.myAirline = 'FairAir'; }
function realPlayers() { if (G.state !== 'play') return 1; if (G.online) return Math.max(1, (NET.ros && NET.ros.length) || G.P.length || 1); return isSplit() ? 2 : 1; }
APT.airlineInfo = () => { const n = Math.min(10, realPlayers()); return { real: n, ai: Math.max(0, 10 - n), total: n + Math.max(0, 10 - n) }; };
function badge(text, col) { const t = signTex(['✈ ' + text], col, '#ffffff', 512, 128); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false, transparent: true })); sp.scale.set(14, 3.5, 1); return sp; }
function buildAirlines() {
  const info = APT.airlineInfo();
  for (const s of APT.sites) {
    if (s.airKey === info.real + '|' + APT.myAirline && s.air) continue; s.airKey = info.real + '|' + APT.myAirline;
    if (s.air) for (const o of s.air) { if (o.grp) W.g.remove(o.grp); if (o.sign) o.sign.parent && o.sign.parent.remove(o.sign); }
    s.air = [];
    // gates owned by real players: gate 1 (and gate 2 if 2 players). AI airlines use the rest, total 10.
    for (let g = 1; g <= info.real; g++) { const gz = s.gateZ[g - 1]; const sg = aptSign(s, ['✈ ' + APT.myAirline, 'GATE ' + g], '#ffd21f', '#102030', s.L, gz); s.air.push({ g, sign: sg }); }
    for (let g = info.real + 1; g <= 10; g++) { const [nm, col] = AI_AIRLINES[(g - info.real - 1) % AI_AIRLINES.length], gz = s.gateZ[g - 1]; const sg = aptSign(s, ['✈ ' + nm, 'GATE ' + g], '#' + col.toString(16).padStart(6, '0'), '#ffffff', s.L, gz); s.air.push({ g, sign: sg }); }
  }
  // ONE global fleet of AI airliners (10 - real players), spread over ALL airports on the map, flying airport-to-airport routes
  const live = APT.sites.filter((s) => W && W.sites.includes(s) && s.gateZ && s.rwy && s.L);
  const key = info.real + '|' + APT.myAirline + '|' + (W ? W.i : -1) + '|' + live.length;
  if (APT.fleet && APT.fleet.key === key) return;
  if (APT.fleet) for (const a of APT.fleet.planes) { if (a.grp.parent) a.grp.parent.remove(a.grp); }
  const planes = [];
  for (let i = 0; i < info.ai; i++) {
    const g = info.real + 1 + i, [nm, col] = AI_AIRLINES[i % AI_AIRLINES.length];
    const grp = new THREE.Group(), ac = [1, 3, 21, 23, 0, 4][i % 6];
    const body = new THREE.Mesh(staticGeo(ac), new THREE.MeshPhongMaterial({ vertexColors: true, color: new THREE.Color(col).lerp(new THREE.Color(0xffffff), 0.45), shininess: 55 })); grp.add(body);
    const b = badge(nm, '#' + col.toString(16).padStart(6, '0')); b.position.y = 11; grp.add(b);
    if (W) W.g.add(grp);
    planes.push({ i, g, nm, col, grp, ph: i / Math.max(1, info.ai) });
  }
  APT.fleet = { key, planes, live };
}
function aptSign(s, lines, bg, fg, L, gz) { return L.sign(s.det, lines, bg, fg, 10, 2.6, MEGA.XF + 0.35, s.h + 11, gz, Math.PI / 2); }
// ---------- AI airline flight cycle: park at gate -> taxi to own runway -> take off -> cruise to ANOTHER airport -> land -> taxi to gate -> next airport ----------
const AIR_LEG = 170; // seconds per airport-to-airport leg
function airLocalYaw(s, dlx, dlz) { return s.rot ? Math.atan2(-dlz, -dlx) : Math.atan2(dlx, -dlz); }
function airGroundPath(s, g, arrive) {
  // returns local waypoints [lx, lz] from gate to runway line-up (departure) — reversed for arrival
  const gz = s.gateZ[g - 1], XA = s.taxiXA || 84, XC = -128, cx = s.rwy[g - 1], e = gz >= 0 ? 1 : -1;
  const dep = [[160, gz], [XA, gz], [XA, e * 545], [cx, e * 545], [cx, e * 440]];
  if (!arrive) return dep;
  // arrival: touchdown & rollout along the runway (same direction as departure), exit at ±300 onto collector, to apron taxiway, to gate
  return [[cx, -e * 120], [cx, -e * 300], [XC, -e * 300], [XA, -e * 300], [XA, gz], [160, gz]];
}
function airPathLen(P) { let L = 0; for (let k = 1; k < P.length; k++) L += Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]); return L; }
function airAlong(P, d) { // point + direction at distance d along polyline
  for (let k = 1; k < P.length; k++) { const dx = P[k][0] - P[k - 1][0], dz = P[k][1] - P[k - 1][1], l = Math.hypot(dx, dz); if (d <= l || k === P.length - 1) { const f = l > 0 ? clamp(d / l, 0, 1) : 0; return [P[k - 1][0] + dx * f, P[k - 1][1] + dz * f, dx, dz]; } d -= l; }
  return [P[0][0], P[0][1], 0, 1];
}
function airPose(a, t, live) {
  const n = live.length, u = t / AIR_LEG + a.ph * 1.0, leg = Math.floor(u), f = u - leg;
  const from = live[((a.i + leg) % n + n) % n]; let to = live[((a.i + leg + 1) % n + n) % n]; if (to === from && n > 1) to = live[(a.i + leg + 1) % n];
  const g = a.g, out = { from, to, x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, phase: '' };
  const setL = (s, lx, lz, dlx, dlz, alt, pitch) => { const w = s.L.p(lx, lz); out.x = w[0]; out.z = w[1]; out.y = s.h + alt; out.yaw = airLocalYaw(s, dlx, dlz); out.pitch = pitch || 0; };
  const D = airGroundPath(from, g, false), LD = airPathLen(D);
  const gzF = from.gateZ[g - 1], eF = gzF >= 0 ? 1 : -1, cxF = from.rwy[g - 1];
  const gzT = to.gateZ[g - 1], eT = gzT >= 0 ? 1 : -1, cxT = to.rwy[g - 1];
  const sm = (x) => x * x * (3 - 2 * x);
  if (f < 0.08) { // 1. parked at gate, nose toward the terminal
    out.phase = 'park'; setL(from, 160, gzF, 1, 0, 0, 0);
  } else if (f < 0.22) { // 2. taxi out to own runway
    out.phase = 'taxi-out'; const q = airAlong(D, sm((f - 0.08) / 0.14) * LD); setL(from, q[0], q[1], q[2], q[3], 0, 0);
  } else if (f < 0.32) { // 3. takeoff roll + rotate + climb out along runway direction
    out.phase = 'takeoff'; const k = (f - 0.22) / 0.10, dd = -eF; // direction along lz
    const roll = Math.min(1, k / 0.45), lz = eF * 440 + dd * (roll * roll * 520 + Math.max(0, k - 0.45) / 0.55 * 900);
    const alt = k < 0.5 ? 0 : Math.pow((k - 0.5) / 0.5, 1.6) * 170;
    setL(from, cxF, lz, 0, dd, alt, k < 0.42 ? 0 : k < 0.6 ? 0.2 : 0.14);
  } else if (f < 0.66) { // 4. cruise across the map to the destination airport
    out.phase = 'cruise'; const k = (f - 0.32) / 0.34;
    const p0 = from.L.p(cxF, -eF * 980), p1 = to.L.p(cxT, eT * 1900);
    const dx = p1[0] - p0[0], dz = p1[1] - p0[1], dist = Math.hypot(dx, dz) || 1, side = (a.i % 2 ? 1 : -1) * Math.min(900, dist * 0.18);
    const bend = Math.sin(k * Math.PI) * side, px = -dz / dist, pz = dx / dist;
    const x = lerp(p0[0], p1[0], sm(k)) + px * bend, z = lerp(p0[1], p1[1], sm(k)) + pz * bend;
    const cruise = 260 + (a.i % 3) * 40, alt0 = from.h + 170, altA = to.h + 150;
    const alt = k < 0.25 ? lerp(alt0, cruise, sm(k / 0.25)) : k > 0.75 ? lerp(cruise, altA, sm((k - 0.75) / 0.25)) : cruise;
    out.x = x; out.z = z; out.y = alt;
    const k2 = Math.min(1, k + 0.01), bend2 = Math.sin(k2 * Math.PI) * side, x2 = lerp(p0[0], p1[0], sm(k2)) + px * bend2, z2 = lerp(p0[1], p1[1], sm(k2)) + pz * bend2;
    out.yaw = Math.hypot(x2 - x, z2 - z) > 0.01 ? Math.atan2(x2 - x, -(z2 - z)) : Math.atan2(dx, -dz);
    out.pitch = k < 0.25 ? 0.08 : k > 0.75 ? -0.05 : 0;
    const turn = Math.cos(k * Math.PI) * side; out.roll = clamp(turn / 2500, -0.35, 0.35) * (k > 0.05 && k < 0.95 ? 1 : 0);
  } else if (f < 0.76) { // 5. approach + land on destination runway
    out.phase = 'land'; const k = (f - 0.66) / 0.10, dd = -eT;
    const start = eT * 1900, touch = eT * 380, end = -eT * 120;
    let lz, alt, pitch;
    if (k < 0.6) { const q = k / 0.6; lz = lerp(start, touch, q); alt = lerp(150, 0, q * q * 0.3 + q * 0.7); pitch = -0.05; }
    else { const q = (k - 0.6) / 0.4; lz = lerp(touch, end, 1 - (1 - q) * (1 - q)); alt = 0; pitch = q < 0.3 ? 0.06 : 0; }
    setL(to, cxT, lz, 0, dd, alt, pitch);
  } else if (f < 0.92) { // 6. taxi in to the gate
    out.phase = 'taxi-in'; const A = airGroundPath(to, g, true), LA = airPathLen(A); const q = airAlong(A, sm((f - 0.76) / 0.16) * LA); setL(to, q[0], q[1], q[2], q[3], 0, 0);
  } else { // 7. parked at destination gate
    out.phase = 'park'; setL(to, 160, gzT, 1, 0, 0, 0);
  }
  return out;
}
function tickAirlines(s, t) {
  const F = APT.fleet; if (!F || !F.planes.length) return;
  const live = W.sites.filter((q) => q.mega && q.gateZ && q.rwy && q.L); if (!live.length) return;
  for (const a of F.planes) {
    const o = airPose(a, t, live);
    a.grp.position.set(o.x, o.y, o.z); a.grp.rotation.set(o.pitch, -o.yaw, o.roll, 'YXZ');
    a.phase = o.phase; a.from = o.from.code; a.to = o.to.code; a.alt = o.y - Math.min(o.from.h, o.to.h);
  }
}
function addAirlineInput() {
  const panel = document.getElementById('panel'); if (!panel || document.getElementById('airName')) return;
  const d = document.createElement('div'); d.id = 'airName'; d.style.cssText = 'display:flex;gap:6px;align-items:center;margin:4px 2px;font-weight:800;font-size:13px;color:#ffd35c';
  d.innerHTML = '<label for="airInp">✈️ ชื่อสายการบินของฉัน</label><input id="airInp" maxlength="16" style="flex:1;min-width:60px;border-radius:8px;border:2px solid #2476d8;padding:5px 8px;font-weight:800;background:#0e2136;color:#fff">';
  panel.insertBefore(d, document.getElementById('mScroll') || document.getElementById('grid'));
  const inp = d.querySelector('input'); inp.value = APT.myAirline;
  inp.oninput = () => { APT.myAirline = (inp.value.trim() || 'FairAir').slice(0, 16); try { localStorage.setItem('skyexp_airline', APT.myAirline); } catch (e) {} for (const s of APT.sites) s.airKey = null; };
}

// ---------- day / night ----------
const DN = { stars: null, moon: null, base: null };
function dnPhase() { // returns daylight 0..1 and sunset amount
  let t = APT.t;
  if (APT.mode === 'day') t = 0.2; else if (APT.mode === 'sunset') t = 0.52; else if (APT.mode === 'night') t = 0.74;
  const sun = Math.sin((t - 0.0) * TAU * 0.5 + 0.0); // unused
  // custom curve: day 0-.42, sunset .42-.60, night .60-.88, sunrise .88-1
  let day, dusk = 0;
  if (t < 0.42) day = 1; else if (t < 0.60) { const f = (t - 0.42) / 0.18; day = 1 - f; dusk = Math.sin(f * Math.PI); }
  else if (t < 0.88) day = 0; else { const f = (t - 0.88) / 0.12; day = f; dusk = Math.sin(f * Math.PI); }
  return { t, day, dusk, night: 1 - day };
}
APT.dnPhase = dnPhase;
APT.setMode = (m) => { APT.mode = m; try { localStorage.setItem('skyexp_dn', m); } catch (e) {} dnUI(); };
try { const m = localStorage.getItem('skyexp_dn'); if (m) APT.mode = m; } catch (e) {}
function ensureSky() {
  if (DN.stars || !W || !W.skyM) return;
  const n = 700, p = new Float32Array(n * 3), r = rng(5); for (let i = 0; i < n; i++) { const a = r() * TAU, y = 0.08 + r() * 0.9, rr = Math.sqrt(1 - y * y) * 15000; p.set([Math.cos(a) * rr, y * 15000, Math.sin(a) * rr], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  DN.stars = new THREE.Points(g, new THREE.PointsMaterial({ size: 90, map: glowTex, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); DN.stars.frustumCulled = false; W.skyM.add(DN.stars);
  DN.moon = new THREE.Mesh(new THREE.CircleGeometry(420, 28), new THREE.MeshBasicMaterial({ color: 0xf4f1d0, fog: false, transparent: true, opacity: 0 })); DN.moon.position.set(-6000, 9000, 7000); DN.moon.lookAt(0, 0, 0); W.skyM.add(DN.moon);
}
const _loadMap = loadMap;
loadMap = function (i) { const prev = W; _loadMap(i); if (W !== prev) { DN.stars = null; DN.moon = null; DN.base = null; } };
function applyDN(dt, run) {
  if (!W || !W.skyM) return; ensureSky();
  if (APT.mode === 'auto' && run) APT.t = (APT.t + dt / APT.DAY) % 1;
  const P = dnPhase(), D = W.def;
  if (!DN.base || DN.base.W !== W) DN.base = { W, sky: W.skyM.material.color.clone(), fog: scene.fog ? scene.fog.color.clone() : null, hemi: hemi.intensity, sun: sun.intensity, sunC: sun.color.clone() };
  const B = DN.base, nightSky = new THREE.Color(0x050a1e), duskSky = new THREE.Color(0xff8a50), duskSky2 = new THREE.Color(0xd6567f);
  const col = B.sky.clone().multiplyScalar(0.25 + 0.75 * P.day).lerp(nightSky, (1 - P.day) * 0.85);
  if (P.dusk > 0) col.lerp(duskSky, P.dusk * 0.55);
  W.skyM.material.color.copy(col);
  if (scene.fog) { scene.fog.color.copy(col); }
  renderer.setClearColor(col);
  hemi.intensity = B.hemi * (0.28 + 0.72 * P.day);
  sun.intensity = B.sun * (0.12 + 0.88 * P.day);
  sun.color.copy(B.sunC).lerp(new THREE.Color(0xff9a55), P.dusk * 0.8);
  const nl = P.night;
  if (DN.stars) DN.stars.material.opacity = clamp((nl - 0.45) / 0.5, 0, 1);
  if (DN.moon) DN.moon.material.opacity = clamp((nl - 0.4) / 0.5, 0, 1);
  for (const q of APT.nightMats) q.m.color.copy(q.day).lerp(q.night, clamp((nl - 0.2) / 0.6, 0, 1));
  for (const s of APT.sites) { for (const w of s.nightWin || []) w.visible = nl > 0.35; }
  // runway lights
  const bright = 0.55 + 0.45 * nl;
  for (const s of W.sites) { if (!s.mega) continue; ensureLights(s); if (!s.lp) continue;
    s.lp.edge.material.size = 4 + 5 * nl; s.lp.edge.material.opacity = bright; s.lp.taxi.material.size = 3.5 + 4.5 * nl; s.lp.taxi.material.opacity = bright;
    s.lp.thr.material.size = 6 + 6 * nl;
    const c = s.lp.thr.geometry.attributes.color, tt = G.t * 6; for (let i = 0; i < c.count; i++) { const th = s.thr[i], on = ((Math.floor(tt) + th.i) % 7) < 3 ? 1 : 0.25; _c.setHex(th.c).multiplyScalar(on * (0.7 + 0.3 * nl)); c.setXYZ(i, _c.r, _c.g, _c.b); } c.needsUpdate = true;
    for (const gp of s.gatePlanes || []) for (const l of gp.lights) l.visible = nl > 0.3;
  }
  for (const p of G.P) if (p.M && p.M.root) { if (!p.navL) { p.navL = []; for (const e of [-1, 1]) { const l = new THREE.Mesh(gget('aptnav', () => new THREE.SphereGeometry(0.45, 8, 6)), new THREE.MeshBasicMaterial({ color: e > 0 ? 0x00ff66 : 0xff2020 })); l.position.set(e * (p.M.D.nav ? p.M.D.nav[0] : 6), 1.5, 0); p.M.root.add(l); p.navL.push(l); } } for (const l of p.navL) l.visible = nl > 0.3; }
  W.g.traverse; 
}
function dnUI() { document.querySelectorAll('#dnRow button').forEach((b) => b.classList.toggle('on', b.dataset.m === APT.mode)); }
function addDNButtons() {
  const pb = document.getElementById('pauseOv'); if (!pb || document.getElementById('dnRow')) return;
  const r = document.createElement('div'); r.id = 'dnRow'; r.className = 'seg'; r.style.margin = '6px 0';
  r.innerHTML = [['day', '☀️ กลางวัน'], ['sunset', '🌅 เย็น'], ['night', '🌙 กลางคืน'], ['auto', '🔄 อัตโนมัติ']].map(([m, t]) => '<button data-m="' + m + '">' + t + '</button>').join('');
  pb.querySelector('.box').appendChild(r); r.querySelectorAll('button').forEach((b) => b.onclick = () => { APT.setMode(b.dataset.m); sfx.click(); }); dnUI();
}

// ---------- master tick ----------
const _wtick = World.prototype.tick;
let lastTick = performance.now();
World.prototype.tick = function (t) {
  _wtick.call(this, t);
  const now = performance.now(), dt = clamp((now - lastTick) / 1000, 0, 0.1); lastTick = now;
  const run = G.state === 'play' && (G.online || !G.paused);
  try {
    applyDN(dt, G.state === 'play' ? run : APT.mode === 'auto' ? false : false);
    updateBelts(t);
    for (const s of APT.sites) { if (s.aptG && s.aptG.parent) { updatePax(s, t, run || G.state !== 'play' ? dt : 0); buildAirlines(); tickAirlines(s, t); } }
    if (G.state === 'play') for (const p of locals()) archCheck(p);
  } catch (e) { if (!APT.err) { APT.err = String(e && e.stack || e); console.error(e); } }
};
// crowd hook not needed (separate meshes)
function aptInit() { addUpgButtons(); addDNButtons(); addAirlineInput(); const ms = document.getElementById('mScroll'), pv = document.getElementById('pvpMenu'); if (ms && pv && pv.parentElement !== ms) ms.appendChild(pv); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', aptInit); else setTimeout(aptInit, 0);
