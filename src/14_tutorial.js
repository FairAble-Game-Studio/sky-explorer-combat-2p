
// ======================= BEGINNER TUTORIAL (🎓 คนเล่นมือใหม่) =======================
const TUT = { on: false, step: 0, ph: 0, sub: 0, t: 0, done: false, hl: '', site: null, rings: [], ring: 0, tgt: null, wp: null, drone: null, land: null, f: {} };
const TUT_N = 7;
const TUT_STEPS = [
  { t: '🚶 เดินและกระโดด' }, { t: '🏢 เดินเข้าสนามบิน' }, { t: '🔑 ขึ้นเครื่องบิน' }, { t: '🛫 เร่งเครื่องและบินขึ้น' },
  { t: '⭕ บินผ่านห่วงฝึก' }, { t: '🎯 ฝึกโหมดรบ' }, { t: '🛬 ลงจอดและลงจากเครื่อง' },
];
function tutEl(tag, id, cls, html) { const e = document.createElement(tag); if (id) e.id = id; if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
const tutChime = () => { try { sfx.chime(); } catch (e) {} };
function tutInit() {
  const b = tutEl('button', 'bTut', '', '🎓 คนเล่นมือใหม่ <small>สอนเล่นทีละขั้น สำหรับมือใหม่</small>'); b.onclick = () => { audioInit(); sfx.click(); startTutorial(); };
  const row = $('b1p').parentElement; row.parentElement.insertBefore(b, row);
  const pb = tutEl('button', 'pTut', 'sm', '🎓 คนเล่นมือใหม่ (สอนเล่น)'); pb.style.background = '#b8860b'; pb.onclick = () => { audioInit(); pause(false); startTutorial(); }; $('pHome').insertAdjacentElement('afterend', pb);
  const t = tutEl('div', 'tut', 'hidden'); t.innerHTML = '<div id="tutCard"><div id="tutTop"><b id="tutStep"></b><span id="tutDots"></span><button id="tutSkip">⏭ ข้ามขั้นนี้</button><button id="tutExit">✖ ออก</button></div><div id="tutBar"><u></u></div><div id="tutTitle"></div><div id="tutText"></div></div>';
  document.body.appendChild(t);
  const o = tutEl('div', 'tutDone', 'ov hidden'); o.innerHTML = '<div class="box"><div style="font-size:54px;line-height:1">🏆✈️</div><h2>🎉 เก่งมาก! จบคอร์สนักบินมือใหม่แล้ว!</h2><div class="sub">ตอนนี้เป็นนักบินตัวจริงแล้ว ไปบินรอบโลก รับผู้โดยสาร หรือออกไปสู้รบกันเลย!</div><button class="big" id="tutPlay">🚀 เล่นเกมปกติเลย!</button><button class="sm" id="tutAgain">🔁 เรียนอีกครั้ง</button><button class="sm re" id="tutMenu">🏠 กลับเมนูหลัก</button></div>';
  document.body.appendChild(o);
  $('tutSkip').onclick = () => { audioInit(); tutNext(true); }; $('tutExit').onclick = () => { audioInit(); tutStop(false); };
  $('tutPlay').onclick = () => { audioInit(); tutStop(true); }; $('tutAgain').onclick = () => { audioInit(); startTutorial(); }; $('tutMenu').onclick = () => { audioInit(); tutStop(false); };
  // waypoint beacon
  const g = new THREE.Group(), beam = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 20, 1, true).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ map: beamTex, color: 0x5dffb0, transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide, fog: false, blending: THREE.AdditiveBlending }));
  beam.scale.set(3.2, 90, 3.2); g.add(beam); const ring = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.45, 8, 40).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x7dffb0, transparent: true, opacity: 0.9, fog: false })); ring.position.y = 0.4; g.add(ring); g.userData.ring = ring;
  const sp = glow(0x9dffc8, 7); sp.position.y = 7; g.add(sp); g.visible = false; scene.add(g); TUT.wp = g;
  // practice target drone (drawn over an invisible, harmless enemy so the real weapons can hit it)
  const dg = new THREE.Group(), dm = new THREE.Mesh(gget('s0', () => new THREE.IcosahedronGeometry(1, 1)), new THREE.MeshBasicMaterial({ color: 0xffb02e, fog: false })); dm.scale.setScalar(5); dg.add(dm);
  dg.add(glow(0xffd24a, 26)); const dr = new THREE.Mesh(new THREE.TorusGeometry(11, 0.7, 8, 40), new THREE.MeshBasicMaterial({ color: 0xff4a3a, transparent: true, opacity: 0.9, fog: false })); dg.add(dr); dg.userData.ring = dr; dg.visible = false; scene.add(dg); TUT.drone = dg;
}
const tutSite = () => W.sites.find((s) => !s.cv && s.gate && s.shops && s.shops.length > 2) || W.sites[0];
const tutLP = (s, lx, lz) => { const q = s.L.p(lx, lz); return { x: q[0], z: q[1] }; };
const tutLoc = (s, x, z) => s.rot ? [z - s.z, s.x - x] : [x - s.x, z - s.z];
const tutInTerm = (s, p) => { if (!s.gate) return Math.hypot(p.x - s.enter.x, p.z - s.enter.z) < 6; const L = tutLoc(s, p.x, p.z); return L[0] > 186 && L[0] < 338 && Math.abs(L[1]) < 105; };
function tutRing(x, y, z, yaw, r) {
  const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.075, 10, 56), new THREE.MeshBasicMaterial({ color: 0x35e8ff, transparent: true, opacity: 0.95, fog: false })));
  g.add(glow(0x6ff0ff, r * 2.6)); g.position.set(x, y, z); g.rotation.y = -yaw; scene.add(g); return { g, m: g.children[0], x, y, z, yaw, r, ok: false, pd: null };
}
function tutClearRings() { for (const r of TUT.rings) scene.remove(r.g); TUT.rings = []; }
function tutClearTarget() { const e = TUT.tgt; if (e) { e.hp = ET[e.ty].hp; e.dead = 1; if (e.m) e.m.visible = false; } TUT.tgt = null; if (TUT.drone) TUT.drone.visible = false; }
function tutPutTarget(p, dist) {
  const e = TUT.tgt; if (!e) return; const fx = Math.sin(p.yaw), fz = -Math.cos(p.yaw);
  e.x = p.x + fx * dist; e.z = p.z + fz * dist; e.y = Math.max(p.y, W.ground(e.x, e.z, 1e4, 5) + 70, 70); e.vx = e.vy = e.vz = 0;
}
function tutSpawnTarget(p, dist) {
  tutClearTarget(); const e = EN.find((q) => q.ty === 0) || EN.find((q) => q.ty === 1); if (!e) return; TUT.tgt = e; e.dead = 0; e.hp = 1e6; e.tg = null; tutPutTarget(p, dist);
}
function tutFly(p, x, y, z, yaw, spd) { if (p.foot) { p.foot = false; p.cr = null; p.shop = null; } Object.assign(p, { x, y, z, yaw, vx: 0, vy: 0, vz: 0, pitch: 0, roll: 0, camOk: false, dead: 0, gnd: false, spd, thr: 0.62, took: 1 }); }
function tutFoot(p, s) { setCraft(p, 5); spawnAt(p, s, 0, true); const st = tutLP(s, 186, 20); p.x = st.x; p.z = st.z; p.y = s.h; p.yaw = p.camYaw = s.L.yaw + Math.PI / 2; p.camOk = false; p.shop = null; p.fol = []; }
function startTutorial() {
  if (G.online) goMenu();
  G.gm = 2; G.real = false;
  startGame('1p'); if (G.ai) { freeM(G.ai.M); scene.remove(G.ai.sh); G.ai = null; }
  TUT.on = true; TUT.done = false; document.body.classList.add('tutOn'); $('tutDone').classList.add('hidden'); $('tut').classList.remove('hidden');
  TUT.site = tutSite(); tutFoot(G.P[0], TUT.site);
  tutEnter(1);
}
function tutStop(play, fromMenu) {
  if (!TUT.on && !TUT.done) return; TUT.on = false; TUT.done = false; document.body.classList.remove('tutOn'); $('tut').classList.add('hidden'); $('tutDone').classList.add('hidden'); tutHL(''); tutClearRings(); tutClearTarget(); if (TUT.wp) TUT.wp.visible = false;
  G.gm = S.gm; G.real = S.real;
  if (fromMenu) return; if (play) startGame('1p'); else goMenu();
}
function tutSetWP(q, h) { if (!q) { TUT.wp.visible = false; return; } TUT.wp.visible = true; TUT.wp.position.set(q.x, h != null ? h : TUT.site.h, q.z); }
function tutEnter(n) {
  TUT.step = n; TUT.ph = 0; TUT.sub = 0; TUT.t = 0; TUT.f = {}; tutClearRings(); tutClearTarget(); const p = G.P[0], s = TUT.site; TUT.wp.visible = false;
  if (p.shop) p.shop = null;
  if (n <= 3 && !p.foot) { spawnAt(p, s, 0, true); }
  if (n === 1) tutFoot(p, s);
  if (n === 2 && !tutInTerm(s, p) && Math.hypot(p.x - s.enter.x, p.z - s.enter.z) > 60) tutFoot(p, s);
  if (n === 2) tutSetWP(tutInTerm(s, p) && s.gate ? s.gate : s.tcen || s.enter);
  if (n === 3) {
    if (p.foot && (!p.cr || Math.hypot(p.cr.x - p.x, p.cr.z - p.z) > 140)) { const c = p.cr; if (c) { const dx = s.enter.x - c.x, dz = s.enter.z - c.z, d = Math.hypot(dx, dz) || 1; p.x = c.x + dx / d * 24; p.z = c.z + dz / d * 24; p.y = c.y; } }
    if (p.cr) tutSetWP(p.cr, p.cr.y);
  }
  if (n >= 4 && p.foot) { if (!boardable(p) && p.cr) { p.x = p.cr.x + Math.cos(p.cr.yaw) * 7; p.z = p.cr.z + Math.sin(p.cr.yaw) * 7; } board(p); }
  if (n === 4) { p.thr = 0; }
  if (n === 5) {
    const fx = Math.sin(p.yaw), fz = -Math.cos(p.yaw), y = Math.max(p.y, 120); if (p.gnd || p.y < 80) tutFly(p, p.x, y, p.z, p.yaw, 62);
    TUT.ring = 0; for (let k = 0; k < 2; k++) { const d = 300 + k * 340, rx = p.x + fx * d, rz = p.z + fz * d; TUT.rings.push(tutRing(rx, Math.max(p.y, W.ground(rx, rz, 1e4, 5) + 80), rz, p.yaw, 34)); }
  }
  if (n === 6) {
    if (p.A.c !== 1) setCraft(p, 5); refit(p, false); p.nk = Math.max(1, mxNk(p));
    if (p.gnd || p.y < 120) tutFly(p, p.x, Math.max(p.y, 170), p.z, p.yaw, 62);
    tutSpawnTarget(p, 280);
  }
  if (n === 7) {
    const a = W.nearest(p.x, p.z) || s, yaw = a.yaw; TUT.land = a;
    tutFly(p, a.x - Math.sin(yaw) * 760, a.h + 42, a.z + Math.cos(yaw) * 760, yaw, 46); p.thr = 0.4; tutSetWP({ x: a.x, z: a.z }, a.h);
  }
  tutRender();
}
function tutNext(skip) {
  if (!TUT.on || TUT.done) return; const p = G.P[0];
  if (!skip) { pop(p, '⭐ เก่งมาก!', ''); tutChime(); }
  if (TUT.step >= TUT_N) return tutFinish();
  tutEnter(TUT.step + 1);
}
function tutFinish() { TUT.done = true; tutHL(''); tutClearRings(); tutClearTarget(); TUT.wp.visible = false; $('tut').classList.add('hidden'); $('tutDone').classList.remove('hidden'); clearInput(); sfx.win(); const p = G.P[0]; burst(p.x, p.y + 5, p.z, [0xff5a7a, 0xffd54f, 0x7dff9a, 0x80d8ff], 60, 22, 2); }
function tutRender() {
  const n = TUT.step, p = G.P[0], h = p && p.A.k === 'h'; $('tutStep').textContent = '🎓 ขั้น ' + n + '/' + TUT_N;
  $('tutDots').innerHTML = TUT_STEPS.map((_, i) => '<i class="' + (i + 1 < n ? 'ok' : i + 1 === n ? 'cur' : '') + '"></i>').join('');
  $('tutBar').firstChild.style.width = ((n - 1) / TUT_N * 100 + 5) + '%'; $('tutTitle').textContent = TUT_STEPS[n - 1].t;
  let d = '';
  if (n === 1) d = TUT.ph === 0 ? 'ใช้นิ้วลาก <b>จอยสติ๊กซ้าย</b> เพื่อเดินไปรอบ ๆ' : 'ดีมาก! ทีนี้แตะ <b>⤴️ กระโดด</b> เพื่อกระโดด';
  if (n === 2) d = 'เดินตาม<b>ลำแสงสีเขียว</b>เข้าไปในอาคาร แล้วลองแตะ <b>👋 เรียกผู้โดยสาร</b> หรือเข้าร้านค้า';
  if (n === 3) d = 'เดินไปที่เครื่องบินของเรา (<b>🔑 กุญแจนักบิน</b>) แล้วแตะ <b>🔑 ขึ้นเครื่อง</b>';
  if (n === 4) d = h ? 'กด <b>⬆ ขึ้น</b> ค้างไว้ เพื่อบินขึ้นฟ้า!' : 'กด <b>⬆ เร่ง</b> ค้างไว้ แล้ว<b>ดันจอยขึ้น</b> เพื่อบินขึ้นฟ้า!';
  if (n === 5) d = 'ใช้จอยบังคับเลี้ยว บินลอด<b>ห่วงเรืองแสง</b>ข้างหน้าให้ครบ 2 ห่วง (' + TUT.ring + '/2)';
  if (n === 6) d = ['เล็งไปที่ <b>เป้าฝึกสีส้ม</b> ข้างหน้า แล้วกด <b>🔫 ยิง</b> ค้างไว้', 'เล็งเป้าไว้ รอให้ขึ้น 🎯 แล้วแตะ <b>🚀 มิสไซล์</b>', 'แตะ <b>☢️ นิวเคลียร์</b> เพื่อปล่อยระเบิดใส่เป้าฝึก!'][TUT.sub];
  if (n === 7) d = TUT.ph === 0 ? 'บินไปที่สนามบินตาม<b>ลำแสง</b> กด <b>⬇ ' + (h ? 'ลง' : 'ผ่อน') + '</b> เพื่อลดความเร็ว แล้วค่อย ๆ ลงจอด' : TUT.ph === 1 ? 'ลงจอดแล้ว! กด <b>⬇ เบรก</b> ให้เครื่องหยุดนิ่ง' : 'หยุดแล้ว! แตะ <b>🚪 ลงเครื่อง</b> เพื่อลงไปเดินเล่น';
  $('tutText').innerHTML = d;
}
function tutHL(key) {
  if (key === TUT.hl) return; TUT.hl = key; const P = PANES[0]; document.querySelectorAll('.tutHL').forEach((e) => e.classList.remove('tutHL')); if (!key) return;
  for (const k of key.split('+')) { const e = k === 'joy' ? P.joy : P.bt[k]; if (e) e.classList.add('tutHL'); }
}
function tutTick(dt) {
  if (!TUT.on) return; const p = G.P[0]; if (!p || G.state !== 'play') return;
  p.grace = Math.max(p.grace, 5); if (G.real) G.real = false;
  for (const e of EN) if (e !== TUT.tgt && e.ty < 2) e.tg = null;
  if (TUT.tgt) { const e = TUT.tgt; if (e.dead) { e.dead = 0; } e.hp = 1e6; e.tg = null; e.vx = e.vy = e.vz = 0; if (e.m) e.m.visible = false; }
  if (TUT.done || G.paused) { tutHL(''); return; }
  TUT.t += dt; const n = TUT.step, I = p.in, s = TUT.site, F = TUT.f; let hl = '', fin = false;
  if (TUT.wp.visible) { TUT.wp.userData.ring.rotation.z = G.t * 0.8; TUT.wp.scale.setScalar(1 + Math.sin(G.t * 3) * 0.08); }
  if (n === 1) {
    if (TUT.ph === 0) { hl = 'joy'; if (F.lx != null) F.wd = (F.wd || 0) + Math.hypot(p.x - F.lx, p.z - F.lz); F.lx = p.x; F.lz = p.z; if ((F.wd || 0) > 5) { TUT.ph = 1; tutRender(); tutChime(); } }
    else { hl = 'jump'; if (!p.gnd && p.vy > 1) F.jumped = 1; if (F.jumped) { F.jt = (F.jt || 0) + dt; if (F.jt > 0.5) fin = true; } }
  } else if (n === 2) {
    const u = useOf(p), inside = tutInTerm(s, p); hl = u ? 'use' : p.shop ? '' : 'joy';
    tutSetWP(inside && s.gate ? s.gate : s.enter);
    if (inside) { F.inT = (F.inT || 0) + dt; if (F.inT > 2.5) fin = true; }
    if (p.shop || p.fol.length || p.pax.length) fin = true;
    
  } else if (n === 3) {
    if (!p.foot) fin = true; else { hl = boardable(p) ? 'exit' : 'joy'; if (p.cr) tutSetWP(p.cr, p.cr.y); }
  } else if (n === 4) {
    if (p.foot) hl = boardable(p) ? 'exit' : 'joy'; else { hl = p.thr < 0.6 ? 'up' : 'up+joy'; if (!p.gnd && p.agl > 22) fin = true; }
  } else if (n === 5) {
    hl = 'joy';
    TUT.rings.forEach((q, i) => { q.m.material.color.setHex(q.ok ? 0x5dff7a : 0x35e8ff); q.g.rotateZ(dt * (q.ok ? 0.2 : 0.7)); q.g.scale.setScalar(i === TUT.ring ? 1 + Math.sin(G.t * 5) * 0.05 : 1); });
    const q = TUT.rings[TUT.ring];
    if (q && !p.foot) {
      const fx = Math.sin(q.yaw), fz = -Math.cos(q.yaw), dx = p.x - q.x, dz = p.z - q.z, d = dx * fx + dz * fz, lat = Math.hypot(dx * fz - dz * fx, p.y - q.y);
      if (q.pd != null && q.pd < 0 && d >= 0) {
        if (lat < q.r * 1.1) { q.ok = true; try { sfx.ring(TUT.ring + 3); } catch (e) {} pop(p, '⭕ ผ่านห่วงที่ ' + (TUT.ring + 1) + '!', ''); burst(q.x, q.y, q.z, [0x6ff0ff, 0xffffff, 0xffe14a], 30, 18, 1.2); TUT.ring++; tutRender(); if (TUT.ring >= TUT.rings.length) fin = true; }
        else { say(p, '⭕ เกือบแล้ว! บินเข้ากลางห่วงนะ', 1.2); }
      }
      if (!fin && TUT.rings[TUT.ring]) {
        const r = TUT.rings[TUT.ring], rd = (p.x - r.x) * Math.sin(r.yaw) + (p.z - r.z) * -Math.cos(r.yaw);
        if (rd > 45) { const gx = Math.sin(p.yaw), gz = -Math.cos(p.yaw); r.x = p.x + gx * 320; r.z = p.z + gz * 320; r.y = Math.max(p.y, W.ground(r.x, r.z, 1e4, 5) + 80, 90); r.yaw = p.yaw; r.g.position.set(r.x, r.y, r.z); r.g.rotation.y = -r.yaw; r.pd = null; }
        else r.pd = rd;
      }
      void q;
    }
  } else if (n === 6) {
    const e = TUT.tgt, sub = TUT.sub;
    if (e) {
      const fx = Math.sin(p.yaw), fz = -Math.cos(p.yaw), dx = e.x - p.x, dz = e.z - p.z, dist = Math.hypot(dx, dz), want = sub === 0 ? 220 : 300;
      if (dist > want + 170 || dist < 60 || (dx * fx + dz * fz) / (dist || 1) < 0.5) { const k = Math.min(1, dt * 1.2); e.x = lerp(e.x, p.x + fx * want, k); e.z = lerp(e.z, p.z + fz * want, k); e.y = lerp(e.y, Math.max(p.y, 70), k); }
      const dg = TUT.drone; dg.visible = true; dg.position.set(e.x, e.y + 1.5, e.z); dg.userData.ring.quaternion.copy(cams[0].quaternion); dg.userData.ring.rotateZ(G.t * 1.5); dg.scale.setScalar(1 + Math.sin(G.t * 4) * 0.06);
    }
    if (p.foot) hl = boardable(p) ? 'exit' : 'joy';
    else if (p.gnd) hl = 'up';
    else if (sub === 0) { hl = 'fire'; if (I.fire) F.fired = (F.fired || 0) + dt; if ((F.fired || 0) > 1.0) { TUT.sub = 1; tutRender(); pop(p, '🔫 ยิงเก่งมาก!', ''); tutChime(); if (e) burst(e.x, e.y, e.z, [0xffee88, 0xffb02e], 14, 12, 0.8); } }
    else if (sub === 1) {
      hl = 'mis'; if (F.mi0 == null) F.mi0 = p.mi; if (p.mi < F.mi0) F.mis = 1;
      if (F.mis) { F.mt = (F.mt || 0) + dt; if (F.mt > 2.2) { if (e) { explode(e.x, e.y, e.z, 1.6); } TUT.sub = 2; tutRender(); pop(p, '🚀 มิสไซล์โดนเป้า!', ''); tutChime(); if (e) tutPutTarget(p, 320); } }
    } else {
      hl = p.agl < 40 ? 'up' : 'nuke'; if (F.nk0 == null) F.nk0 = p.nk; if (p.nk < F.nk0) F.nkd = 1;
      if (F.nkd) { F.nt = (F.nt || 0) + dt; if (F.nt > 3.2) fin = true; }
    }
  } else if (n === 7) {
    const a = TUT.land || s;
    if (p.foot) fin = true;
    else if (!p.gnd) {
      if (TUT.ph !== 0) { TUT.ph = 0; tutRender(); } hl = 'dn'; tutSetWP({ x: a.x, z: a.z }, a.h);
      if (I.dn && p.agl < 70) p.thr = Math.min(p.thr, 0.25);
      if (p.agl < 30 && p.spd < 70 && p.vy < -4) p.vy = -4; // generous beginner assist: soft touchdown
    } else {
      TUT.wp.visible = false;
      if (p.spd > 2.5) { if (TUT.ph !== 1) { TUT.ph = 1; tutRender(); } hl = 'dn'; }
      else { if (TUT.ph !== 2) { TUT.ph = 2; tutRender(); tutChime(); } hl = 'exit'; }
    }
  }
  tutHL(hl);
  if (fin) tutNext(false);
}
