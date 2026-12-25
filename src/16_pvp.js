
// ======================= TEAM PvP (🔵 ทีมฟ้า vs 🔴 ทีมแดง / 🤝 ร่วมมือ) =======================
const TEAM_EM = ['🔵', '🔴'], TEAM_N = ['ทีมฟ้า', 'ทีมแดง'], TEAM_CSS = ['#1e88ff', '#ff3b3b'];
if (S.pvp == null) S.pvp = true; if (!Array.isArray(S.team)) S.team = [0, 1];
try { const q = JSON.parse(localStorage.getItem('skyexp') || '{}'); if (q.pvp != null) S.pvp = !!q.pvp; if (Array.isArray(q.team)) S.team = [0, 1].map((i) => (q.team[i] ? 1 : 0)); } catch (e) {}
{ const _saveS = saveS; saveS = function () { _saveS(); try { const q = JSON.parse(localStorage.getItem('skyexp') || '{}'); q.pvp = !!S.pvp; q.team = S.team.slice(0, 2); localStorage.setItem('skyexp', JSON.stringify(q)); } catch (e) {} }; }
G.pvp = true;
const defTeam = (slot) => slot % 2;
const pvpLive = () => !!G.pvp && armed() && !(typeof TUT !== 'undefined' && TUT.on);
const isPlT = (o) => !!o && o.ty == null && o.slot != null;
const tgtY = (e) => isPlT(e) ? e.y + (e.foot ? 1.2 : 1.5) : aimY(e);
function canHurtPlayer(a, v) { return !!a && !!v && a !== v && pvpLive() && !(v.dead > 0) && (a.team | 0) !== (v.team | 0); }
function pvpFoes(a) { return a ? G.P.filter((v) => canHurtPlayer(a, v)) : []; }
const lockCode = (e) => !e ? -1 : isPlT(e) ? -2 - e.slot : e.id;
function lockObj(c) { if (c == null || c === -1) return null; if (c <= -2) return G.P.find((q) => q.slot === -2 - c) || null; return EN[c] || null; }
function pvpHitR2(v, foot) { return v.foot ? (foot ? 3.2 : 5) : (foot ? 60 : 80); }
// attacker-authoritative: only the shooter's own device decides a PvP hit
function pvpHit(a, v, d, w, x, y, z) {
  if (!canHurtPlayer(a, v) || !a.local) return false;
  burst(x, y, z, [0xffffff, 0xffe070, 0xff5050], 8, 14, 0.45);
  if (v.local) { pvpApply(v, d, a.slot, w); }
  else { if (G.online) netSend({ t: 'ph', to: v.slot, d: r2(d), by: a.slot, w }); v.hp = Math.max(0, (v.hp == null ? mxHp(v) : v.hp) - d); }
  if (a.local) { sfx.hit(); pop(a, '🎯 ยิงโดน P' + (v.slot + 1) + '! -' + Math.round(d), 'r'); }
  return true;
}
function pvpApply(v, d, by, w) { // victim's own device
  const a = G.P.find((q) => q.slot === by); if (!v.local || !a || a === v || !pvpLive() || v.dead > 0 || (a.team | 0) === (v.team | 0)) return;
  if (v.grace > 6) { say(v, '🛡️ ยังมีเกราะป้องกันตอนเริ่ม', 1); return; }
  const before = v.hp; hurt(v, d, 'pvp'); if (v.hp >= before) return;
  pop(v, '💥 โดนยิง -' + Math.round(before - v.hp), 'r'); say(v, '💥 โดน P' + (by + 1) + ' ' + TEAM_EM[a.team | 0] + ' ยิง! -' + Math.round(before - v.hp), 1.2, 'bad');
  if (v.hp <= 0) { v.pvpBy = by; if (G.online) netSend({ t: 'pk', by, v: v.slot }); if (a.local) pvpCredit(a, v); }
}
function pvpCredit(a, v) { if (!a || !a.local) return; a.kills++; reward(a, 150, 15); pop(a, '🏆 จัดการผู้เล่นทีมตรงข้าม! +150', 'r'); say(a, '🏆 จัดการ P' + (v.slot + 1) + ' ' + TEAM_EM[v.team | 0] + ' ได้!', 2.2, 'ok'); }
function pvpCreditCheck(a, v) { if (v.hp <= 0 && !v.pvpCredited) { v.pvpCredited = true; pvpCredit(a, v); } }
function pvpBullet(b) { // returns true if the bullet hit an enemy-team player
  const a = G.P.find((q) => q.slot === b.own); if (!a || !pvpLive()) return false;
  for (const v of G.P) { if (v === a || v.dead > 0 || (v.team | 0) === (a.team | 0)) continue; const r2d = pvpHitR2(v, b.foot); if ((b.x - v.x) ** 2 + (b.y - v.y - (v.foot ? 1.1 : 1.5)) ** 2 + (b.z - v.z) ** 2 < r2d) { if (b.real) pvpHit(a, v, b.dmg, b.foot ? 'blaster' : 'gun', b.x, b.y, b.z); else burst(b.x, b.y, b.z, [0xffffff, 0xffe070], 4, 10, 0.35); return true; } }
  return false;
}
function pvpMissileHit(o) { const a = G.P.find((q) => q.slot === o.own); if (!a || !pvpLive()) return false; for (const v of G.P) { if (v === a || v.dead > 0 || (v.team | 0) === (a.team | 0)) continue; if (Math.hypot(o.x - v.x, o.y - v.y - 1.5, o.z - v.z) < (v.foot ? 3 : 9)) { if (o.real) pvpHit(a, v, o.bomb ? o.dmg : o.dmg, o.bomb ? 'bomb' : 'missile', o.x, o.y, o.z); return true; } } return false; }
function pvpSplash(o) { const a = G.P.find((q) => q.slot === o.own); if (!a || !a.local || !o.real) return; for (const v of pvpFoes(a)) { const d = Math.hypot(v.x - o.x, v.y - o.y, v.z - o.z); if (d < (o.bomb ? 60 : 16)) pvpHit(a, v, o.bomb ? o.dmg * 0.6 : o.dmg * 0.4, 'splash', v.x, v.y + 1, v.z); } }
function pvpNuke(x, y, z, own) { const a = G.P.find((q) => q.slot === own); if (!a || !a.local) return; let n = 0; for (const v of pvpFoes(a)) if (Math.hypot(v.x - x, v.z - z) < NUKE_R) { if (pvpHit(a, v, 9999, 'nuke', v.x, v.y + 1, v.z)) n++; } if (n) say(a, '☢️ นิวเคลียร์โดนผู้เล่นทีมตรงข้าม ' + n + ' คน!', 3, 'ok'); }
function pvpPickFoe(p, foot) { // nearest enemy-team player in front (used for aim assist / lock)
  let b = null, bs = 1e9; for (const v of pvpFoes(p)) { const dx = v.x - p.x, dz = v.z - p.z, d = Math.hypot(dx, dz); if (foot) { const a = Math.abs(wrapA(Math.atan2(dx, -dz) - p.camYaw)); if (a < 1.0 && d < 95 && d * (1 + a) < bs) { bs = d * (1 + a); b = v; } } } return b;
}
// ---- tags above other players show their team ----
function pvpTag(p) { const k = pvpLive() || (G.pvp && armed()) ? (p.team | 0) : -1; if (p.tagK === k) return; p.tagK = k; const c = p.tag.material.map.image, g = c.getContext('2d'); g.clearRect(0, 0, 128, 64); g.fillStyle = k < 0 ? SLOTCSS[p.slot] : TEAM_CSS[k]; g.beginPath(); g.roundRect(4, 6, 120, 40, 14); g.fill(); g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#fff'; g.font = '900 30px Tahoma,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText((k < 0 ? '' : TEAM_EM[k]) + 'P' + (p.slot + 1), 64, 27); p.tag.material.map.needsUpdate = true; }
function pvpHudTick() {
  if (G.P.length && G.P.some((p) => p.team == null)) assignTeams();
  for (const p of G.P) if (p.tag) pvpTag(p);
  for (const P of PANES) { const p = P.p; if (!P.d) continue; let el = P.d.querySelector('.pvpHud'); if (!el) { el = document.createElement('div'); el.className = 'pvpHud'; P.d.appendChild(el); } const show = p && G.state === 'play' && armed() && G.P.length > 1 && !(typeof TUT !== 'undefined' && TUT.on); el.style.display = show ? '' : 'none'; if (!show) continue;
    const row = (q) => '<div class="pvpR" style="border-color:' + TEAM_CSS[q.team | 0] + '"><b>' + TEAM_EM[q.team | 0] + ' P' + (q.slot + 1) + (q === p ? ' (ฉัน)' : '') + '</b> ❤️ ' + Math.ceil(Math.max(0, q.hp || 0)) + '/' + Math.round(q.local ? mxHp(q) : (q.mhp || mxHp(q))) + (q.dead > 0 ? ' 💫' : '') + '</div>';
    const html = '<div class="pvpT">' + (G.pvp ? '⚔️ ทีมฟ้า vs ทีมแดง' : '🤝 ร่วมมือกัน') + '</div>' + [p].concat(G.P.filter((q) => q !== p).sort((a, b) => a.slot - b.slot)).map(row).join(''); if (el.innerHTML !== html) el.innerHTML = html; }
}
// ---- menus ----
function pvpMenuHtml() { return '<div class="pvpBox" id="pvpMenu"><div class="gh">⚔️ สู้กันเองหรือร่วมมือกัน · Team PvP</div><div class="row pvpRule"><button class="sm" data-pvp="1">⚔️ สู้กันเอง (ทีมฟ้า vs ทีมแดง)</button><button class="sm" data-pvp="0">🤝 ร่วมมือกัน (ไม่ยิงกันเอง)</button></div><div class="row pvpTeams"><button class="sm" data-team="0">P1: <span></span></button><button class="sm" data-team="1">P2: <span></span></button></div><small class="pvpNote">ใช้กับโหมด 👫 2 คนจอเดียว และ 🌐 ออนไลน์ (โหมดรบ / ผสม) · ทีมเดียวกันยิงกันไม่เจ็บ</small></div>'; }
function pvpPaintMenus() {
  document.querySelectorAll('[data-pvp]').forEach((b) => { const on = (+b.dataset.pvp === 1) === !!S.pvp; b.classList.toggle('pvpOn', on); b.style.background = on ? (+b.dataset.pvp ? '#b3261e' : '#1f6b52') : '#33404d'; b.style.opacity = on ? 1 : 0.7; });
  document.querySelectorAll('[data-team]').forEach((b) => { const i = +b.dataset.team, t = S.team[i] | 0; b.querySelector('span').textContent = TEAM_EM[t] + ' ' + TEAM_N[t]; b.style.background = TEAM_CSS[t]; b.style.display = S.pvp ? '' : 'none'; });
  const lb = $('pvpLobby'); if (lb) { const me = NET.ros.find((q) => q.id === NET.id); lb.querySelector('[data-myteam] span').textContent = me ? TEAM_EM[me.tm == null ? defTeam(me.slot) : me.tm] + ' ' + TEAM_N[me.tm == null ? defTeam(me.slot) : me.tm] : ''; lb.querySelector('[data-myteam]').style.background = me ? TEAM_CSS[me.tm == null ? defTeam(me.slot) : me.tm] : ''; lb.querySelector('[data-lbpvp]').textContent = S.pvp ? '⚔️ สู้กันเอง (ทีมฟ้า vs ทีมแดง)' : '🤝 ร่วมมือกัน (ไม่ยิงกันเอง)'; lb.querySelector('[data-lbpvp]').style.background = S.pvp ? '#b3261e' : '#1f6b52'; lb.querySelector('[data-lbpvp]').disabled = !NET.isHost; }
}
function pvpInitUI() {
  const css = document.createElement('style'); css.textContent = '.pvpBox{margin:6px 0;padding:4px 6px;border-radius:12px;background:#0003}.pvpBox .row{display:flex;gap:6px;margin:4px 0}.pvpBox button{flex:1;font-size:12.5px;padding:8px 6px;color:#fff;border-radius:10px}.pvpNote{display:block;font-size:10.5px;opacity:.8;text-align:center}.pvpHud{position:absolute;left:6px;top:118px;z-index:4;font-size:11px;font-weight:900;color:#fff;pointer-events:none;text-shadow:0 1px 2px #000}.foot .pvpHud{top:70px}.pvpHud .pvpT{font-size:10px;opacity:.9;margin-bottom:2px}.pvpHud .pvpR{background:#0008;border-left:5px solid;border-radius:6px;padding:1px 6px;margin:2px 0;white-space:nowrap}body.split .pvpHud{top:96px;font-size:10px}'; document.head.appendChild(css);
  const panel = $('panel'); if (panel && !$('pvpMenu')) { const d = document.createElement('div'); d.innerHTML = pvpMenuHtml(); panel.appendChild(d.firstChild); }
  const lob = $('lobby'); if (lob && !$('pvpLobby')) { const d = document.createElement('div'); d.id = 'pvpLobby'; d.className = 'pvpBox'; d.innerHTML = '<button class="sm" data-lbpvp></button><div class="row"><button class="sm" data-myteam>ทีมของฉัน: <span></span> (แตะเพื่อเปลี่ยน)</button></div>'; const go = $('lbGo'); go.parentElement.insertBefore(d, go); }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-pvp],[data-team],[data-lbpvp],[data-myteam]'); if (!b) return; audioInit(); sfx.click();
    if (b.dataset.pvp != null) { S.pvp = b.dataset.pvp === '1'; }
    else if (b.dataset.team != null) { const i = +b.dataset.team; S.team[i] = S.team[i] ? 0 : 1; }
    else if (b.dataset.lbpvp != null) { if (!NET.isHost) return; S.pvp = !S.pvp; sendLobby(); }
    else { const me = NET.ros.find((q) => q.id === NET.id); if (!me) return; me.tm = (me.tm == null ? defTeam(me.slot) : me.tm) ? 0 : 1; if (NET.isHost) sendLobby(); else netSend({ t: 'tm', tm: me.tm }); renderLobby(); }
    saveS(); pvpPaintMenus(); });
  pvpPaintMenus();
}
pvpInitUI();

// ======================= TEAM BASES: capture / recapture + team defenders =======================
const fortMine = (f, p) => !!f && !!p && f.own === (G.pvp ? (p.team | 0) + 1 : 1);
const fortWant = (p) => G.pvp ? (p.team | 0) + 1 : 1;
function fortCapturable(f, p) { return !!f && armed() && f.own !== fortWant(p); }
// defender of a team-owned base: e.dtm = 0/1 team, or 2 = co-op (friendly to all players)
const isDef = (e) => !!e.f && e.f.own > 0 && e.dtm != null && e.ty > 1;
function friendlyStruct(e, slot) { if (!isDef(e)) return false; if (e.dtm === 2 || !G.pvp) return true; const p = G.P.find((q) => q.slot === slot); return !!p && (p.team | 0) === e.dtm; }
function setDefenders(f) {
  for (const e of EN) if (e.f === f && e.ty > 1) {
    if (!f.own || e.ty === 6) { if (f.own) { e.dead = 1e9; if (e.m) e.m.visible = false; } e.dtm = null; continue; }
    e.dtm = G.pvp ? f.own - 1 : 2; if (e.dead >= 1e8 || e.dead) { e.dead = 0; e.hp = ET[e.ty].hp; } e.tg = null; if (e.m) e.m.visible = true;
  }
}
function fortColors(f) { return f.own === 2 ? [0xff3b30, 0x551111] : f.own === 1 ? [0x2f8fff, 0x112a66] : [0xffa000, 0x553300]; }
function teamBaseTick() {
  if (!W) return;
  for (const f of W.forts) { const k = f.own + (G.pvp ? 10 : 0) + (armed() ? 100 : 0); if (f.pvpVis === k) continue; f.pvpVis = k; const c = f.own ? fortColors(f) : [0xffa000, 0x553300]; if (!f.own) { c[0] = 0xff3030; c[1] = 0x551111; } if (f.flM) { f.flM.material.color.setHex(c[0]); f.flM.material.emissive.setHex(c[1]); } }
  for (const e of EN) if (e.f && e.ty > 1 && e.ty !== 6) { const want = e.f.own ? (G.pvp ? e.f.own - 1 : 2) : null; if (e.dtm !== want && !(e.dead >= 1e8 && want == null)) { if (want != null && e.dead >= 1e8) { e.dead = 0; e.hp = ET[e.ty].hp; } e.dtm = want; } }
  capButtonTick();
}
// defender targeting: enemy-team players + AI enemies (jets/gunships/battleships)
function defTarget(e, range, footOnly) {
  let b = null, bd = range;
  for (const q of G.P) { if (q.dead > 0 || q.grace > 0) continue; if (!G.pvp || e.dtm === 2) continue; if ((q.team | 0) === e.dtm) continue; if (footOnly && !q.foot) continue; const d = Math.hypot(q.x - e.x, q.y - e.y, q.z - e.z); if (d < bd) { bd = d; b = q; } }
  if (!footOnly) for (const o of EN) { if (o.dead || o.ty > 1 || o === e) continue; const d = Math.hypot(o.x - e.x, o.y - e.y, o.z - e.z); if (d < bd) { bd = d; b = o; } }
  return b ? { t: b, d: bd } : null;
}
function defShot(e, tx, ty, tz, v, err, dmg, foot) { const dx = tx - e.x + (Math.random() - 0.5) * err, dy = ty - e.y + (Math.random() - 0.5) * err * 0.6, dz = tz - e.z + (Math.random() - 0.5) * err, d = Math.hypot(dx, dy, dz) || 1; const a = [r2(e.x + Math.sin(e.yaw) * (foot ? 1.2 : 8)), r2(e.y + (foot ? 1.2 : 7.6)), r2(e.z - Math.cos(e.yaw) * (foot ? 1.2 : 8)), r2(dx / d * v), r2(dy / d * v), r2(dz / d * v), dmg, (e.dtm | 0) + 1]; foeSpawn(a); if (G.online) OUT.push(a); }
function defTick(e, dt) {
  e.cd -= dt; const bot = e.ty === 5; const T = defTarget(e, bot ? 70 : 780, bot);
  if (T) { const q = T.t, a = Math.atan2(q.x - e.x, -(q.z - e.z)); e.yaw = wrapA(e.yaw + wrapA(a - e.yaw) * Math.min(1, dt * (bot ? 6 : 2.5)));
    if (bot) { if (T.d > 16) { const v = 4.4; e.x += Math.sin(a) * v * dt; e.z -= Math.cos(a) * v * dt; e.mv = true; pushOut(e, 0.6, 0.6, 1.9); } e.y = W.ground(e.x, e.z, e.y, 1); }
    if (e.cd <= 0) { if (bot) { e.cd = 1.5 + Math.random(); defShot(e, q.x, q.y + 1.2, q.z, 36, 2.6, 4, true); } else { e.bu = (e.bu || 0) + 1; e.cd = e.bu % 3 ? 0.24 : 2.6; const v = q.foot ? 70 : 300, L = T.d / v; defShot(e, q.x + (q.vx || 0) * L, q.y + 1.5 + (q.vy || 0) * L, q.z + (q.vz || 0) * L, v, q.foot ? 9 : 34, q.foot ? 4 : 5); } }
  } else if (bot) { e.mv = false; const a = G.t * 0.12 + e.seed, gx = e.hx + Math.cos(a) * 14, gz = e.hz + Math.sin(a) * 14, d = Math.hypot(gx - e.x, gz - e.z); if (d > 1) { const v = 2.4, an = Math.atan2(gx - e.x, -(gz - e.z)); e.mv = true; e.yaw = wrapA(e.yaw + wrapA(an - e.yaw) * Math.min(1, dt * 5)); e.x += Math.sin(an) * v * dt; e.z -= Math.cos(an) * v * dt; pushOut(e, 0.6, 0.6, 1.9); } e.y = W.ground(e.x, e.z, e.y, 1); }
}
// defender bullets: own = -1, df = team+1 (1 blue, 2 red, 3 co-op)
function defBulletHit(b) {
  const tm = b.df - 1;
  for (const e of EN) if (!e.dead && e.ty < 4 && hitEn(e, b.x, b.y, b.z, 2)) { burst(b.x, b.y, b.z, [0xffffff, 0xffe070, 0xff9030], 6, 13, 0.4); if (isHost()) hurtEn(e, b.dmg, -1); return true; }
  if (tm === 2 || !G.pvp) return false;
  for (const p of locals()) { if (p.dead > 0 || (p.team | 0) === tm) continue; if ((b.x - p.x) ** 2 + (b.y - p.y - 1.3) ** 2 + (b.z - p.z) ** 2 < (p.foot ? 2.4 : 42)) { burst(b.x, b.y, b.z, [0xff6050, 0xffffff], 5, 9, 0.4); hurt(p, b.dmg, 'base'); return true; } }
  return false;
}
// ---- capture button ----
function capTargetFor(p) { if (!p || !armed() || p.dead > 0 || !(p.foot || p.gnd) || p.inCabin) return null; const f = W.fortAt(p.x, p.z); if (!f || !fortCapturable(f, p)) return null; return Math.hypot(f.flag.x - p.x, f.flag.z - p.z) < f.flag.r ? f : null; }
function capButtonTick() {
  const L = locals();
  L.forEach((p, i) => { const P = PANES[i]; if (!P || !P.d) return; let b = P.d.querySelector('.capBtn'); if (!b) { b = document.createElement('button'); b.className = 'capBtn'; b.style.cssText = 'position:absolute;left:50%;bottom:150px;transform:translateX(-50%);z-index:6;font:900 17px Tahoma,sans-serif;color:#fff;border:3px solid #fff;border-radius:16px;padding:10px 18px;background:linear-gradient(180deg,#ffb62e,#e07b00);box-shadow:0 4px 0 #9a5200;pointer-events:auto;touch-action:none'; b.innerHTML = '<span></span><i style="display:block;height:6px;background:#fff4;border-radius:3px;margin-top:4px;overflow:hidden"><u style="display:block;height:100%;width:0;background:#fff"></u></i>'; const on = (ev) => { ev.preventDefault(); ev.stopPropagation(); p.capHold = true; }; const off = () => { p.capHold = false; }; b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('pointerleave', off); P.d.appendChild(b); }
    const f = G.state === 'play' && !(typeof TUT !== 'undefined' && TUT.on) ? capTargetFor(p) : null; b.style.display = f ? '' : 'none'; if (!f) { p.capHold = false; return; }
    const txt = f.own ? '🚩 ชิงฐานคืน' : '🚩 ยึดฐาน'; if (b.firstChild.textContent !== txt) b.firstChild.textContent = txt; b.querySelector('u').style.width = Math.round(clamp(p.cap || 0, 0, 1) * 100) + '%'; b.style.background = G.pvp && (p.team | 0) === 1 ? 'linear-gradient(180deg,#ff6b6b,#c62828)' : 'linear-gradient(180deg,#4fb4ff,#1565c0)';
  });
}

// ---- hooks: teams at start, HUD, frame ----
function assignTeams() {
  G.pvp = S.pvp !== false;
  for (const p of G.P) {
    if (G.online) { const r = NET.ros.find((q) => q.slot === p.slot); p.team = r && r.tm != null ? (r.tm ? 1 : 0) : defTeam(p.slot); }
    else if (G.mode === '2p') p.team = S.team[p.seat | 0] ? 1 : 0;
    else p.team = 0;
    p.pvpCredited = false; p.tagK = null;
  }
  for (const f of (W ? W.forts : [])) f.pvpVis = null;
}
{ const _sg = startGame; startGame = function (mode) { _sg(mode); assignTeams(); }; }
{ const _sr = syncRoster; syncRoster = function () { _sr(); for (const p of G.P) { const r = NET.ros.find((q) => q.slot === p.slot); if (r && r.tm != null && G.online) p.team = r.tm ? 1 : 0; } }; }
{ const _hud = hud; hud = function (P, p) { P.p = p; _hud(P, p); }; }
{ const _rl = renderLobby; renderLobby = function () { _rl(); pvpPaintMenus(); for (const d of $('lbRos').children) { } const rows = $('lbRos').children, rs = NET.ros.slice().sort((a, b) => a.slot - b.slot); rs.forEach((r, i) => { if (rows[i]) { const t = r.tm == null ? defTeam(r.slot) : r.tm; rows[i].textContent = TEAM_EM[t] + ' ' + rows[i].textContent; } }); }; }
{ const _rm = renderMenu; renderMenu = function () { _rm(); pvpPaintMenus(); }; }
