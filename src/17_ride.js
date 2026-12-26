
// ======================= FRIEND BOARDING: ride another real player's airplane (p.ride = host slot) =======================
const riding = (p) => !!p && p.ride != null && p.ride >= 0;
const rideHost = (p) => riding(p) ? G.P.find((q) => q.slot === p.ride && q !== p) || null : null;
function rideCraft(h) { if (!h) return null; if (!h.foot) return { x: h.x, y: h.y, z: h.z, yaw: h.yaw, pitch: h.pitch, roll: h.roll, gnd: !!h.gnd, spd: h.spd }; const c = h.cr; return c ? { x: c.x, y: c.y, z: c.z, yaw: c.yaw, pitch: 0, roll: 0, gnd: !(c.fly && !c.gnd), spd: c.spd || 0 } : null; }
function rideTarget(p) {
  if (!p || !p.foot || riding(p) || p.dead > 0 || G.P.length < 2) return null; let b = null, bd = 22;
  for (const h of G.P) { if (h === p || riding(h) || h.dead > 0) continue; const c = rideCraft(h); if (!c || !c.gnd || c.spd > 9) continue; const d = Math.hypot(c.x - p.x, c.z - p.z); if (d < bd && Math.abs(c.y - p.y) < 12) { bd = d; b = h; } }
  return b;
}
function rideBoard(p, h) {
  h = h || rideTarget(p); if (!p || !h || !p.foot || riding(p)) return false;
  p.ride = h.slot; p.inCabin = true; p.rideOut = false; p.sit = -1; p.cx = 0; p.cy = 0; p.cz = cabOf(p).L.zC0 + 1.6; p.cyaw = 0; p.ccy = 0; p.cvy = 0; p.cg = true; p.camOk = false; p.shop = null; p.vx = p.vy = p.vz = 0;
  rideFollow(p); sfx.board(); say(p, '✈️ ขึ้นเครื่องของ P' + (h.slot + 1) + ' แล้ว! นั่งไปด้วยกันได้เลย', 2.6, 'ok'); if (h.local) say(h, '👥 P' + (p.slot + 1) + ' ขึ้นมาบนเครื่องของคุณแล้ว!', 2.4, 'ok'); return true;
}
function rideFollow(p) { const h = rideHost(p), c = rideCraft(h); if (!c) return false; p.x = c.x; p.y = c.y; p.z = c.z; p.yaw = c.yaw; p.pitch = c.pitch; p.roll = c.roll; p.gnd = c.gnd; p.spd = c.spd; p.vx = p.vy = p.vz = 0; return true; }
function rideLeave(p, why) {
  if (!riding(p)) return; const h = rideHost(p), c = rideCraft(h) || { x: p.x, y: p.y, z: p.z, yaw: p.yaw, gnd: p.gnd }; const air = !c.gnd;
  p.ride = -1; p.inCabin = false; p.sit = -1; p.rideOut = false; p.foot = true; if (!p.cr) p.cr = { x: p.x, y: p.y, z: p.z, yaw: p.yaw };
  const sx = Math.cos(c.yaw), sz = Math.sin(c.yaw), wd = 9; p.x = c.x + sx * wd; p.z = c.z + sz * wd; p.vx = p.vz = 0; p.camOk = false; p.camP = 0; p.tr = [];
  if (air) { p.y = c.y; p.chute = true; p.gnd = false; p.vy = 1; p.vx = sx * 4; p.vz = sz * 4; p.spd = 4; sfx.jump(); say(p, why || '🪂 กระโดดร่มลงจากเครื่องเพื่อนแล้ว! ลอยลงพื้นอย่างปลอดภัย', 2.8, 'ok'); }
  else { const g = W.ground(p.x, p.z, c.y + 1, 1.5); p.y = Math.abs(g - c.y) < 4 ? g : c.y; p.chute = false; p.gnd = true; p.spd = 0; sfx.board(); say(p, why || '🚪 ลงจากเครื่องเพื่อนแล้ว!', 2.2, 'ok'); }
  p.hp = Math.min(p.hp, mxHp(p)) || mxHp(p);
}
function rideTick() {
  if (G.state !== 'play') return;
  for (const p of G.P) {
    if (!riding(p)) continue;
    if (p.local && p.dead > 0) { p.ride = -1; p.inCabin = false; continue; }
    const h = rideHost(p);
    if (!h || h.dead > 0 || riding(h)) { if (p.local) rideLeave(p, '🪂 เครื่องของเพื่อนไม่อยู่แล้ว! กางร่มชูชีพลงพื้นอย่างปลอดภัย'); else p.ride = -1; continue; }
    if (p.local) { if (!p.inCabin) p.inCabin = true; rideFollow(p); } else { p.x = h.foot && h.cr ? h.cr.x : h.x; }
  }
}
// cabin of the host's aircraft for riders; show friends riding along
{ const _cabOf = cabOf; cabOf = function (p) { const h = rideHost(p); if (!h) return _cabOf(p); const i = Math.max(0, locals().indexOf(p)); let C = CABINS[i]; if (!C || C.ac !== h.ac || C.pl !== p.pl) C = buildCabin({ A: h.A, ac: h.ac, pl: p.pl, slot: p.slot }, i); return C; }; }
function rideBadge(slot) { const t = canvasTex(128, 64, (g) => { g.fillStyle = (typeof SLOTCSS !== 'undefined' && SLOTCSS[slot]) || '#ff8a00'; g.beginPath(); g.roundRect(8, 6, 112, 40, 14); g.fill(); g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#fff'; g.font = '900 32px Tahoma,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('P' + (slot + 1), 64, 27); }); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, sizeAttenuation: false, depthTest: false, fog: false, transparent: true })); sp.scale.set(0.11, 0.055, 1); sp.renderOrder = 30; sp.position.set(0, 2.75, 0); return sp; }
function rideFriendW(C, k, q) {
  let w = C.frW[k]; const pl = q.pl | 0;
  if (w && w.fpl !== pl) { C.g.remove(w.root); w = null; }
  if (!w) { w = makeWalker(pl); w.fpl = pl; w.root.scale.setScalar(0.6); w.gun.visible = false; w.jet.visible = false; w.badge = rideBadge(q.slot); w.bslot = q.slot; w.root.add(w.badge); C.g.add(w.root); C.frW[k] = w; }
  if (w.bslot !== q.slot) { w.root.remove(w.badge); w.badge = rideBadge(q.slot); w.bslot = q.slot; w.root.add(w.badge); }
  w.crown.visible = !!(q.sv && q.sv.crown); return w;
}
{ const _cu = cabinUpdate; cabinUpdate = function (C, p, dt) {
  _cu(C, p, dt); const owner = riding(p) ? rideHost(p) : p;
  // friends riding this aircraft + the pilot/owner themselves when they walk into the cabin (mutual visibility)
  const fr = owner ? G.P.filter((q) => q !== p && !(q.dead > 0) && ((riding(q) && q.ride === owner.slot) || (q === owner && q.inCabin && !riding(q)))) : [];
  if (!C.frW) C.frW = []; while (C.frW.length < fr.length) C.frW.push(null);
  const taken = new Set(); if (p.sit >= 0) taken.add(p.sit); if (owner && owner !== p && owner.sit >= 0 && owner.inCabin) taken.add(owner.sit);
  C.frW.forEach((w0, k) => { const q = fr[k]; if (!q) { if (w0) w0.root.visible = false; return; } const w = rideFriendW(C, k, q), L = C.L;
    w.root.visible = true; const st = q.sit == null ? -1 : q.sit, sq = st >= 0 ? L.seats[st] : null;
    if (sq) { taken.add(st); w.root.position.set(sq.x + (sq.x > 0 ? -0.55 : 0.55), (sq.y || 0) + 0.15, sq.z + 0.02); w.root.rotation.y = 0; w.legs[0].rotation.x = w.legs[1].rotation.x = -1.45; w.body.position.y = 0; }
    else { w.root.position.set(clamp(q.cx || 0, -L.hw + 0.3, L.hw - 0.3), q.cy || 0, clamp(q.cz == null ? L.zC0 + 2 : q.cz, L.z0 + 1, L.z1 - 0.3)); w.root.rotation.y = -(q.cyaw || 0); w.legs[0].rotation.x = w.legs[1].rotation.x = 0; } });
  if (owner) { const n = Math.min(owner.pax.length, C.L.seats.length); C.pax.forEach((o, k) => { o.visible = k < n && !taken.has(k) && !(C.L.seats[k].up && k >= n); });
    for (const o of C.g.userData.upPax || []) if (taken.has(o.userData.seat)) o.visible = false; else o.visible = true; }
}; }
{ const _sv = syncVis; syncVis = function (p, dt) { _sv(p, dt); if (riding(p)) { p.W.root.visible = false; p.sh2.visible = false; } }; }
{ const _pc = placeCam; placeCam = function (c, p, asp, dt, flip) {
  if (riding(p) && p.rideOut) { const h = rideHost(p), s = p.foot; p.foot = false; if (h) p.M.D = h.M.D; try { _pc(c, p, asp, dt, flip); } finally { p.foot = s; } return; } _pc(c, p, asp, dt, flip); }; }
{ const _dv = drawView; drawView = function (c, p, x, y, w, h, flip) { if (riding(p) && p.rideOut) { const s = p.inCabin; p.inCabin = false; try { _dv(c, p, x, y, w, h, flip); } finally { p.inCabin = s; } return; } _dv(c, p, x, y, w, h, flip); }; }
{ const _sl = stepLocal; stepLocal = function (p, dt) {
  if (riding(p)) { const n = Math.ceil(dt / 0.021), h = dt / n; if (!(p.dead > 0)) for (let k = 0; k < n; k++) stepCabin(p, h); rideFollow(p); around(p, dt); if (p.fla > 0) p.fla -= dt; return; } _sl(p, dt); }; }
{ const _ss = sendState; sendState = function (p) { _ss(p); }; }
// piggyback ride state onto outgoing state packets
{ const _ns = netSend; netSend = function (m) { if (m && m.t === 's') { const p = G.P.find((q) => q.local && q.slot === m.s); if (p) { m.rd = riding(p) ? p.ride : -1; m.ic = p.inCabin ? 1 : 0; if (riding(p) || p.inCabin) { m.cx = r2(p.cx || 0); m.cy = r2(p.cy || 0); m.cz = r2(p.cz || 0); m.cyw = r2(p.cyaw || 0); m.st = p.sit == null ? -1 : p.sit; } } } return _ns(m); }; }
{ const _rx = rxState; rxState = function (p, m, at) { _rx(p, m, at); p.ride = m.rd == null ? -1 : m.rd | 0; if (m.ic != null) p.inCabin = !!m.ic; else if (riding(p)) p.inCabin = true; if (riding(p) || p.inCabin) { if (Number.isFinite(m.cx)) p.cx = m.cx; if (Number.isFinite(m.cy)) p.cy = m.cy; if (Number.isFinite(m.cz)) p.cz = m.cz; if (Number.isFinite(m.cyw)) p.cyaw = m.cyw; p.sit = m.st == null ? -1 : m.st; } }; }
// ---- buttons + badges ----
function rideMk(P, cls, css) { let b = P.d.querySelector('.' + cls); if (!b) { b = document.createElement('button'); b.className = cls; b.style.cssText = 'position:absolute;z-index:7;font:900 15px Tahoma,sans-serif;color:#fff;border:3px solid #fff;border-radius:14px;padding:8px 12px;pointer-events:auto;touch-action:none;' + css; b.addEventListener('pointerdown', (ev) => { ev.preventDefault(); ev.stopPropagation(); const p = locals()[P.i]; if (!p || G.paused) return; if (cls === 'rideGo') rideBoard(p); else if (cls === 'rideExit') rideLeave(p); else if (cls === 'rideView') { p.rideOut = !p.rideOut; p.camOk = false; } }); P.d.appendChild(b); } return b; }
function rideHud() {
  rideTick(); if (G.state !== 'play') return;
  locals().forEach((p, i) => { const P = PANES[i]; if (!P || !P.d) return;
    const go = rideMk(P, 'rideGo', 'left:50%;bottom:200px;transform:translateX(-50%);background:linear-gradient(180deg,#36c46a,#1b8a43);font-size:17px;padding:11px 18px');
    const ex = rideMk(P, 'rideExit', 'right:8px;bottom:calc(var(--o) + 232px);width:160px;background:linear-gradient(180deg,#ff8a3c,#d4551a)');
    const vw = rideMk(P, 'rideView', 'right:8px;bottom:calc(var(--o) + 282px);width:160px;background:linear-gradient(180deg,#4fb4ff,#1565c0)');
    let bg = P.d.querySelector('.rideB'); if (!bg) { bg = document.createElement('div'); bg.className = 'rideB'; bg.style.cssText = 'position:absolute;left:50%;top:64px;transform:translateX(-50%);z-index:6;font:900 14px Tahoma,sans-serif;color:#fff;background:#0009;border:2px solid #fff8;border-radius:12px;padding:4px 10px;pointer-events:none;white-space:nowrap'; P.d.appendChild(bg); }
    const t = rideTarget(p); go.style.display = t ? '' : 'none'; if (t) setT(go, '✈️ ขึ้นเครื่องของ P' + (t.slot + 1));
    const r = riding(p), h = rideHost(p); ex.style.display = vw.style.display = r ? '' : 'none';
    if (r) { const c = rideCraft(h); setT(ex, c && !c.gnd ? '🪂 กระโดดร่มลง' : '🚪 ลงจากเครื่องเพื่อน'); setT(vw, p.rideOut ? '🚶 มุมมองในห้องโดยสาร' : '👁️ มุมมองนอกเครื่อง');
      for (const n of ['exit', 'cab', 'ej', 'use']) { const e = P.bt[n]; if (e) e.style.display = 'none'; } if (p.rideOut) for (const n of ['seat', 'hi']) { const e = P.bt[n]; if (e) e.style.display = 'none'; } }
    const pals = G.P.filter((q) => q !== p && riding(q) && q.ride === p.slot).map((q) => 'P' + (q.slot + 1));
    const txt = r ? '✈️ นั่งเครื่องของ P' + (p.ride + 1) : pals.length ? '👥 เพื่อนอยู่บนเครื่อง (' + pals.join(', ') + ')' : '';
    setT(bg, txt); bg.style.display = txt ? '' : 'none';
  });
}
{ const _hd = hud; hud = function (P, p) { _hd(P, p); }; }
setInterval(rideHud, 60);
setTimeout(() => { if (window.__sky) Object.assign(window.__sky, { rideTarget, rideBoard, rideLeave, rideHost, riding, CABINS, locals, enterCabin, cabSeat, cabDeck }); }, 0);
