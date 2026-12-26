
// ======================= STATE =======================
// gm: 0 passenger (peaceful) 1 combat 2 everything
const G = { state: 'menu', mode: '1p', online: false, paused: false, flipP2: false, map: 0, gm: 2, real: false, P: [], ai: null, t: 0, grp: [], hold: {}, flash: 0 };
const SV0 = () => ({ uSpd: 1, uArm: 1, uWpn: 1, uFuel: 1, co: 60, eng: 0, arm: 0, mis: 0, ammo: 0, rapid: 0, heavy: 0, paint: 0, trail: 0, crown: 0, jet: 0 });
const S = { ac: [5, 0], pl: [0, 2], map: 0, gm: 2, real: false, foot: false, sv: [SV0(), SV0()] };
try { const q = JSON.parse(localStorage.getItem('skyexp') || '{}'); for (const k of ['ac', 'pl']) if (Array.isArray(q[k])) S[k] = q[k].slice(0, 2).map((v) => clamp(v | 0, 0, 17)); S.map = clamp(q.map | 0, 0, MAPS.length - 1); if (q.gm != null) S.gm = clamp(q.gm | 0, 0, 2); S.real = !!q.real; S.foot = !!q.foot; if (Array.isArray(q.sv)) S.sv = [0, 1].map((i) => { const o = SV0(); for (const k in o) if (q.sv[i] && Number.isFinite(q.sv[i][k])) o[k] = q.sv[i][k]; return o; }); } catch (e) {}
function saveS() { try { localStorage.setItem('skyexp', JSON.stringify(S)); } catch (e) {} }
const isSplit = () => G.mode === '2p', locals = () => G.P.filter((p) => p.local), isHost = () => !G.online || NET.isHost, armed = () => G.gm > 0;

// ======================= PARTICLES =======================
const NP = 700, pp = { p: new Float32Array(NP * 3), c: new Float32Array(NP * 3), v: new Float32Array(NP * 3), l: new Float32Array(NP), g: new Float32Array(NP), i: 0 };
const pGeo = new THREE.BufferGeometry(); pp.p.fill(-9999); pGeo.setAttribute('position', new THREE.BufferAttribute(pp.p, 3)); pGeo.setAttribute('color', new THREE.BufferAttribute(pp.c, 3));
const pMesh = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 3.4, map: glowTex, vertexColors: true, transparent: true, depthWrite: false })); pMesh.frustumCulled = false; scene.add(pMesh);
function part(x, y, z, vx, vy, vz, col, life, grav) { const i = pp.i = (pp.i + 1) % NP, k = i * 3; pp.p[k] = x; pp.p[k + 1] = y; pp.p[k + 2] = z; pp.v[k] = vx; pp.v[k + 1] = vy; pp.v[k + 2] = vz; _c.setHex(col); pp.c[k] = _c.r; pp.c[k + 1] = _c.g; pp.c[k + 2] = _c.b; pp.l[i] = life; pp.g[i] = grav; }
function burst(x, y, z, cols, n, sp, life) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, e = Math.random() * 1.6 - 0.3, s = sp * (0.4 + Math.random() * 0.7); part(x, y, z, Math.cos(a) * Math.cos(e) * s, Math.sin(e) * s + sp * 0.3, Math.sin(a) * Math.cos(e) * s, cols[i % cols.length], life * (0.6 + Math.random() * 0.6), 9); } }
function tickParts(dt) { let any = false; for (let i = 0; i < NP; i++) if (pp.l[i] > 0) { any = true; const k = i * 3; pp.l[i] -= dt; if (pp.l[i] <= 0) { pp.p[k + 1] = -9999; continue; } pp.v[k + 1] -= pp.g[i] * dt; const d = Math.exp(-dt * 1.2); pp.v[k] *= d; pp.v[k + 2] *= d; pp.p[k] += pp.v[k] * dt; pp.p[k + 1] += pp.v[k + 1] * dt; pp.p[k + 2] += pp.v[k + 2] * dt; } if (any || pp.any) { pGeo.attributes.position.needsUpdate = true; pGeo.attributes.color.needsUpdate = true; } pp.any = any; }
// solid glowing puffs for explosions
const PUFF = []; for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(gget('s0', () => new THREE.IcosahedronGeometry(1, 1)), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); m.visible = false; scene.add(m); PUFF.push({ m, l: 0 }); } let pfI = 0;
function puff(x, y, z, r0, r1, life, col, vy) { const o = PUFF[pfI = (pfI + 1) % PUFF.length]; o.m.position.set(x, y, z); o.m.material.color.setHex(col); o.r0 = r0; o.r1 = r1; o.l = o.L = life; o.vy = vy || 0; o.m.visible = true; }
function tickPuffs(dt) { for (const o of PUFF) if (o.l > 0) { o.l -= dt; const k = 1 - o.l / o.L; if (o.l <= 0) { o.m.visible = false; continue; } o.m.scale.setScalar(lerp(o.r0, o.r1, Math.sqrt(k))); o.m.material.opacity = 0.9 * (1 - k * k); o.m.position.y += o.vy * dt; } }
const nearCam = (x, z) => Math.min(...cams.map((c) => Math.hypot(c.position.x - x, c.position.z - z)));
function explode(x, y, z, k) { burst(x, y, z, [0xffee88, 0xff9a2a, 0xff5a1a, 0x555555], Math.min(46, 16 + k * 8), 16 + k * 9, 1.1); puff(x, y, z, 1.5 * k, 7 * k, 0.5, 0xfff2a8); puff(x, y + k, z, k, 9 * k, 0.8, 0xff8a2a, 4); puff(x, y + 2 * k, z, k, 10 * k, 1.4, 0x5b5552, 9); if (nearCam(x, z) < 900) sfx.boom(); }
const shTex = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(0,0,0,.6)'); r.addColorStop(0.6, 'rgba(0,0,0,.35)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
const SHM = new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -40 });
const mkShadow = () => { const m = new THREE.Mesh(gget('flat1', () => new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2)), SHM); scene.add(m); return m; };
function tagSprite(slot) { const t = canvasTex(128, 64, (g) => { g.fillStyle = SLOTCSS[slot]; g.beginPath(); g.roundRect(8, 6, 112, 40, 14); g.fill(); g.fillStyle = '#fff'; g.font = '900 32px Tahoma,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('P' + (slot + 1), 64, 27); }); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, sizeAttenuation: false, depthTest: false, fog: false, transparent: true })); s.scale.set(0.1, 0.05, 1); s.renderOrder = 20; scene.add(s); return s; }

// ======================= PLAYERS =======================
function newP(slot, ac, pl, local, seat) {
  const p = { slot, ac, pl, local, seat: seat || 0, sv: local ? S.sv[seat || 0] : SV0(), A: AIR[ac], foot: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, pitch: 0, roll: 0, spd: 0, thr: 0, rpm: 0, col: 0.4, fuel: 100, hp: 100, chp: 100, gnd: true, agl: 0, vsi: 0, cr: null, cock: false, camYaw: 0, camP: 0, camOk: false,
    pax: [], fol: [], tr: [], score: 0, kills: 0, deliv: 0, caps: 0, am: 120, amF: 40, mi: 4, nk: 1, rl: 0, rlF: 0, miT: 0, nkT: 0, gunT: 0, hurtT: 0, dead: 0, grace: 0, msg: '', msgT: 0, pops: [], lock: null, nav: 0, buff: {}, in: noIn(), shop: null, snaps: [], stT: 0, bump: 0 };
  p.W = makeWalker(pl); scene.add(p.W.root); p.sh = mkShadow(); p.sh2 = mkShadow(); p.tag = tagSprite(slot); setCraft(p, ac); refit(p, true); return p;
}
const noIn = () => ({ x: 0, y: 0, up: 0, dn: 0, fire: 0, boost: 0, jump: 0 });
function freeM(M) { if (!M) return; scene.remove(M.root); for (const r of M.rotors) { r.blades.geometry.dispose(); r.blades.material.dispose(); r.disc.material.dispose(); } }
function setCraft(p, ac) { freeM(p.M); p.ac = ac; p.A = AIR[ac]; p.M = makeAircraft(ac, p.pl); scene.add(p.M.root); paintP(p); }
function paintP(p) { p.M.ext.children[0].material = PAINT[p.sv.paint] || AMAT; p.W.crown.visible = !!p.sv.crown; p.W.jet.visible = !!p.sv.jet; }
function freeP(p) { freeM(p.M); scene.remove(p.W.root, p.sh, p.sh2, p.tag); p.tag.material.map.dispose(); p.tag.material.dispose(); }
const mxAm = (p) => 120 + p.sv.ammo * 40 + ((p.sv.uWpn || 1) - 1) * 30, mxAmF = (p) => 40 + p.sv.ammo * 15 + ((p.sv.uWpn || 1) - 1) * 10, mxMi = (p) => p.A.mi + p.sv.mis * 2 + ((p.sv.uWpn || 1) - 1), mxHp = (p) => (p.foot ? 100 + p.sv.arm * 15 : p.A.hp + p.sv.arm * 30) + ((p.sv.uArm || 1) - 1) * 25, mxNk = (p) => p.A.c === 1 ? 2 : 1;
function refit(p, hp) { p.am = mxAm(p); p.amF = mxAmF(p); p.mi = mxMi(p); p.nk = mxNk(p); p.rl = p.rlF = 0; if (hp) { p.hp = mxHp(p); p.chp = p.A.hp + p.sv.arm * 30; p.fuel = 100; } }
function say(p, m, t, c) { p.msg = m; p.msgT = t || 2; p.msgC = c || ''; }
function pop(p, t, c) { if (!p.local) return; p.pops.push([t, c || '']); if (p.pops.length > 6) p.pops.shift(); }
function reward(p, sc, co) { p.score += sc; if (co) { p.sv.co += co; if (p.local) saveS(); } }
function spawnAt(p, s, k, foot) { p.inCabin = false; p.ap = false; p.sit = -1; p.chute = false; const q = s.park[k % s.park.length]; p.vx = p.vy = p.vz = p.spd = p.thr = p.pitch = p.roll = 0; p.gnd = true; p.dead = 0; p.camOk = false; p.grace = 14; p.tr = []; p.foot = false; p.x = q.x; p.y = s.h; p.z = q.z; p.yaw = q.yaw; refit(p, true); if (foot) { p.cr = { x: q.x, y: s.h, z: q.z, yaw: q.yaw }; p.foot = true; p.x = s.enter.x + (k - 0.5) * 2; p.z = s.enter.z + k * 1.5; p.yaw = s.L.yaw + Math.PI / 2; p.hp = mxHp(p); } }
function hurt(p, d, by) { if (!p.local || p.dead > 0 || (p.grace > 6 && by !== 'pvp') || (!armed() && by !== 'fall')) return; p.hp -= d; p.hurtT = 6; p.fl = 0.25; sfx.hit(); if (p.hp <= 0) die(p); }
function die(p) { p.inCabin = false; p.ap = false; p.chute = false; p.hp = 0; p.dead = 3; p.shop = null; explode(p.x, p.y + 1, p.z, p.foot ? 0.6 : 1.6); say(p, '💫 ไม่เป็นไรนะ! กลับมาใหม่ใน 3 วิ', 3, 'bad'); p.vx = p.vy = p.vz = p.spd = 0; if (G.online) netSend({ t: 'boom', x: r2(p.x), y: r2(p.y), z: r2(p.z), k: p.foot ? 0.6 : 1.6 }); }

// ---- parked spare aircraft (shared by everybody) ----
let SPARE = [];
function mkSpare(q) { const g = new THREE.Group(); g.add(new THREE.Mesh(staticGeo(q.ac), AMAT)); const gl = new THREE.Mesh(acDef(q.ac).gg, GLASS); gl.renderOrder = 3; g.add(gl); g.position.set(q.x, q.y, q.z); g.rotation.y = -q.yaw; scene.add(g); q.g = g; return q; }
function buildSpares() { clearSpares(); for (const s of W.sites) for (const q of s.spare) SPARE.push(mkSpare({ ac: q.ac, x: q.x, y: s.h, z: q.z, yaw: q.yaw, ch: 0 })); for (const s of W.forts) for (const q of s.spare) SPARE.push(mkSpare({ ac: q.ac, x: q.x, y: s.h, z: q.z, yaw: q.yaw, ch: 0, f: s })); }
function clearSpares() { for (const q of SPARE) scene.remove(q.g); SPARE = []; }
function setSpare(i, v, tell) { const q = SPARE[i]; if (!q) return; scene.remove(q.g); Object.assign(q, { ac: ci(v[0], AIR.length), x: +v[1], y: +v[2], z: +v[3], yaw: +v[4], ch: 1 }); mkSpare(q); if (tell && G.online) netSend({ t: 'pk', i, v }); }

// ---- step out / board ----
function canExit(p) { return !p.foot && p.gnd && p.spd < 9 && p.dead <= 0; }
function exitCraft(p) {
  if (!canExit(p)) { say(p, p.gnd ? 'เบรกให้หยุดก่อนนะ ⬇️' : 'ลงจอดก่อนนะ แล้วค่อยลงเครื่อง', 1.8); sfx.nope(); return; }
  const wd = Math.min(7, p.M.D.nav[0] * 0.6 + 1.6); let best = null; for (const [a, b] of [[-wd, 0], [wd, 0], [0, -13], [0, 13], [-wd - 4, -4], [wd + 4, -4]]) { const x = p.x + Math.cos(p.yaw) * a - Math.sin(p.yaw) * b, z = p.z + Math.sin(p.yaw) * a + Math.cos(p.yaw) * b, g = W.ground(x, z, p.y + 1, 1.5); if (!blocked(x, g, z) && Math.abs(g - p.y) < 3) { best = [x, g, z]; break; } } if (!best) best = [p.x, p.y + 0.1, p.z];
  p.cr = { x: p.x, y: p.y, z: p.z, yaw: p.yaw }; p.chp = p.hp; p.foot = true; p.hp = mxHp(p); p.x = best[0]; p.y = best[1]; p.z = best[2]; p.vx = p.vy = p.vz = p.spd = p.pitch = p.roll = p.thr = 0; p.camOk = false; p.camP = 0; p.tr = []; sfx.board(); say(p, '🔑 ลงเครื่องแล้ว! เดินสำรวจได้เลย', 2.2, 'ok');
}
function boardable(p) { if (!p.foot) return null; const c = p.cr; if (c && Math.hypot(c.x - p.x, c.z - p.z) < 15 && Math.abs(c.y - p.y) < 6) return { own: 1, ac: p.ac }; let b = null, d = 13; SPARE.forEach((q, i) => { if (q.f && armed() && !fortMine(q.f, p)) return; const e = Math.hypot(q.x - p.x, q.z - p.z); if (e < d && Math.abs(q.y - p.y) < 6) { d = e; b = { i, ac: q.ac }; } }); return b; }
function board(p) {
  const b = boardable(p); if (!b) { say(p, '🔑 เดินไปใกล้เครื่องบินก่อนนะ', 1.8); sfx.nope(); return; }
  if (!b.own) { const q = SPARE[b.i], c = p.cr, old = p.ac, v = [q.x, q.y, q.z, q.yaw]; setSpare(b.i, [old, c.x, c.y, c.z, c.yaw].map((k, i) => i ? r2(k) : k), true); setCraft(p, q === SPARE[b.i] ? b.ac : b.ac); p.cr = { x: v[0], y: v[1], z: v[2], yaw: v[3] }; p.chp = p.A.hp + p.sv.arm * 30; p.fuel = 100; refit(p, false); while (p.pax.length > p.A.cap) { p.fol.push(p.pax.pop()); } }
  const c = p.cr; loadFol(p); p.foot = false; Object.assign(p, { x: c.x, y: c.y, z: c.z, yaw: c.yaw, vx: 0, vy: 0, vz: 0, spd: 0, thr: 0, pitch: 0, roll: 0, gnd: true, camOk: false, hp: p.chp, cr: null, shop: null }); sfx.board(); say(p, '🔑 ' + p.A.n + ' พร้อมบิน!', 1.8, 'ok');
}
const freeSeats = (p) => p.A.cap - p.pax.length - p.fol.length;
function loadFol(p) { let n = 0; while (p.fol.length && p.pax.length < p.A.cap) { p.pax.push(p.fol.pop()); n++; } if (n) { sfx.board(); say(p, '👥 ผู้โดยสารขึ้นเครื่อง +' + n, 2, 'ok'); } }

// ---- collisions ----
function blocked(x, y, z) { for (const s of W.near(x, z)) if (x > s.x0 - 0.5 && x < s.x1 + 0.5 && z > s.z0 - 0.5 && z < s.z1 + 0.5 && y + 0.7 < s.y1 && y + 1.9 > s.y0) return true; return false; }
function pushOut(p, r, lo, hi) { let hit = false; for (const s of W.near(p.x, p.z)) { if (p.x < s.x0 - r || p.x > s.x1 + r || p.z < s.z0 - r || p.z > s.z1 + r || p.y + lo > s.y1 || p.y + hi < s.y0) continue; const a = p.x - (s.x0 - r), b = s.x1 + r - p.x, c = p.z - (s.z0 - r), d = s.z1 + r - p.z, m = Math.min(a, b, c, d); if (m === a) p.x = s.x0 - r; else if (m === b) p.x = s.x1 + r; else if (m === c) p.z = s.z0 - r; else p.z = s.z1 + r; hit = true; } return hit; }

// ---- flying ----
const turnK = (v) => v;
function stepFly(p, h) {
  const A = p.A, I = p.in, pl = A.k === 'p', ez = !G.real, eng = (1 + p.sv.eng * 0.12) * (1 + ((p.sv.uSpd || 1) - 1) * 0.08), low = p.fuel <= 0 ? 0.55 : 1, V = A.v * eng * low, bst = I.boost && p.fuel > 0 ? 1.45 + ((p.sv.uFuel || 1) - 1) * 0.07 : 1; p.rpm = Math.min(1, p.rpm + h * 0.9); p.fuel = Math.max(0, p.fuel - h * (0.1 + (I.boost ? 0.35 : 0)) / (1 + ((p.sv.uFuel || 1) - 1) * 0.18) * (p.gnd ? 0.2 : 1));
  const G0 = W.ground(p.x, p.z, p.y, 3), sea = G0 < 0.2, gl = Math.max(G0, sea ? 0 : -99); let floor = gl; if (sea && !A.sea && ez) floor = 3.5;
  if (pl) {
    p.thr = clamp(p.thr + (I.up ? 0.75 : 0) * h - (I.dn ? 1.1 : 0) * h, 0, 1); p.col = p.thr; const tgt = Math.max(p.thr, I.boost ? 1 : 0) * V * bst;
    if (p.gnd) {
      if (tgt > p.spd) p.spd += Math.min(tgt - p.spd, A.acc * 1.5 * (0.62 + 0.38 * clamp(p.spd / Math.max(1, Math.max(42, A.v * 0.45)), 0, 1)) * h * (I.boost ? 1.5 : 1)); else p.spd -= Math.min(p.spd - tgt, (p.thr < 0.05 ? (W.siteAt(p.x, p.z) || {}).cv ? 60 : 24 : 9) * h); let rev = 0; if (p.thr < 0.02 && I.dn && p.spd < 1) rev = -5;
      p.yaw += I.x * h * (1.25 - clamp(p.spd / V, 0, 0.75)); const k = p.spd + rev, f = pl ? 1 : 1; p.vx = Math.sin(p.yaw) * k; p.vz = -Math.cos(p.yaw) * k; p.vy = 0; p.roll = lerp(p.roll, 0, h * 6);
      const vr = Math.max(42, A.v * 0.45), agile = A.c === 1 || A.a >= 1.2, rotP = agile ? 0.18 : 0.15;
      const pull = I.y > 0.12, autoR = (I.up || I.boost) && p.spd > vr * 1.15, rotating = p.spd >= vr && (pull || autoR);
      p.pitch = lerp(p.pitch, rotating ? rotP * clamp((p.spd - vr * 0.92) / (vr * 0.2), 0.35, 1) : 0, Math.min(1, h * (rotating ? 1.5 : 5))); // smooth nose-up rotation on the wheels
      if (p.spd > V * 0.35 && p.thr > 0.3 && !p.toRoll) { p.toRoll = 1; say(p, '🛫 เร่งเครื่องบนรันเวย์...', 1.6); }
      if (p.spd >= vr && !p.toVR) { p.toVR = 1; say(p, '✈️ V1! ค่อย ๆ ดึงหัวขึ้น!', 1.8, 'ok'); }
      if (p.spd >= vr && p.pitch > 0.07 && (pull || autoR)) { p.gnd = false; p.y += 0.12; p.vy = Math.max(0.8, Math.sin(p.pitch) * p.spd * 0.25); p.air = 0; p.toCl = 1; p.toUp = 0; if (!p.took) { p.took = 1; } }
    } else {
      p.air = (p.air || 0) + h; const vmin = ez ? A.v * 0.3 : 0, tv = Math.max(tgt, vmin); p.spd += clamp(tv - p.spd, -A.acc * 0.9 * h, A.acc * 1.4 * h * (I.boost ? 1.5 : 1)); if (!ez) p.spd -= Math.sin(p.pitch) * 8 * h; const low2 = p.y - gl;
      if (p.toCl) { p.roll += clamp(I.x * 1.0 - p.roll, -2.6 * h * A.a, 2.6 * h * A.a); p.yaw += Math.sin(p.roll) * 0.95 * A.a * h; } // VG-27: climb block below owns pitch
      else if (ez) { p.pitch += clamp(I.y * 0.72 - p.pitch, -1.6 * h * A.a, 1.6 * h * A.a); p.roll += clamp(I.x * 1.0 - p.roll, -2.6 * h * A.a, 2.6 * h * A.a); p.yaw += Math.sin(p.roll) * 0.95 * A.a * h; }
      else { p.pitch = clamp(p.pitch + I.y * 1.1 * A.a * h - (Math.abs(p.roll) > 1.2 ? 0.2 * h : 0), -1.25, 1.25); p.roll = wrapA(p.roll + I.x * 2.0 * A.a * h); p.yaw += Math.sin(p.roll) * 0.9 * A.a * h; }
      const st = clamp((p.spd - A.v * 0.2) / (A.v * 0.09), 0, 1); let vy = lerp(-13, p.spd * Math.sin(p.pitch), st) - (p.thr < 0.12 && !I.boost ? 4 : 0); if (ez) { if (low2 < 26 && p.air > 1.5) vy = Math.max(vy, -1.6 - low2 * 0.32); if (p.y > CEIL - 120 && vy > 0) vy *= clamp((CEIL - p.y) / 120, 0, 1); } p.stall = !ez && st < 0.6;
      if (p.toCl) { // VG-27: silky initial climb, gentle diagonal like the AI airliners
        const agile2 = A.c === 1 || A.a >= 1.2, maxP = agile2 ? 0.24 : 0.2, base = agile2 ? 0.2 : 0.16;
        let want;
        if (I.y > 0.12) want = Math.min(maxP, Math.max(base, base + (I.y - 0.12) * 0.08)); else if (I.y < -0.12) want = Math.max(-0.2, I.y * 0.5); else if (low2 > 45 && !(I.up || I.boost)) want = 0.04; else want = base;
        const kE = 1 - Math.exp(-h * 1.4); p.pitch += (want - p.pitch) * kE; // gentle exponential ease, no snap
        if (p.pitch > maxP) p.pitch = lerp(p.pitch, maxP, Math.min(1, h * 3));
        vy = p.spd * Math.sin(Math.max(p.pitch, -0.2));
        const vyCap = (agile2 ? 16 : 13) + clamp(low2 / 40, 0, 1) * (agile2 ? 6 : 5); // initial climb stays gentle (airliner ~10-15 m/s, fighter ~14-18)
        if (vy > vyCap) vy = vyCap; if (low2 < 3 && vy < 0.5) vy = 0.5;
        if (!p.toUp && low2 > 8) { p.toUp = 1; say(p, '☁️ กำลังไต่ระดับความสูง!', 1.8, 'ok'); }
        if (low2 > 150 || p.air > 16 || (I.y < -0.12 && low2 > 20)) { p.toCl = 0; }
      }
      p.vy = lerp(p.vy, vy, Math.min(1, h * (p.toCl ? 2.2 : 5))); const ch = p.spd * Math.cos(p.pitch); p.vx = Math.sin(p.yaw) * ch; p.vz = -Math.cos(p.yaw) * ch;
    }
  } else {
    const ac = ez ? 2.2 : 0.9, f = I.y * V * bst * (I.y < 0 ? 0.5 : 1), tx = Math.sin(p.yaw), tz = -Math.cos(p.yaw); p.thr = 0.5 + 0.5 * Math.abs(I.y); p.col = 0.45 + (I.up ? 0.4 : 0) - (I.dn ? 0.2 : 0);
    p.yaw += I.x * 1.45 * h * (0.7 + A.a * 0.3); if (p.gnd) { p.vx = p.vz = p.vy = 0; p.spd = 0; p.pitch = lerp(p.pitch, 0, h * 5); p.roll = lerp(p.roll, 0, h * 5); if (I.up && p.rpm > 0.25) { p.gnd = false; p.vy = 3; p.y += 0.25; } }
    else { const k = Math.min(1, h * ac * 0.75); p.vx = lerp(p.vx, tx * f, k); p.vz = lerp(p.vz, tz * f, k); let vy = (I.up ? 17 : 0) - (I.dn ? 15 : 0); if (!ez && !I.up && !I.dn) vy = -0.8; const low2 = p.y - gl; if (low2 < 12) vy = Math.max(vy, -1.8 - low2 * 0.7); if (p.y > CEIL - 60 && vy > 0) vy = 0; p.vy = lerp(p.vy, vy, Math.min(1, h * 3)); const fw = (p.vx * tx + p.vz * tz) / V; p.pitch = lerp(p.pitch, -clamp(fw * 0.32 + (I.y - fw) * 0.14, -0.45, 0.45), Math.min(1, h * 4)); p.roll = lerp(p.roll, I.x * 0.34, Math.min(1, h * 4)); p.spd = Math.hypot(p.vx, p.vz); }
  }
  p.x += p.vx * h; p.y += p.vy * h; p.z += p.vz * h; p.vsi = p.vy; if (p.bump > 0) p.bump -= h;
  // walls and buildings
  if (pushOut(p, pl ? 3.2 : 2.8, 1.2, 3.4)) { const v = Math.hypot(p.vx, p.vy, p.vz); if (v > 14 && p.bump <= 0) { p.bump = 0.8; hitWall(p, v); } if (pl) { p.spd *= 0.3; if (!p.gnd) p.yaw += 0.5; } else { p.vx *= -0.4; p.vz *= -0.4; } }
  // ground
  const g = W.ground(p.x, p.z, p.y, 3), wt = g < 0.2, fl = wt ? (A.sea ? 0 : ez ? 3.5 : 0) : g; p.agl = p.y - (wt ? 0 : g);
  if (p.gnd) { if (wt && !A.sea) { if (g < -0.5) { p.x -= p.vx * h * 2; p.z -= p.vz * h * 2; p.spd = 0; p.thr = 0; if (p.bump <= 0) { p.bump = 1.5; say(p, '🌊 ข้างหน้าเป็นน้ำ เลี้ยวกลับนะ', 1.6); } } else p.y = Math.max(g, 0); } else if (p.y - fl > 2.2) { p.gnd = false; p.vy = 0; } else if (fl - p.y > 2.4) { p.x -= p.vx * h * 2; p.z -= p.vz * h * 2; p.spd *= 0.5; } else p.y = fl; }
  else if (p.y <= fl) {
    if (wt && !A.sea) { if (ez) { p.y = fl; p.vy = Math.max(0, p.vy); if (p.pitch < 0) p.pitch *= 0.9; } else { hurt(p, 999, 'fall'); if (!p.dead) die(p); } }
    else { const rise = fl - (p.y - p.vy * h), v = p.vy; if (pl && rise > 1.6 && p.spd > 30) { hitWall(p, p.spd); p.y = fl + 1.5; p.pitch = Math.max(p.pitch, 0.35); p.vy = 14; } else if (v < -13 || (!ez && Math.abs(p.roll) > 0.7)) { hitWall(p, 40); p.y = fl + 0.5; p.vy = 5; p.roll *= 0.3; } else { p.y = fl; p.gnd = true; p.vy = 0; p.roll = 0; sfx.thud(0.2); p.toRoll = 0; p.toVR = 0; p.toCl = 0; if (p.took) { p.took = 0; const s = W.siteAt(p.x, p.z); say(p, s ? '🛬 ลงจอด ' + s.fl + ' ' + s.code + ' ' + s.n : '🛬 ลงจอดนิ่มมาก!', 2.2, 'ok'); } } }
  }
  if (Math.abs(p.x) > BOUND || Math.abs(p.z) > BOUND) { p.x = clamp(p.x, -BOUND, BOUND); p.z = clamp(p.z, -BOUND, BOUND); const c = Math.atan2(-p.x, p.z); p.yaw += clamp(wrapA(c - p.yaw), -1, 1) * h * 3; if (p.msgT <= 0) say(p, '🌍 สุดขอบโลกแล้ว เลี้ยวกลับกัน', 1.6); }
}
function hitWall(p, v) { sfx.thud(1); burst(p.x, p.y + 1, p.z, [0xffc040, 0xffffff], 12, 14, 0.6); if (armed()) hurt(p, clamp(v * 0.25, 6, 26), 'fall'); say(p, '💥 โอ๊ะ! ระวังชนนะ', 1.4, 'bad'); }

// ---- walking ----
function stepWalk(p, h) {
  const I = p.in, m = Math.min(1, Math.hypot(I.x, I.y)), sp = (p.buff.juice > 0 ? 17 : (typeof inMega === "function" && inMega(p)) ? 17.5 : 11.5) * m; if (p.shop) { p.vx = p.vz = 0; }
  p.camYaw = wrapA(p.camYaw + I.x * 1.7 * h * (0.35 + 0.65 * Math.max(0, 1 - Math.abs(I.y) * 0.5)));
  let tx = 0, tz = 0; if (m > 0.05 && !p.shop) { const a = p.camYaw + Math.atan2(I.x, I.y); tx = Math.sin(a) * sp; tz = -Math.cos(a) * sp; if (p.aimT > 0) p.aimT -= h; else p.yaw = wrapA(p.yaw + wrapA(a - p.yaw) * Math.min(1, h * 12)); } else if (p.aimT > 0) p.aimT -= h;
  const k = Math.min(1, h * (p.gnd ? 12 : 5)); p.vx = lerp(p.vx, tx, k); p.vz = lerp(p.vz, tz, k); const wade = W.terr(p.x, p.z) < -0.6 && p.y < 0.3; if (wade) { p.vx *= 0.94; p.vz *= 0.94; }
  if (I.jump && p.gnd && !p.jh) { p.vy = p.buff.ice > 0 ? 17 : 9.5; p.gnd = false; p.jh = true; sfx.jump(); } if (!I.jump) p.jh = false; if (I.jump && p.sv.jet && !p.gnd && p.vy < 9) { p.vy = Math.min(9, p.vy + 48 * h); p.jetOn = 0.1; if (Math.random() < 0.5) for (const s of [-0.2, 0.2]) part(p.x - Math.sin(p.yaw) * 0.5 + Math.cos(p.yaw) * s, p.y + 0.8, p.z + Math.cos(p.yaw) * 0.5 + Math.sin(p.yaw) * s, 0, -9, 0, 0xffa030, 0.25, 0); }
  p.vy -= (p.chute && !p.gnd ? 7 : 24) * h; if (p.chute && !p.gnd) p.vy = Math.max(p.vy, -6.5); p.x += p.vx * h; p.z += p.vz * h; pushOut(p, 0.55, 0.65, 1.9); p.x = clamp(p.x, -BOUND, BOUND); p.z = clamp(p.z, -BOUND, BOUND); p.y += p.vy * h; if (p.y > CEIL * 0.6) p.vy = Math.min(p.vy, 0);
  if (p.vy > 0) for (const s of W.near(p.x, p.z)) if (p.x > s.x0 && p.x < s.x1 && p.z > s.z0 && p.z < s.z1 && p.y + 2.2 > s.y0 && p.y < s.y0) { p.y = s.y0 - 2.2; p.vy = 0; }
  const g = Math.max(W.ground(p.x, p.z, p.y, 0.7), -1); if (p.y <= g || (p.gnd && p.y - g < 0.6 && p.vy <= 0)) { if (!p.gnd && p.vy < -8) sfx.step(); p.y = g; p.vy = 0; p.gnd = true; if (p.chute) landChute(p); } else p.gnd = false; p.spd = Math.hypot(p.vx, p.vz); p.agl = p.y - g; p.stT += p.spd * h; if (p.gnd && p.stT > 3.4) { p.stT = 0; sfx.step(); }
  const L = p.tr[p.tr.length - 1]; if (!L || Math.hypot(L[0] - p.x, L[2] - p.z) > 0.5) { p.tr.push([p.x, p.y, p.z, p.yaw]); if (p.tr.length > 80) p.tr.shift(); }
}

// ---- things that happen around a local player ----
const RUN = []; // passengers walking between gate and aircraft
function runner(a, b, y, look) { if (RUN.length < 24) RUN.push({ a: { x: a.x, z: a.z }, b: { x: b.x, z: b.z }, y, look, t: 0, d: Math.max(0.6, Math.hypot(a.x - b.x, a.z - b.z) / 14) }); }
function resupply(p, m) { refit(p, true); p.hp = mxHp(p); sfx.buy(); say(p, m, 1.8, 'ok'); }
function around(p, dt) {
  if (p.dead > 0) { p.dead -= dt; if (p.dead <= 0) { let s = W.nearest(p.x, p.z), foot = p.foot; spawnAt(p, s, p.slot, foot); say(p, '✨ กลับมาแล้วที่ ' + s.fl + ' ' + s.code, 2, 'ok'); } return; }
  p.msgT -= dt; if (p.grace > 0) p.grace -= dt; if (p.fl > 0) p.fl -= dt; for (const k in p.buff) if (p.buff[k] > 0) p.buff[k] -= dt; p.hurtT -= dt; if (p.hurtT <= 0 && p.hp < mxHp(p)) p.hp = Math.min(mxHp(p), p.hp + dt * 5);
  const c = p.foot ? p.cr : p, s = W.siteAt(p.x, p.z), cs = W.siteAt(c.x, c.z), still = p.foot || (p.gnd && p.spd < 5); if (s && s !== p.lastS) { p.lastS = s; if (p.msgT <= 0) say(p, s.fl + ' ยินดีต้อนรับสู่ ' + s.n + ' (' + s.code + ')', 2.2); }
  const inPad = (q) => q && Math.hypot(q.x - p.x, q.z - p.z) < q.r + (p.foot ? 0 : 4) && Math.abs(p.y - (s ? s.h : 10)) < 4; const f = W.fortAt(p.x, p.z);
  if ((s && inPad(s.pad) || (f && fortMine(f, p) && inPad(f.pad))) && still) { const need = p.hp < mxHp(p) - 1 || p.fuel < 97 || (armed() && (p.am < mxAm(p) || p.amF < mxAmF(p) || p.mi < mxMi(p) || p.nk < mxNk(p))); if (need) resupply(p, armed() ? '🔧 ซ่อม เติมน้ำมัน กระสุน มิสไซล์ เต็ม!' : '🔧 ซ่อมและเติมน้ำมันเต็มแล้ว!'); } else if (s && still) { p.hp = Math.min(mxHp(p), p.hp + dt * 12); p.fuel = Math.min(100, p.fuel + dt * 6); }
  // passengers
  if (G.gm !== 1) {
    p.pxT = (p.pxT || 0) - dt; const crStill = p.foot || (p.gnd && p.spd < 5);
    if (cs && crStill && p.pxT <= 0) { const i = p.pax.indexOf(cs.i);
      if (i >= 0) { p.pax.splice(i, 1); p.pxT = 0.22; p.dn = (p.dn || 0) + 1; p.deliv++; reward(p, 20, 3); sfx.ring(p.dn % 12); runner(c, cs.gate, cs.h, (p.dn * 3) % 10); burst(c.x, c.y + 4, c.z, [0xffd54f, 0x7dff9a, 0x80d8ff], 5, 9, 0.9);
        if (!p.pax.includes(cs.i)) { const b = p.dn * 10; reward(p, b, 10); sfx.win(); pop(p, '+' + (p.dn * 20 + b) + ' คะแนน'); pop(p, '+' + (p.dn * 3 + 10) + ' 🪙'); say(p, '🎉 ส่งผู้โดยสารถึง ' + cs.fl + ' ' + cs.e + ' ครบ ' + p.dn + ' คน!', 3, 'ok'); burst(c.x, c.y + 6, c.z, [0xff5a7a, 0xffd54f, 0x7dff9a, 0x80d8ff], 40, 22, 1.8); p.dn = 0; } }
      else { const q = G.grp[cs.i]; if (!p.foot && q && q.n > 0 && Math.hypot(cs.zone.x - p.x, cs.zone.z - p.z) < cs.zone.r + 3) { if (freeSeats(p) > 0) { p.pxT = 0.3; takePax(cs.i, 1); p.pax.push(q.d); sfx.board(); runner(cs.gate, c, cs.h, (q.n + cs.i) % 10); const o = W.sites[q.d]; say(p, '👥 รับผู้โดยสารไปส่ง ' + o.fl + ' ' + o.e + ' ' + o.code, 2.4, 'ok'); } else if (p.msgT <= 0 && !p.fullS) { p.fullS = 1; say(p, '👥 ที่นั่งเต็มแล้ว ออกบินได้เลย!', 2, 'ok'); } } else p.fullS = 0; } }
    if (p.foot && p.fol.length && p.cr && Math.hypot(p.cr.x - p.x, p.cr.z - p.z) < 15) loadFol(p);
  }
  // capture an enemy base on foot
  if (armed()) { const q = f && fortCapturable(f, p) ? f : null; if (q && Math.hypot(q.flag.x - p.x, q.flag.z - p.z) < q.flag.r && (p.foot || p.gnd)) { const gd = EN.some((e) => e.ty === 5 && !e.dead && Math.hypot(e.x - q.flag.x, e.z - q.flag.z) < 26 && !(isDef(e) && (e.dtm === 2 || !G.pvp || e.dtm === (p.team | 0)))); p.cap = (p.cap || 0) + dt / (gd ? 9 : 4.5) * (p.capHold ? 2.2 : 1); if (p.cap >= 1) { p.cap = 0; if (isHost()) capture(q.i, p.slot); else netSend({ t: 'cap', i: q.i, s: p.slot }); } } else p.cap = 0; } else p.cap = 0;
  // ammo keeps coming back by itself
  if (p.rl > 0) { p.rl -= dt; if (p.rl <= 0) { p.am = mxAm(p); sfx.lock(); } } else if (p.am <= 0) { p.rl = 2; if (armed()) say(p, '🔄 กำลังบรรจุกระสุน...', 1.2); } if (p.rlF > 0) { p.rlF -= dt; if (p.rlF <= 0) { p.amF = mxAmF(p); sfx.lock(); } } else if (p.amF <= 0) p.rlF = 1.4;
  if (p.mi < mxMi(p)) { p.miT += dt; if (p.miT > (p.mi ? 7 : 4)) { p.miT = 0; p.mi++; } } if (p.nk < mxNk(p)) { p.nkT += dt; if (p.nkT > 60) { p.nkT = 0; p.nk++; if (armed()) say(p, '☢️ นิวเคลียร์พร้อมแล้ว!', 1.6); } }
}
function takePax(i, n) { const q = G.grp[i]; if (!q) return; q.n = Math.max(0, q.n - n); G.hold[i] = G.t + 1.6; if (!isHost()) netSend({ t: 'tk', i, n }); else if (G.online) NET.dirty = true; }
// ---- what the interact button does right now ----
function useOf(p) {
  if (!p.foot || p.dead > 0) return null; const s = W.siteAt(p.x, p.z); if (!s) return null; for (const q of s.shops) if (Math.hypot(q.x - p.x, q.z - p.z) < q.r && Math.abs(p.y - s.h) < 4) return { k: 'shop', q, t: SHOPS[q.k].n.split(' ')[0] + ' เข้าร้าน' };
  if (s.lift) { if (Math.hypot(s.lift.x - p.x, s.lift.z - p.z) < 5 && p.y < s.h + 4) return { k: 'up', s, t: '🛗 ขึ้นหอ' }; if (Math.hypot(s.lift.tx - p.x, s.lift.tz - p.z) < 12 && p.y > s.h + 30) return { k: 'down', s, t: '🛗 ลงหอ' }; }
  if (G.gm !== 1) { const q = G.grp[s.i]; if (q && q.n > 0 && Math.hypot(s.gate.x - p.x, s.gate.z - p.z) < 27) return { k: 'pax', s, q, t: '👋 เรียกผู้โดยสาร' }; } return null;
}
function doUse(p) {
  const u = useOf(p); if (!u) return; if (u.k === 'shop') { if (SHOPS[u.q.k].w && !armed()) { say(p, '🕊️ โหมดผู้โดยสาร ร้านอาวุธปิดนะ ไปร้านอื่นกัน', 2.2); return; } p.shop = u.q.k; sfx.click(); }
  else if (u.k === 'up') { p.x = u.s.lift.tx; p.y = u.s.lift.ty; p.z = u.s.lift.tz; p.vy = 0; p.camOk = false; sfx.board(); say(p, '🗼 วิวหอบังคับการสวยมาก!', 2, 'ok'); } else if (u.k === 'down') { p.x = u.s.lift.x; p.y = u.s.h; p.z = u.s.lift.z; p.vy = 0; p.camOk = false; sfx.board(); }
  else if (u.k === 'pax') { const n = Math.min(u.q.n, freeSeats(p)); if (n <= 0) { say(p, '👥 เครื่องเต็มแล้ว (' + p.A.cap + ' ที่นั่ง)', 2); sfx.nope(); return; } takePax(u.s.i, n); for (let k = 0; k < n; k++) p.fol.push(u.q.d); const o = W.sites[u.q.d]; sfx.board(); say(p, '👋 ' + n + ' คน เดินตามมาแล้ว! ไป ' + o.fl + ' ' + o.e + ' ' + o.code, 2.8, 'ok'); }
}
function buy(p, id) {
  const it = SHOPS[p.shop] && SHOPS[p.shop].it.find((q) => q[0] === id), v = p.sv; if (!it) return; const pr = price(p, it); if (pr == null) { say(p, 'อัปเกรดเต็มแล้ว ⭐', 1.4); return; } if (v.co < pr) { say(p, '🪙 เหรียญไม่พอ ไปส่งผู้โดยสารเพิ่มนะ', 2); sfx.nope(); return; } v.co -= pr;
  if (id === 'burger') p.hp = mxHp(p); else if (id === 'juice') p.buff.juice = 90; else if (id === 'ice') p.buff.ice = 90; else if (id === 'fix') { p.chp = p.A.hp + v.arm * 30; p.fuel = 100; p.hp = mxHp(p); } else if (id === 'full') refit(p, false); else if (id === 'paint') v.paint = v.paint % 5 + 1; else if (id === 'crown' || id === 'jet' || id === 'trail') v[id] = 1; else v[id]++; if (id === 'ammo' || id === 'mis') refit(p, false); paintP(p); saveS(); sfx.buy(); say(p, '✅ ได้ ' + it[1] + ' แล้ว!', 1.6, 'ok');
}
const MAXL = { eng: 3, arm: 3, mis: 3, ammo: 3, rapid: 3, heavy: 3 };
function price(p, it) { const v = p.sv, k = it[0]; if (MAXL[k]) return v[k] >= MAXL[k] ? null : it[3] * (v[k] + 1); if ((k === 'crown' || k === 'jet' || k === 'trail') && v[k]) return null; return it[3]; }

// ---- passenger groups (host decides) ----
function newGroup(i) { let d = i; const n = W.sites.length; if (!G.seeded && G.map === 0) d = [1, 0, 3, 2, 5, 4, 0, 1, 3, 4, 2][i]; while (d === i) d = Math.floor(Math.random() * n); G.grp[i] = { n: 4 + Math.floor(Math.random() * 9), d, w: 0 }; }
function initGroups() { G.grp = []; G.seeded = false; for (let i = 0; i < W.sites.length; i++) newGroup(i); G.seeded = true; G.hold = {}; }
function groupTick(dt) { if (!isHost()) return; G.grp.forEach((q, i) => { if (q.n <= 0) { q.w += dt; if (q.w > 7) { newGroup(i); NET.dirty = true; } } }); for (const s of W.sites) { const q = G.grp[s.i], k = q ? q.n > 0 ? q.d : -2 : -3; if (s.boardN !== k) { s.boardN = k; drawBoard(s); } } }
function boardsTick() { if (isHost()) return; for (const s of W.sites) { const q = G.grp[s.i], k = q && q.n > 0 ? q.d : -2; if (s.boardN !== k) { s.boardN = k; drawBoard(s); } } }

// ---- crowd drawing ----
function crowd(dt) {
  const t = G.t, seen = new Set(), wv = (k) => (Math.floor(t * 3.2 + k * 0.7) % 2 ? 3 : 4);
  for (const c of cams.slice(0, isSplit() ? 2 : 1)) { const s = W.nearest(c.position.x, c.position.z); if (!s || seen.has(s) || Math.hypot(s.x - c.position.x, s.z - c.position.z) > 620) continue; seen.add(s); const q = G.grp[s.i];
    if (G.gm !== 1 && q) for (let k = 0; k < Math.min(q.n, s.queue.length); k++) { const o = s.queue[k]; npc(o.x, s.h + 0.1 + Math.abs(Math.sin(t * 5 + k)) * 0.12, o.z, s.gyaw + Math.sin(k * 7) * 0.4, (s.i + k) % 10, wv(k)); }
    for (const o of s.staff) npc(o.x, s.h + 0.1, o.z, o.yaw, o.look, Math.sin(t + o.x) > 0.7 ? wv(1) : 0); for (const o of s.shops) npc(o.cx, s.h + 0.1, o.cz, o.cy, o.k === 'hangar' ? 12 : o.k === 'arms' ? 13 : 11, Math.sin(t * 0.8 + o.x) > 0.2 ? wv(2) : 0);
    if (G.gm !== 1) { s.seats.forEach((o, k) => { if ((k * 7 + s.i) % 3) npc(o.x, s.h + 0.1, o.z, o.yaw, (k * 3 + s.i) % 10, 5); }); for (let k = 0; k < 4; k++) { const u = (t * 0.055 + k / 4) % 1 * 4, i = Math.floor(u), a = s.walk[i], b = s.walk[(i + 1) % 4], f = u - i; npc(lerp(a.x, b.x, f), s.h + 0.1, lerp(a.z, b.z, f), Math.atan2(b.x - a.x, -(b.z - a.z)), (k * 4 + s.i + 1) % 10, 1 + Math.floor(t * 4 + k) % 2); } } }
  for (let i = RUN.length - 1; i >= 0; i--) { const r = RUN[i]; r.t += dt / r.d; if (r.t >= 1) { RUN.splice(i, 1); continue; } npc(lerp(r.a.x, r.b.x, r.t), r.y + 0.1, lerp(r.a.z, r.b.z, r.t), Math.atan2(r.b.x - r.a.x, -(r.b.z - r.a.z)), r.look, 1 + Math.floor(t * 6 + i) % 2); }
  for (const p of G.P) if (p.foot && !(p.dead > 0)) for (let k = 0; k < Math.min(p.fol.length, 12); k++) { const o = p.tr[Math.max(0, p.tr.length - 4 - k * 3)]; if (o) npc(o[0] + (k % 2 ? 0.5 : -0.5), o[1] + 0.05, o[2], o[3], (p.slot * 3 + k) % 10, p.spd > 0.6 ? 1 + Math.floor(t * 6 + k) % 2 : wv(k)); }
  for (const e of EN) if (e.ty === 5 && !e.dead && nearCam(e.x, e.z) < 520) npc(e.x, e.y, e.z, e.yaw, 20, e.mv ? 1 + Math.floor(t * 4 + e.id) % 2 : 0);
  crowdEnd();
}
// ---- put models where players are ----
function syncVis(p, dt) {
  const c = p.foot ? p.cr || p : p, dead = p.dead > 0, M = p.M; M.root.visible = !(dead && !p.foot); M.root.position.set(c.x, c.y, c.z); if (p.foot) M.root.rotation.set(p.cr && p.cr.fly && !p.cr.gnd ? 0 : 0, -c.yaw, 0); else M.root.rotation.set(p.pitch, -p.yaw, -p.roll); if (p.foot) p.rpm = p.cr && p.cr.fly && !p.cr.gnd ? Math.min(1, p.rpm + dt) : Math.max(0, p.rpm - dt * 0.6); if (M.pil) M.pil.visible = !p.foot; animAircraft(M, { rpm: p.rpm, thr: p.foot ? (p.cr && p.cr.fly ? 0.6 : 0) : p.in.boost ? 1.5 : p.thr, spd: p.foot ? (p.cr && p.cr.fly ? p.cr.spd : 0) : p.spd }, dt, G.t);
  const g = W.ground(c.x, c.z, c.y + 1, 2); p.sh.position.set(c.x, Math.max(g, 0) + 0.3, c.z); const r = M.D.nav[0] * 1.05 + 1.5, q = clamp((c.y - g) / 260, 0, 1); p.sh.scale.set(r * (1 + q), 1, r * (1 + q) * 1.2); p.sh.rotation.y = -c.yaw; p.sh.visible = q < 1 && !dead;
  const w = p.W; w.root.visible = p.sh2.visible = p.foot && !dead; if (p.foot) { w.root.position.set(p.x, p.y, p.z); w.root.rotation.y = -p.yaw; w.ph += p.spd * dt * 1.1; const a = p.gnd ? Math.sin(w.ph) * Math.min(1, p.spd / 7) * 0.85 : 0.5; w.legs[0].rotation.x = a; w.legs[1].rotation.x = -a; w.body.position.y = p.gnd ? Math.abs(Math.cos(w.ph)) * Math.min(1, p.spd / 9) * 0.12 : 0; w.gun.visible = armed() && !p.chute; if (p.chute && !p.gnd) { if (!p.para) { const m = new MB(); m.sph(2.3, 1.25, 2.3, 0, 0, 0, 0xff5252); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; m.sph(0.62, 0.5, 0.62, Math.cos(a) * 1.75, -0.25, Math.sin(a) * 1.75, k % 2 ? 0xffffff : 0xffd54f); } for (const s of [-1, 1]) { m.box(0.03, 2.6, 0.03, 0.7 * s, -1.9, 0.3, 0xeeeeee, 0, 0, 0.25 * s); m.box(0.03, 2.6, 0.03, 0.7 * s, -1.9, -0.3, 0xeeeeee, 0, 0, 0.25 * s); } p.para = m.mesh(); p.para.position.y = 4.3; w.body.add(p.para); } p.para.visible = true; w.body.rotation.z = Math.sin(G.t * 1.6) * 0.08; } else { if (p.para) p.para.visible = false; w.body.rotation.z = 0; } p.sh2.position.set(p.x, Math.max(W.ground(p.x, p.z, p.y, 1), 0) + 0.24, p.z); p.sh2.scale.setScalar(0.95); }
  if (!p.foot && !p.gnd && !dead) { if (p.sv.trail) { const h = (G.t * 0.7) % 1; _c.setHSL(h, 1, 0.6); part(p.x - Math.sin(p.yaw) * 7, p.y + 1.5, p.z + Math.cos(p.yaw) * 7, 0, 0, 0, _c.getHex(), 1.6, 0); } else if (p.in.boost && Math.random() < 0.6) part(p.x - Math.sin(p.yaw) * 8, p.y + 1.6, p.z + Math.cos(p.yaw) * 8, 0, 0, 0, 0xffffff, 0.7, 0); }
  p.tag.position.set(p.x, p.y + (p.foot ? 3.4 : 8), p.z); p.tag.visible = false;
}
// ---- AI wingman ----
function mkAI(p) { const ac = p.A.k === 'h' ? 10 : 6, a = { ac, M: makeAircraft(ac, (p.pl + 5) % 18), sh: mkShadow(), x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, spd: 0, rpm: 1, thr: 0.5, gun: 0 }; scene.add(a.M.root); const c = p.foot ? p.cr : p, q = W.sites[0].park[1]; a.x = q.x; a.y = c.y; a.z = q.z; a.yaw = q.yaw; return a; }
function aiTick(a, dt) {
  const p = locals()[0]; if (!p) return; const c = p.foot ? p.cr : p, fly = !p.foot && !p.gnd && !(p.dead > 0); let gy = W.ground(a.x, a.z, a.y + 2, 4);
  if (fly) { const fx = Math.sin(p.yaw), fz = -Math.cos(p.yaw), tx = p.x + -fz * 30 - fx * 22 + p.vx * 0.2, tz = p.z + fx * 30 - fz * 22 + p.vz * 0.2, ty = Math.max(p.y + 5, gy + 12), k = Math.min(1, dt * 1.7), ox = a.x, oz = a.z; a.x = lerp(a.x + p.vx * dt, tx, k); a.y = lerp(a.y + p.vy * dt * 0.8, ty, k); a.z = lerp(a.z + p.vz * dt, tz, k); const v = Math.hypot(a.x - ox, a.z - oz) / Math.max(dt, 0.001); const d = v > 3 ? wrapA(Math.atan2(a.x - ox, -(a.z - oz)) - a.yaw) : wrapA(p.yaw - a.yaw); a.yaw = wrapA(a.yaw + d * Math.min(1, dt * 4)); a.roll = lerp(a.roll, clamp(d * 1.5, -0.8, 0.8) + p.roll * 0.7, Math.min(1, dt * 3)); a.pitch = lerp(a.pitch, p.pitch, dt * 3); a.spd = v; a.thr = 0.8; a.gnd = false;
    if (armed()) { a.gun -= dt; if (a.gun <= 0) { let b = null, bd = 720; for (const e of EN) if (!e.dead && e.ty !== 6 && e.ty !== 5) { const e2 = Math.hypot(e.x - a.x, e.y - a.y, e.z - a.z); if (e2 < bd) { bd = e2; b = e; } } if (b) { a.gun = 0.16; const l = bd, s = 420; shot(a.x, a.y + 1.5, a.z, (b.x - a.x) / l * s + (Math.random() - 0.5) * 9, (b.y + 2 - a.y) / l * s + (Math.random() - 0.5) * 9, (b.z - a.z) / l * s + (Math.random() - 0.5) * 9, 9, 5, 0x7dffb0, 1); } else a.gun = 0.5; } } }
  else { const s = W.siteAt(c.x, c.z); a.pitch = lerp(a.pitch, 0, dt * 3); a.roll = lerp(a.roll, 0, dt * 3); a.thr = 0.1; a.spd = 0; const far = Math.hypot(a.x - c.x, a.z - c.z) > 260; if (!a.gnd || far) { const side = c.yaw + Math.PI / 2, tx = c.x + Math.sin(side) * 32, tz = c.z - Math.cos(side) * 32, k = Math.min(1, dt * 0.9); a.x = lerp(a.x, tx, k); a.z = lerp(a.z, tz, k); gy = Math.max(W.ground(a.x, a.z, a.y + 2, 4), 0); a.y = lerp(a.y, gy, k); a.yaw = wrapA(a.yaw + wrapA(c.yaw - a.yaw) * k); if (Math.hypot(a.x - tx, a.z - tz) < 3) { a.gnd = true; } } else a.y = Math.max(gy, 0); }
  a.M.root.position.set(a.x, a.y, a.z); a.M.root.rotation.set(a.pitch, -a.yaw, -a.roll); animAircraft(a.M, a, dt, G.t); a.sh.position.set(a.x, Math.max(W.ground(a.x, a.z, a.y + 1, 2), 0) + 0.3, a.z); a.sh.scale.set(6, 1, 7);
}
