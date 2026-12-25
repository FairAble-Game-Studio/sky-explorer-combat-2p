
// ======================= AUDIO =======================
let AC = null, muted = false, master = null; const VO = [];
try { muted = localStorage.getItem('skyexp_mute') === '1'; } catch (e) {}
let nBuf = null;
function audioInit() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); const comp = AC.createDynamicsCompressor(); comp.connect(AC.destination); master = AC.createGain(); master.gain.value = muted ? 0 : 0.55; master.connect(comp); nBuf = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); const d = nBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch (e) { AC = null; } }
  if (AC && AC.state === 'suspended') AC.resume().catch(() => {});
}
function voice(i) { if (VO[i] || !AC) return VO[i]; const n = AC.createBufferSource(); n.buffer = nBuf; n.loop = true; const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 300; const am = AC.createGain(); am.gain.value = 0.5; const lfo = AC.createOscillator(); lfo.type = 'sawtooth'; lfo.frequency.value = 1; const ld = AC.createGain(); ld.gain.value = 0.5; lfo.connect(ld); ld.connect(am.gain); const ng = AC.createGain(); ng.gain.value = 0; n.connect(f); f.connect(am); am.connect(ng); ng.connect(master);
  const wh = AC.createOscillator(); wh.type = 'triangle'; wh.frequency.value = 200; const wg = AC.createGain(); wg.gain.value = 0; wh.connect(wg); wg.connect(master); const th = AC.createOscillator(); th.type = 'sawtooth'; th.frequency.value = 30; const tf = AC.createBiquadFilter(); tf.type = 'lowpass'; tf.frequency.value = 180; const tg = AC.createGain(); tg.gain.value = 0; th.connect(tf); tf.connect(tg); tg.connect(master); n.start(); lfo.start(); wh.start(); th.start(); return VO[i] = { f, am, lfo, ld, ng, wh, wg, th, tf, tg }; }
let auT = 0;
function engineAudio(dt) {
  if (!AC) return; auT += dt; if (auT < 0.06) return; auT = 0; const L = G.state === 'play' && !G.paused ? G.P.filter((p) => p.local) : [], now = AC.currentTime, k = L.length > 1 ? 0.62 : 1;
  for (let i = 0; i < 2; i++) { const p = L[i], v = p ? voice(i) : VO[i]; if (!v) continue; const s = (q, x) => q.setTargetAtTime(x, now, 0.08); if (!p) { s(v.ng.gain, 0); s(v.wg.gain, 0); s(v.tg.gain, 0); continue; }
    const r = p.foot || p.dead > 0 ? 0 : p.rpm, ld = p.A.k === 'h' ? clamp(p.col * 1.2, 0.2, 1) : p.thr, a = p.A.s;
    if (a === 'chop') { s(v.lfo.frequency, 1.5 + r * 12.5); s(v.ld.gain, 0.5); s(v.am.gain, 0.5); s(v.f.frequency, 170 + r * 420 + ld * 420); s(v.ng.gain, k * r * (0.5 + ld * 0.75)); s(v.wh.frequency, 260 + r * 1750); s(v.wg.gain, k * 0.022 * Math.min(1, r * 2.2)); s(v.th.frequency, 14 + r * 26); s(v.tf.frequency, 90 + ld * 120); s(v.tg.gain, k * r * (0.12 + ld * 0.16)); }
    else if (a === 'prop') { s(v.lfo.frequency, 8 + r * 34 + ld * 16); s(v.ld.gain, 0.35); s(v.am.gain, 0.6); s(v.f.frequency, 380 + ld * 700); s(v.ng.gain, k * r * (0.16 + ld * 0.24)); s(v.wh.frequency, 180 + r * 160 + ld * 160); s(v.wg.gain, k * r * 0.03); s(v.th.frequency, 28 + r * 46 + ld * 42); s(v.tf.frequency, 320 + ld * 420); s(v.tg.gain, k * r * (0.14 + ld * 0.16)); }
    else { s(v.lfo.frequency, 3); s(v.ld.gain, 0.05); s(v.am.gain, 0.9); s(v.f.frequency, 280 + ld * 1700 + p.spd * 6); s(v.ng.gain, k * r * (0.16 + ld * 0.5)); s(v.wh.frequency, 600 + r * 1500 + ld * 900); s(v.wg.gain, k * r * 0.022); s(v.th.frequency, 32 + ld * 18); s(v.tf.frequency, 140); s(v.tg.gain, k * r * (0.1 + ld * 0.2)); } }
}
function tone(f, d, ty, v, to, del) { if (!AC || muted) return; const t = AC.currentTime + (del || 0), o = AC.createOscillator(), g = AC.createGain(); o.type = ty || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v || 0.3, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.02); }
function noise(d, v, f, ty) { if (!AC || muted) return; const t = AC.currentTime, s = AC.createBufferSource(), q = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = nBuf; q.type = ty || 'lowpass'; q.frequency.setValueAtTime(f, t); q.frequency.exponentialRampToValueAtTime(Math.max(40, f * 0.3), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(q); q.connect(g); g.connect(master); s.start(t, Math.random()); s.stop(t + d); }
const sfx = {
  gun() { noise(0.07, 0.16, 2600, 'bandpass'); tone(520, 0.06, 'square', 0.05, 160); }, blaster() { tone(1100, 0.1, 'square', 0.09, 260); }, missile() { noise(0.9, 0.5, 2400, 'bandpass'); tone(180, 0.7, 'sawtooth', 0.12, 620); }, hit() { tone(220, 0.08, 'square', 0.14, 90); }, step() { noise(0.05, 0.12, 500); }, jump() { tone(300, 0.16, 'triangle', 0.18, 620); }, lock() { tone(1400, 0.06, 'square', 0.07); tone(1400, 0.06, 'square', 0.07, 0, 0.1); }, buy() { [880, 1175, 1568].forEach((f, i) => tone(f, 0.12, 'triangle', 0.25, 0, i * 0.06)); }, board() { tone(659, 0.13, 'sine', 0.22); tone(880, 0.2, 'sine', 0.22, 0, 0.1); }, flare() { noise(0.5, 0.3, 3500, 'highpass'); }, nuke() { noise(4.5, 1.2, 420); noise(1.6, 1, 1400); tone(58, 3.6, 'sine', 0.9, 24); tone(38, 4.2, 'triangle', 0.6, 20, 0.15); }, whistle() { tone(1500, 2.4, 'sine', 0.13, 260); }, nope() { tone(200, 0.16, 'square', 0.12, 140); },
  click() { tone(720, 0.05, 'square', 0.12, 940); }, start() { tone(120, 1.6, 'sawtooth', 0.08, 700); tone(900, 0.08, 'square', 0.08); }, lift() { noise(0.5, 0.2, 700); },
  thud(k) { noise(0.25, 0.4 + k * 0.5, 260); tone(90, 0.2, 'sine', 0.4 * k + 0.2, 45); }, boom() { noise(1.1, 1, 700); tone(80, 0.7, 'sawtooth', 0.4, 30); }, splash() { noise(0.9, 0.7, 2200); },
  chime() { [784, 988, 1175].forEach((f, i) => tone(f, 0.24, 'sine', 0.24, 0, i * 0.09)); }, fuel() { tone(520, 0.08, 'sine', 0.13, 700); }, ring(n) { tone(660 + n * 45, 0.16, 'triangle', 0.3); tone(990 + n * 60, 0.26, 'sine', 0.25, 0, 0.07); },
  winch() { tone(240, 0.1, 'sawtooth', 0.09, 280); }, pick() { [523, 784, 1046].forEach((f, i) => tone(f, 0.2, 'triangle', 0.3, 0, i * 0.08)); }, win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.26, 'triangle', 0.3, 0, i * 0.11)); },
  warn(w) { if (w === 'LOW FUEL') { tone(880, 0.12, 'square', 0.1); tone(880, 0.12, 'square', 0.1, 0, 0.2); } else { tone(1250, 0.13, 'square', 0.12); tone(940, 0.13, 'square', 0.12, 0, 0.15); } },
  fanfare(big) { const seq = big ? [523, 659, 784, 1046, 784, 1046, 1318, 1568] : [659, 784, 988, 1318]; seq.forEach((f, i) => { tone(f, 0.28, 'triangle', 0.32, 0, i * 0.1); tone(f / 2, 0.3, 'square', 0.08, 0, i * 0.1); }); if (big) [0.9, 1.25].forEach((d) => { noise(0.5, 0.35, 3000, 'highpass'); tone(120, 0.4, 'sine', 0.4, 50, d); }); },
  alarm() { [0, 0.22, 0.44].forEach((d) => { tone(620, 0.18, 'sawtooth', 0.16, 880, d); }); },
  marker() { tone(2400, 0.05, 'square', 0.09, 1800); tone(120, 0.12, 'sine', 0.22, 60); },
  bass() { tone(70, 1.4, 'sine', 0.7, 24); noise(1.2, 0.6, 300); },
  sonic() { noise(0.45, 0.5, 1800, 'bandpass'); tone(160, 0.35, 'sine', 0.35, 50); },
  burn() { noise(0.25, 0.12, 900, 'bandpass'); },
  fw() { noise(0.35, 0.3, 2400, 'highpass'); tone(180, 0.25, 'sine', 0.25, 70); },
};
