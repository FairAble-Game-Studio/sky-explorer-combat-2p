
// ======================= NETWORK (Supabase Realtime Broadcast) =======================
const SB_HOST = 'gnekmucmrbhgroogcask.supabase.co', SB_KEY = 'sb_publishable_rz5UJIdh7vr_IALCYRppHQ_Bpcrj27j';
const NET = { ws: null, code: null, id: 'c' + Math.random().toString(36).slice(2, 10), isHost: false, joined: false, ref: 0, joinRef: null, hb: null, ros: [], status: 'off', retry: 0, want: false, wd: null, lastRx: 0, slot: 0, cb: null, helloT: null, lobT: null, sendA: 0, worldA: 0, joinAt: 0, started: false, sid: 0, dirty: false, inbox: [], he: 0, hostId: '', away: [], seen: {}, rj: null, dup: false, tickAt: 0, hidAt: 0 };
const CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no O/0/I/1/L
function genCode() { let s = ''; for (let i = 0; i < 4; i++) s += CHARS[Math.floor(Math.random() * CHARS.length)]; return s; }
const topic = () => 'realtime:skyexp-' + NET.code;
function dot(s) { NET.status = s; $('netDot').className = 'dot ' + (s === 'ok' ? 'ok' : s === 'bad' ? 'bad' : ''); }
function netConnect(cb) {
  NET.want = true; try { if (NET.ws) { NET.ws.onclose = null; NET.ws.close(); } } catch (e) {} clearInterval(NET.hb); NET.joined = false; dot('wait'); let ws;
  try { ws = new WebSocket('wss://' + SB_HOST + '/realtime/v1/websocket?apikey=' + SB_KEY + '&vsn=1.0.0'); } catch (e) { dot('bad'); return; } NET.ws = ws;
  if (cb) NET.cb = cb;
  ws.onopen = () => { NET.retry = 0; NET.lastRx = Date.now(); NET.hb = setInterval(() => { if (ws.readyState === 1) ws.send(JSON.stringify({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(++NET.ref) })); }, 8000); netJoin(); };
  ws.onmessage = (ev) => { NET.lastRx = Date.now(); let m; try { m = JSON.parse(ev.data); } catch (e) { return; } if (m.event === 'phx_reply' && m.ref === NET.joinRef) { if (m.payload && m.payload.status === 'ok') { NET.joined = true; dot('ok'); freshSeen(); const c = NET.cb; NET.cb = null; if (c) c(); else rejoined(); } else { dot('bad'); setTimeout(() => { if (NET.want && !NET.joined) netJoin(); }, 1500); } return; } if (m.event === 'broadcast' && m.payload && m.payload.payload) NET.inbox.push([performance.now(), m.payload.payload]); if (document.hidden || G.state !== 'play') drain(); };
  ws.onclose = () => { if (NET.ws !== ws) return; clearInterval(NET.hb); NET.joined = false; if (!NET.want) return; dot('bad'); NET.retry++; setTimeout(() => { if (NET.want && NET.ws === ws) netConnect(null); }, Math.min(4000, 600 * NET.retry)); };
  ws.onerror = () => {};
  if (!NET.wd) NET.wd = setInterval(() => { if (!NET.want) return; const w = NET.ws; if (!w || w.readyState === 3) { netConnect(null); return; } if (w.readyState === 1 && Date.now() - NET.lastRx > 20000) { try { w.close(); } catch (e) {} return; } if (w.readyState === 1 && !NET.joined && Date.now() - NET.joinAt > 8000) netJoin(); }, 3000);
}
function netJoin() { const ws = NET.ws; if (!ws || ws.readyState !== 1) return; NET.joinRef = String(++NET.ref); NET.joinAt = Date.now(); ws.send(JSON.stringify({ topic: topic(), event: 'phx_join', payload: { config: { broadcast: { self: false, ack: false }, presence: { key: NET.id } } }, ref: NET.joinRef, join_ref: NET.joinRef })); }
function netSend(m) { const ws = NET.ws; if (!ws || ws.readyState !== 1 || !NET.joined) return false; m.from = NET.id; ws.send(JSON.stringify({ topic: topic(), event: 'broadcast', payload: { type: 'broadcast', event: 'msg', payload: m }, ref: String(++NET.ref) })); return true; }
function rejoined() { if (!NET.code) return; if (NET.isHost) { sendLobby(); if (NET.started) sendStart(); } else hello(); }
const freshSeen = () => { const n = Date.now(); for (const r of NET.ros) NET.seen[r.id] = n; NET.tickAt = n; };
// back from a locked screen or a lost signal: the old socket is often dead while still looking open, so make a new one
const wake = (force) => { if (NET.offline && G.state === 'menu') { NET.offline = false; startRejoin(); return; } if (!NET.want || !NET.code) return; const w = NET.ws; if (!w || w.readyState > 1 || (force && Date.now() - (NET.wakeAt || 0) > 1500)) { NET.wakeAt = Date.now(); freshSeen(); netConnect(null); } else if (NET.joined) rejoined(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { NET.hidAt = Date.now(); saveRJ(); } else wake(NET.hidAt && Date.now() - NET.hidAt > 6000); });
window.addEventListener('pageshow', (e) => wake(e.persisted)); window.addEventListener('online', () => wake(true)); window.addEventListener('pagehide', () => { if (NET.want && NET.code && NET.slot >= 0 && !NET.rj) { saveRJ(); netSend({ t: 'bye', tmp: 1 }); } });
function netClose() { NET.want = false; clearInterval(NET.hb); clearInterval(NET.helloT); clearInterval(NET.lobT); try { if (NET.ws) { NET.ws.onclose = null; NET.ws.close(); } } catch (e) {} NET.ws = null; NET.joined = false; NET.code = null; NET.ros = []; NET.isHost = false; NET.started = false; NET.inbox = []; NET.sid = 0; NET.he = 0; NET.hostId = ''; NET.away = []; NET.seen = {}; NET.slot = -1; NET.rj = null; NET.cb = null; }
const ci = (v, n) => clamp(v | 0, 0, n - 1);
function hello() { netSend({ t: 'hello', ac: S.ac[0], pl: S.pl[0], rj: NET.rj ? 1 : 0, wh: NET.rj && NET.rj.wasHost ? 1 : 0 }); }
function sendLobby() { const g = NET.started; netSend({ t: 'lobby', he: NET.he, ros: NET.ros, aw: NET.away, map: g ? G.map : S.map, gm: g ? G.gm : S.gm, real: g ? G.real : S.real, st: g, pvp: S.pvp ? 1 : 0 }); }
function sendStart() { netSend({ t: 'start', he: NET.he, sid: NET.sid, ros: NET.ros, aw: NET.away, map: G.map, gm: G.gm, real: G.real, pvp: S.pvp ? 1 : 0, w: worldMsg(), pk: SPARE.map((q, i) => q.ch ? [i, q.ac, r2(q.x), r2(q.y), r2(q.z), r3(q.yaw)] : null).filter(Boolean) }); }
function worldDirty() { NET.dirty = true; }
function makeRoom() {
  netClose(); G.online = true; G.mode = 'online'; NET.isHost = true; NET.he = 1; NET.hostId = NET.id; NET.code = genCode(); NET.slot = 0; NET.ros = [{ id: NET.id, slot: 0, ac: S.ac[0], pl: S.pl[0] }]; openLobby(''); netConnect(sendLobby); saveRJ();
}
function joinRoom(code) {
  code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4); if (code.length !== 4) { $('joinErr').textContent = 'ใส่รหัสให้ครบ 4 ตัวนะ'; return; }
  netClose(); const o = loadRJ(); if (o && o.code === code && !NET.dup) NET.id = o.clientId; G.online = true; G.mode = 'online'; NET.isHost = false; NET.code = code; openLobby('กำลังเข้าห้อง...'); let n = 0; netConnect(hello); NET.helloT = setInterval(() => { if (NET.slot >= 0) { clearInterval(NET.helloT); return; } n++; if (NET.joined) hello(); if (n === 5) $('lbMsg').textContent = 'ยังไม่เจอห้องนี้ ลองเช็กรหัสอีกครั้งนะ'; }, 1500);
}
// ---- rejoin: the last room is remembered on this device for 2 hours ----
const RJK = 'skyexp_rejoin_v1', RJ_MS = 2 * 3600e3;
function loadRJ() { try { const o = JSON.parse(localStorage.getItem(RJK) || 'null'), age = o ? Date.now() - Number(o.savedAt) : -1; if (o && /^[A-Z0-9]{4}$/.test(o.code) && typeof o.clientId === 'string' && /^\w{3,24}$/.test(o.clientId) && age > -60000 && age < RJ_MS) return o; if (o) localStorage.removeItem(RJK); } catch (e) {} return null; }
function putRJ(o) { try { localStorage.setItem(RJK, JSON.stringify(o)); } catch (e) {} }
function saveRJ() { if (!NET.want || !NET.code || NET.slot < 0 || NET.rj) return; putRJ({ code: NET.code, clientId: NET.id, ac: S.ac[0], pl: S.pl[0], wasHost: NET.isHost, savedAt: Date.now(), auto: true, map: G.state === 'play' ? G.map : S.map, gm: G.state === 'play' ? G.gm : S.gm, st: snapMe() }); }
function clearRJ() { if (NET.dup) return; try { localStorage.removeItem(RJK); } catch (e) {} }
function renderRJ(msg) { const o = NET.dup ? null : loadRJ(); $('rjRow').classList.toggle('hidden', !o); if (o) $('rjBtn').textContent = '🔄 กลับเข้าห้องเดิม ' + o.code; if (msg != null) $('rjMsg').textContent = msg; $('rjMsg').classList.toggle('hidden', !$('rjMsg').textContent); }
function startRejoin() {
  const o = loadRJ(); if (!o) { renderRJ(''); return; } netClose(); NET.offline = false; NET.id = o.clientId; S.ac[0] = ci(o.ac, AIR.length); S.pl[0] = ci(o.pl, PIL.length); G.online = true; G.mode = 'online'; NET.code = o.code; NET.rj = { code: o.code, wasHost: !!o.wasHost, t0: Date.now(), at: 0, ext: 0, peers: {} }; if (BC) BC.postMessage({ q: 'claim', id: NET.id, tab: TAB });
  $('rjMsg').textContent = ''; $('rjCode').textContent = o.code; show('rjOv'); netConnect(() => { if (NET.rj) NET.rj.at = Date.now(); hello(); });
  NET.helloT = setInterval(() => { const r = NET.rj; if (!r) { clearInterval(NET.helloT); return; } const n = Date.now(); if (NET.joined) { if (!r.at) r.at = n; hello(); } if (r.at && n - r.at > 5000 + r.ext) { const c = Object.keys(r.peers).map((id) => ({ id, wh: r.peers[id] })); if (c.length) { c.push({ id: NET.id, wh: r.wasHost ? 1 : 0 }); c.sort((a, b) => b.wh - a.wh || (a.id < b.id ? -1 : 1)); if (c[0].id === NET.id) { reopenRoom(); return; } if (!r.ext) { r.ext = 5000; return; } } else { const o = loadRJ(); if (o && o.st) { reopenRoom(true); return; } } endRejoin('ห้อง ' + r.code + ' ปิดไปแล้ว'); } else if (!r.at && n - r.t0 > 12000) { endRejoin('📶 ยังต่ออินเทอร์เน็ตไม่ได้ ลองกดกลับเข้าห้องอีกครั้งนะ'); NET.offline = true; } }, 700);
}
// everybody dropped at once: the returning players agree on one of them to reopen the same room
function reopenRoom(lone) { clearInterval(NET.helloT); NET.rj = null; NET.isHost = true; NET.he = lone ? 0 : 1; NET.hostId = NET.id; NET.slot = 0; NET.ros = [{ id: NET.id, slot: 0, ac: S.ac[0], pl: S.pl[0] }]; const o = loadRJ(); if (o && o.map != null) { S.map = ci(o.map, MAPS.length); S.gm = ci(o.gm, 3); } if (o && o.st) { NET.sid = Math.floor(Math.random() * 1e9); NET.started = true; G.gm = S.gm; G.real = S.real; startGame('online'); restore(o.st); sendStart(); } else openLobby(''); saveRJ(); sendLobby(); }
function endRejoin(msg) { goMenu(true); renderRJ(msg); }
function cancelRejoin() { const o = loadRJ(); if (o) { o.auto = false; putRJ(o); } endRejoin(''); }
// two tabs on one device must not share a seat: a visible tab keeps it, a sleeping one hands it over
const TAB = Math.random().toString(36).slice(2), BC = 'BroadcastChannel' in window ? new BroadcastChannel('skyexp') : null; let bcBusy = false;
if (BC) BC.onmessage = (e) => { const d = e.data || {}; if (d.q === 'who' && NET.want && NET.code && NET.id === d.id && !document.hidden) BC.postMessage({ q: 'here', to: d.tab }); if (d.q === 'here' && d.to === TAB) bcBusy = true; if (d.q === 'claim' && d.tab !== TAB && NET.want && NET.id === d.id) { NET.slot = -1; goMenu(true); } };
function bootRejoin(urlCode) { const o = loadRJ(); if (!o) return; if (urlCode && urlCode !== o.code) { renderRJ(''); return; } if (o.auto === false && !urlCode) { renderRJ(''); return; } $('rjCode').textContent = o.code; show('rjOv'); if (BC) BC.postMessage({ q: 'who', id: o.clientId, tab: TAB }); setTimeout(() => { if (NET.want || G.state !== 'menu' || $('rjOv').classList.contains('hidden')) return; if (bcBusy) { NET.dup = true; show(urlCode ? 'joinOv' : null); return; } startRejoin(); }, 250); }
// ---- who is still here: drop silent players (their seat is kept), replace a silent host ----
setInterval(() => {
  if (!NET.want || !NET.code || NET.rj) return; const n = Date.now(); saveRJ(); if (n - NET.tickAt > 6000) freshSeen(); NET.tickAt = n; if (!NET.joined || NET.slot < 0) return;
  if (NET.isHost) { for (const r of NET.ros.slice()) if (r.id !== NET.id && n - (NET.seen[r.id] || 0) > 10000) dropPlayer(r.id, true); sendLobby(); }
  else { netSend({ t: 'hi' }); if (NET.hostId && n - (NET.seen[NET.hostId] || 0) > 8000) dropPlayer(NET.hostId, true); }
}, 2000);
function tell(m, c) { const p = locals()[0]; if (p && G.state === 'play') say(p, m, 2.4, c); }
function setRos(r) { NET.ros = (r || []).slice(0, 4).map((q) => ({ id: String(q.id), slot: ci(q.slot, 4), ac: ci(q.ac, AIR.length), pl: ci(q.pl, PIL.length), tm: q.tm == null ? ci(q.slot, 4) % 2 : (q.tm ? 1 : 0) })); const me = NET.ros.find((q) => q.id === NET.id); NET.slot = me ? me.slot : -1; }
function dropPlayer(id, keep) {
  const r = NET.ros.find((q) => q.id === id); NET.away = NET.away.filter((q) => q.id !== id); if (r) { if (keep) { NET.away.push({ id, slot: r.slot, ac: r.ac, pl: r.pl }); NET.away = NET.away.slice(-8); tell('📴 P' + (r.slot + 1) + ' หลุดไป เก็บที่ไว้ให้แล้ว'); } NET.ros = NET.ros.filter((q) => q.id !== id); }
  if (id === NET.hostId && !NET.isHost && NET.slot >= 0 && NET.ros.length) { const n = Date.now(), c = NET.ros.filter((q) => q.id === NET.id || n - (NET.seen[q.id] || 0) < 7000).sort((a, b) => a.slot - b.slot)[0]; if (c && c.id === NET.id) { NET.isHost = true; NET.he++; NET.hostId = NET.id; for (const e of EN) { e.tg = null; if (e.dead && e.dead < 1e8) e.dead = Math.min(e.dead, 20); } tell('👑 คุณเป็นเจ้าของห้องแล้ว'); } else if (c) { NET.hostId = c.id; NET.seen[c.id] = n; } }
  if (G.state === 'play') syncRoster(); else if (G.state === 'lobby') renderLobby(); if (NET.isHost) sendLobby();
}
const num = (a, n) => Array.isArray(a) && a.length >= n && a.slice(0, n).every(Number.isFinite);
function onMsg(m, at) {
  if (!m || m.from === NET.id || !NET.code) return; const t = m.t; NET.seen[m.from] = Date.now();
  if (t === 'lobby' || t === 'start' || t === 'w') { // only one host counts: the newest one (higher he)
    const he = m.he | 0, older = he < NET.he || (he === NET.he && NET.hostId && NET.hostId !== m.from && NET.hostId < m.from); if (older) { if (NET.isHost && Date.now() - (NET.fixA || 0) > 700) { NET.fixA = Date.now(); sendLobby(); } return; }
    if (NET.isHost) { NET.isHost = false; NET.dirty = false; } NET.he = he; NET.hostId = m.from; if (Array.isArray(m.aw)) NET.away = m.aw.slice(-8).map((a) => ({ id: String(a.id), slot: ci(a.slot, 4), ac: ci(a.ac, AIR.length), pl: ci(a.pl, PIL.length) }));
  }
  if (NET.rj && t === 'hello' && m.rj) { NET.rj.peers[m.from] = m.wh ? 1 : 0; return; }
  if (G.state === 'play') {
    const rp = () => G.P.find((q) => !q.local && q.slot === m.s);
    if (t === 's') { const p = rp(); if (p && num(m.a, 10)) rxState(p, m, at); return; }
    if (t === 'e' && !NET.isHost && Array.isArray(m.l)) { for (const a of m.l) { if (!num(a, 9)) continue; const e = EN[a[0]]; if (!e || e.dead) continue; if (e.nx == null || Math.hypot(e.x - a[1], e.z - a[3]) > 220) { e.x = a[1]; e.y = a[2]; e.z = a[3]; e.yaw = a[7]; } e.nx = a[1]; e.ny = a[2]; e.nz = a[3]; e.vx = a[4]; e.vy = a[5]; e.vz = a[6]; e.nyaw = a[7]; e.nr = a[8]; e.mv = Math.hypot(a[4], a[6]) > 0.5; } return; }
    if (t === 'es' && Array.isArray(m.a)) { for (const a of m.a.slice(0, 40)) if (num(a, 7)) foeSpawn(a); return; }
    if (t === 'em' && num(m.a, 7)) { const a = m.a; addMs({ own: -1, ps: a[0], x: a[1], y: a[2], z: a[3], vx: a[4], vy: a[5], vz: a[6] }); return; }
    if (t === 'hit' && NET.isHost) { const e = EN[m.id]; if (e && Number.isFinite(m.d)) hurtEn(e, clamp(m.d, 0, 600), ci(m.s, 4)); return; }
    if (t === 'kill') { const e = EN[m.id]; if (e) onKill(e, m.by, m.nk); return; }
    if (t === 'mi' && num(m.o, 11)) { const o = m.o; if (G.P.some((q) => q.slot === o[0])) launch({ s: o[0], tg: o[1], b: o[2], x: o[3], y: o[4], z: o[5], vx: o[6], vy: o[7], vz: o[8] }, false, o[9], o[10]); return; }
    if (t === 'nk' && num(m.o, 7)) { nukeGo(m.o); return; }
    if (t === 'boom' && num([m.x, m.y, m.z, m.k], 4)) { explode(m.x, m.y, m.z, clamp(m.k, 0.3, 4)); return; }
    if (t === 'ph') { const v = locals()[0]; if (v && m.to === v.slot && Number.isFinite(m.d)) pvpApply(v, clamp(m.d, 0, 99999), ci(m.by, 4), m.w); return; }
    if (t === 'pk') { const a = locals()[0], v = G.P.find((q) => q.slot === m.v); if (a && a.slot === m.by && v) pvpCredit(a, v); return; }
    if (t === 'fl') { const p = rp(); if (p) { p.fla = 1.6; for (let i = 0; i < 10; i++) part(p.x, p.y, p.z, (Math.random() - 0.5) * 40, -8, (Math.random() - 0.5) * 40, 0xffd080, 1.6, 5); } return; }
    if (t === 'pk' && num(m.v, 5)) { setSpare(m.i | 0, m.v, false); return; }
    if (t === 'tk' && NET.isHost) { takePax(m.i | 0, clamp(m.n | 0, 0, 24)); return; }
    if (t === 'cap' && NET.isHost) { capture(m.i | 0, ci(m.s, 4)); return; }
    if (t === 'capd') { onCapture(m.i | 0, m.by); return; }
    if (t === 'wvq' && NET.isHost) { if (waveHeld()) launchWave(true); return; }
    if (t === 'wv' && !NET.isHost) { const nw = clamp(m.w | 0, 1, 9999); if (nw > (G.wave || 1)) { G.wave = nw; G.waveT = 0; waveAnnounce(); } return; }
  }
  if (t === 'tm' && NET.isHost) { const r = NET.ros.find((q) => q.id === m.from); if (r) { r.tm = m.tm ? 1 : 0; sendLobby(); if (G.state === 'lobby') renderLobby(); } return; }
  if (NET.isHost) {
    if (t === 'hello' || t === 'pk0') {
      let r = NET.ros.find((q) => q.id === m.from), back = null; if (!r) { if (t === 'pk0') return; if (NET.ros.length >= 4) { netSend({ t: 'full', to: m.from }); return; } const used = (s) => NET.ros.some((q) => q.slot === s), held = (s) => NET.away.some((q) => q.slot === s); back = NET.away.find((q) => q.id === m.from) || null; let s = back && !used(back.slot) ? back.slot : [0, 1, 2, 3].find((k) => !used(k) && !held(k)); if (s == null) s = [0, 1, 2, 3].find((k) => !used(k)); NET.away = NET.away.filter((q) => q.id !== m.from && q.slot !== s); r = { id: m.from, slot: s, ac: 0, pl: 0 }; NET.ros.push(r); sfx.chime(); }
      r.ac = ci(m.ac, AIR.length); r.pl = ci(m.pl, PIL.length); if (G.state === 'lobby') renderLobby(); sendLobby(); if (NET.started) { syncRoster(); if (back || (m.rj && t === 'hello' && Date.now() - (r.toldA || 0) > 9000)) { r.toldA = Date.now(); tell('🔄 P' + (r.slot + 1) + ' กลับมาแล้ว!', 'ok'); } sendStart(); } return; }
  } else {
    if (t === 'lobby') { setRos(m.ros); S.map = ci(m.map, MAPS.length); S.gm = ci(m.gm, 3); if (G.state !== 'play') G.real = !!m.real; if (m.pvp != null) S.pvp = !!m.pvp; $('lbMsg').textContent = NET.slot < 0 ? 'กำลังเข้าห้อง...' : ''; if (NET.rj && NET.slot >= 0 && !m.st) { NET.rj = null; openLobby(''); saveRJ(); } else if (G.state !== 'play' && NET.slot >= 0 && m.st && Date.now() - (NET.askA || 0) > 1500) { NET.askA = Date.now(); hello(); } if (G.state === 'lobby') { renderLobby(); preview(); } else if (G.state === 'play') { if (!m.st) backToLobby(); else syncRoster(); } if (NET.slot < 0) hello(); return; }
    if (t === 'start') { setRos(m.ros); if (NET.slot < 0) return; if (G.state === 'play' && NET.sid === m.sid) { syncRoster(); return; } const back = NET.rj ? loadRJ() : null; NET.sid = m.sid; NET.started = true; S.map = ci(m.map, MAPS.length); G.gm = S.gm = ci(m.gm, 3); G.real = !!m.real; if (m.pvp != null) S.pvp = !!m.pvp; NET.rj = null; startGame('online'); applyWorld(m.w); if (Array.isArray(m.pk)) for (const q of m.pk) if (num(q, 6)) setSpare(q[0], q.slice(1), false); if (back) restore(back.st); saveRJ(); return; }
    if (t === 'w' && G.state === 'play') { if (m.sid !== NET.sid) return; applyWorld(m.w); return; }
    if (t === 'full' && m.to === NET.id) { if (NET.rj) { endRejoin('ห้อง ' + NET.code + ' เต็มแล้ว (4 คน)'); return; } clearInterval(NET.helloT); $('lbMsg').textContent = 'ห้องเต็มแล้ว (4 คน)'; return; }
  }
  if (t === 'bye') dropPlayer(m.from, !!m.tmp);
}
function worldMsg() { return { gm: G.gm, g: G.grp.map((q) => [q.n, q.d]), f: W.forts.map((f) => f.own), wv: G.wave || 1, wt: Math.max(0, Math.round((G.waveT || 0) * 10) / 10), a: EN.map((e) => e.dead ? 0 : 1).join('') }; }
function applyWorld(w) { if (!w || !W) return; const gm = ci(w.gm, 3); if (gm !== G.gm) setGm(gm); if (Array.isArray(w.g)) w.g.forEach((a, i) => { if (!num(a, 2) || i >= W.sites.length) return; const o = G.grp[i]; if (o && G.hold[i] > G.t && a[0] > o.n) return; G.grp[i] = { n: clamp(a[0] | 0, 0, 24), d: ci(a[1], W.sites.length), w: 0 }; }); if (Array.isArray(w.f)) w.f.forEach((v, i) => { const f = W.forts[i]; if (f) f.own = clamp(v | 0, 0, 2); }); if (w.wv != null && !NET.isHost) { const nw = clamp(w.wv | 0, 1, 9999); if (nw > (G.wave || 1)) { G.wave = nw; G.waveT = 0; waveAnnounce(); } else if (nw < (G.wave || 1)) G.wave = nw; } if (w.wt != null && !NET.isHost) { if (w.wt > 0 && !(G.waveT > 0)) G.waveT = w.wt; else if (!(w.wt > 0)) G.waveT = 0; else G.waveT = w.wt; } if (typeof w.a === 'string') for (let i = 0; i < EN.length; i++) { const e = EN[i], on = w.a[i] === '1'; if (on && e.dead) { e.dead = 0; e.hp = ET[e.ty].hp; e.nx = null; if (e.ty > 1) { e.x = e.hx; e.y = e.hy; e.z = e.hz; } } else if (!on && !e.dead) { e.dead = 60; if (e.m) e.m.visible = false; } } }
// ---- state snapshots: 15 Hz, only my own player; nobody else ever moves me ----
const r2 = (v) => Math.round(v * 100) / 100, r3 = (v) => Math.round(v * 1000) / 1000;
function sendState(p) { const m = { t: 's', s: p.slot, ts: Math.round(performance.now()), m: p.foot ? 1 : 0, ac: p.ac, a: [r2(p.x), r2(p.y), r2(p.z), r2(p.vx), r2(p.vy), r2(p.vz), r3(p.yaw), r3(p.pitch), r3(p.roll), r2(p.thr)], g: p.gnd ? 1 : 0, d: p.dead > 0 ? 1 : 0, f: p.shoot ? 1 : 0, sc: p.score, k: p.kills, px: p.pax, fo: p.fol, l: lockCode(p.lock), hp: Math.round(p.hp), mh: Math.round(mxHp(p)), tm: p.team | 0, v: [p.sv.paint, p.sv.trail, p.sv.crown, p.sv.jet, p.in.boost ? 1 : 0], n: TAB }; if (p.foot && p.cr) m.c = [r2(p.cr.x), r2(p.cr.y), r2(p.cr.z), r3(p.cr.yaw)]; netSend(m); }
function rxState(p, m, at) {
  if (p.nonce !== m.n) { p.nonce = m.n; p.snaps.length = 0; p.off = null; p.seen = false; } const foot = !!m.m, ac = ci(m.ac, AIR.length); if (ac !== p.ac) setCraft(p, ac); const s = { t: Number(m.ts) || 0, a: m.a, g: m.g, d: m.d, m: foot }, off = at - s.t; if (p.off == null || off < p.off || Math.abs(off - p.off) > 3000) p.off = off; else p.off += (off - p.off) * 0.004; const L = p.snaps[p.snaps.length - 1]; if (L && s.t <= L.t) { if (L.t - s.t > 5000) p.snaps.length = 0; else return; } if (L && L.m !== foot) p.snaps.length = 0; p.snaps.push(s); if (p.snaps.length > 24) p.snaps.shift();
  if (p.foot !== foot) { p.foot = foot; p.seen = false; p.tr = []; } p.cr = foot && num(m.c, 4) ? { x: m.c[0], y: m.c[1], z: m.c[2], yaw: m.c[3] } : foot ? p.cr || { x: m.a[0], y: m.a[1], z: m.a[2], yaw: 0 } : null; p.score = m.sc | 0; p.kills = m.k | 0; p.pax = Array.isArray(m.px) ? m.px.slice(0, 24) : []; p.fol = Array.isArray(m.fo) ? m.fo.slice(0, 24) : []; p.shoot = m.f; p.lock = lockObj(m.l); if (Number.isFinite(m.hp)) p.hp = m.hp; if (Number.isFinite(m.mh)) p.mhp = m.mh; if (m.tm != null) p.team = m.tm ? 1 : 0; if (num(m.v, 5)) { const v = m.v; if (v[0] !== p.sv.paint || v[2] !== p.sv.crown || v[3] !== p.sv.jet) { p.sv.paint = ci(v[0], 6); p.sv.crown = v[2]; p.sv.jet = v[3]; paintP(p); } p.sv.trail = v[1]; p.in.boost = v[4]; }
}
function remoteStep(p, dt) {
  const Q = p.snaps; if (p.fla > 0) p.fla -= dt; if (!Q.length) return; const rt = performance.now() - p.off - 120; let i = Q.length - 1; while (i > 0 && Q[i].t > rt) i--; const a = Q[i], b = Q[i + 1], A = a.a; let x, y, z, yaw, pi, ro;
  if (b && rt >= a.t) { const D = (b.t - a.t) / 1000, u = clamp((rt - a.t) / (b.t - a.t), 0, 1), B = b.a, h = (k) => { const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * A[k] + (u3 - 2 * u2 + u) * D * A[k + 3] + (-2 * u3 + 3 * u2) * B[k] + (u3 - u2) * D * B[k + 3]; }; if (D > 1.2) { x = lerp(A[0], B[0], u); y = lerp(A[1], B[1], u); z = lerp(A[2], B[2], u); } else { x = h(0); y = h(1); z = h(2); } yaw = A[6] + wrapA(B[6] - A[6]) * u; pi = lerp(A[7], B[7], u); ro = A[8] + wrapA(B[8] - A[8]) * u; p.thr = B[9]; p.vx = lerp(A[3], B[3], u); p.vy = lerp(A[4], B[4], u); p.vz = lerp(A[5], B[5], u); }
  else { const e = clamp((rt - a.t) / 1000, 0, 0.35), q = e - e * e; x = A[0] + A[3] * q; y = A[1] + A[4] * q; z = A[2] + A[5] * q; yaw = A[6]; pi = A[7]; ro = A[8]; p.thr = A[9]; p.vx = A[3]; p.vy = A[4]; p.vz = A[5]; }
  const far = Math.hypot(x - p.x, y - p.y, z - p.z) > (p.foot ? 25 : 110), k = far || !p.seen ? 1 : 1 - Math.exp(-dt * 24); p.seen = true; p.x = lerp(p.x, x, k); p.y = lerp(p.y, y, k); p.z = lerp(p.z, z, k); p.yaw = wrapA(p.yaw + wrapA(yaw - p.yaw) * k); p.pitch = lerp(p.pitch, pi, k); p.roll = wrapA(p.roll + wrapA(ro - p.roll) * k); p.spd = Math.hypot(p.vx, p.vz); const Z = Q[Q.length - 1]; p.gnd = !!Z.g; p.dead = Z.d ? 1 : 0; p.rpm = p.foot ? 0 : Math.min(1, p.rpm + dt);
  if (p.foot) { const L = p.tr[p.tr.length - 1]; if (!L || Math.hypot(L[0] - p.x, L[2] - p.z) > 0.5) { p.tr.push([p.x, p.y, p.z, p.yaw]); if (p.tr.length > 80) p.tr.shift(); } }
  p.gunT -= dt; if (p.shoot && p.gunT <= 0 && armed() && !p.dead) { p.gunT = p.foot ? 0.14 : 0.09; if (p.foot) { const dx = Math.sin(p.yaw), dz = -Math.cos(p.yaw); shot(p.x + dx * 1.1, p.y + 1.15, p.z + dz * 1.1, dx * 130, 2, dz * 130, p.slot, 1, 0x40e8ff, false, true); muzzle(p.x + dx * 1.2, p.y + 1.15, p.z + dz * 1.2, 1.6, 0x80f0ff); } else airShot(p, false); }
}
function drain() { const q = NET.inbox; if (!q.length) return; NET.inbox = []; for (const [at, m] of q) onMsg(m, at); }
let enA = 0;
function netTick(dt) { drain(); if (!G.online || !NET.joined || G.state !== 'play') return; NET.sendA += dt; if (NET.sendA >= 1 / 15) { NET.sendA = Math.min(NET.sendA - 1 / 15, 1 / 15); const p = locals()[0]; if (p) sendState(p); } if (NET.isHost) { NET.worldA += dt; if (NET.dirty || NET.worldA > 1) { NET.worldA = 0; NET.dirty = false; netSend({ t: 'w', he: NET.he, sid: NET.sid, w: worldMsg() }); } enA += dt; if (enA > 0.16 && armed() && NET.ros.length > 1) { enA = 0; const l = []; for (const e of EN) { if (e.dead || e.ty === 4 || e.ty === 6) continue; if (e.ty === 5 || e.ty === 2) { if (!G.P.some((p) => Math.hypot(p.x - e.x, p.z - e.z) < (e.ty === 5 ? 400 : 900))) continue; } l.push([e.id, r2(e.x), r2(e.y), r2(e.z), r2(e.vx), r2(e.vy), r2(e.vz), r3(e.yaw), r2(e.roll)]); } if (l.length) netSend({ t: 'e', l }); } } }
function syncRoster() {
  { const me = locals()[0]; if (me && NET.slot >= 0 && me.slot !== NET.slot) { const o = G.P.find((q) => !q.local && q.slot === NET.slot); if (o) { freeP(o); G.P.splice(G.P.indexOf(o), 1); } me.slot = NET.slot; } }
  for (const p of G.P.slice()) { const r = NET.ros.find((q) => q.slot === p.slot); if (!r || (!p.local && r.pl !== p.pl)) { if (p.local) continue; freeP(p); G.P.splice(G.P.indexOf(p), 1); } }
  for (const r of NET.ros) if (!G.P.some((p) => p.slot === r.slot)) { const p = newP(r.slot, r.ac, r.pl, r.id === NET.id, 0); spawnAt(p, W.sites[0], r.slot, false); G.P.push(p); }
}
// ---- what a returning player gets back ----
function snapMe() { const p = locals()[0]; if (!p || G.state !== 'play') return null; return { sc: p.score, kl: p.kills, dl: p.deliv, cp: p.caps, x: r2(p.x), y: r2(p.y), z: r2(p.z), yaw: r3(p.yaw), ft: p.foot ? 1 : 0, gnd: p.gnd ? 1 : 0, spd: r2(p.spd), thr: r2(p.thr), ac: p.ac, cr: p.cr, px: p.pax, fo: p.fol, fu: Math.round(p.fuel) }; }
function restore(o) { const p = locals()[0]; if (!o || !p) return; p.score = o.sc | 0; p.kills = o.kl | 0; p.deliv = o.dl | 0; p.caps = o.cp | 0; const n = W.sites.length, ok = (a) => (Array.isArray(a) ? a : []).filter((d) => d >= 0 && d < n).slice(0, 24); if (o.ac !== p.ac) { setCraft(p, ci(o.ac, AIR.length)); refit(p, true); } p.pax = ok(o.px); p.fol = ok(o.fo); if (![o.x, o.y, o.z, o.yaw].every(Number.isFinite)) return; p.x = clamp(o.x, -BOUND, BOUND); p.z = clamp(o.z, -BOUND, BOUND); p.y = Math.max(o.y, W.ground(p.x, p.z, o.y, 1.5)); p.yaw = o.yaw; p.fuel = clamp(o.fu || 60, 20, 100); if (o.ft && o.cr) { p.foot = true; p.cr = o.cr; p.gnd = true; p.hp = mxHp(p); } else { p.gnd = !!o.gnd; if (!p.gnd) { p.y = Math.max(p.y, W.ground(p.x, p.z, p.y, 3) + 30); p.spd = Math.max(o.spd || 0, p.A.v * 0.5); p.thr = Math.max(o.thr || 0, 0.6); p.vx = Math.sin(p.yaw) * p.spd; p.vz = -Math.cos(p.yaw) * p.spd; p.rpm = 1; } } p.camOk = false; p.grace = 12; say(p, '🔄 กลับมาที่เดิมแล้ว!', 2.4, 'ok'); }
