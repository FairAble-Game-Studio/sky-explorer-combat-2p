
'use strict';
// ======================= UTIL + DATA =======================
const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const TAU = Math.PI * 2;
function wrapA(a) { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; }
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function hash2(x, y) { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, y) { const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash2(xi, yi), hash2(xi + 1, yi), fx), lerp(hash2(xi, yi + 1), hash2(xi + 1, yi + 1), fx), fy); }
function fbm(x, y) { return vnoise(x, y) * 0.55 + vnoise(x * 2.1 + 9, y * 2.1 + 4) * 0.28 + vnoise(x * 4.3 + 3, y * 4.3 + 7) * 0.17; }
function ridge(x, y) { const a = 1 - Math.abs(vnoise(x, y) * 2 - 1), b = 1 - Math.abs(vnoise(x * 2.1 + 5, y * 2.1 + 2) * 2 - 1); return a * a * 0.68 + b * b * 0.32; }
const bump = (x, z, cx, cz, r, h) => { const d = Math.hypot(x - cx, z - cz) / r; return d >= 1 ? 0 : h * Math.pow(1 - d * d, 1.6); };
const GRAV = 9.81, KT = 1.94384;

// pilots: skin, helmet, suit + options
const PIL = [
  { n: 'กัปตันกู้ภัย', em: '👨‍✈️', s: 0xf2c199, h: 0xe53935, t: 0xd84315, hat: 'helm', v: 0x233a55 },
  { n: 'นักบินเอซ', em: '😎', s: 0xe8b088, h: 0x2e4a36, t: 0x4b5d3a, hat: 'helm', v: 0x111111, stripe: 0xffd54f },
  { n: 'แมวนินจา', em: '🐱', s: 0x37394a, h: 0x37394a, t: 0x22242f, ear: 'cat', band: 0xe53935, eye: 0x7cff6b },
  { n: 'หุ่นยนต์ไซเบอร์', em: '🤖', s: 0xb0bec5, h: 0x78909c, t: 0x546e7a, hat: 'robot', ear: 'ant', eye: 0x18e0ff },
  { n: 'นักบินอวกาศ', em: '👨‍🚀', s: 0xf2c199, h: 0xffffff, t: 0xf5f5f5, hat: 'dome', v: 0xffb300 },
  { n: 'หัวหน้าดับเพลิง', em: '🧑‍🚒', s: 0xd99a6c, h: 0xffc107, t: 0xb71c1c, hat: 'fire' },
  { n: 'โจรสลัดเวหา', em: '🏴‍☠️', s: 0xe8b088, h: 0x1b1b1b, t: 0x7b1fa2, hat: 'pirate', patch: 1, beard: 0x4e342e },
  { n: 'หมีนักบิน', em: '🐻', s: 0x9c6b3f, h: 0x9c6b3f, t: 0x1565c0, ear: 'bear', sn: 0xe6c29a, gog: 1 },
  { n: 'จิ้งจอกไซเบอร์', em: '🦊', s: 0xff7a1a, h: 0xff7a1a, t: 0x263238, ear: 'fox', sn: 0xffffff, eye: 0x18e0ff, vis: 0x18e0ff },
  { n: 'ไดโนเสาร์นักบิน', em: '🦖', s: 0x5dbb46, h: 0x3f9a30, t: 0x8d6e63, ear: 'spike', sn: 0x8ee07a, gog: 1 },
  { n: 'ตำรวจอากาศ', em: '👮', s: 0xf2c199, h: 0x1a3c8c, t: 0x1a3c8c, hat: 'cap', v: 0x111111 },
  { n: 'อัศวินทอง', em: '🛡️', s: 0xffd54f, h: 0xffc107, t: 0xc9a227, hat: 'knight', plume: 0xe53935 },
  { n: 'เยติหิมะ', em: '❄️', s: 0x9fd8ef, h: 0xffffff, t: 0xe3f2fd, hat: 'fur', ear: 'horn' },
  { n: 'มังกรไฟ', em: '🐲', s: 0xd32f2f, h: 0xb71c1c, t: 0x4a148c, ear: 'horn', sn: 0xff8a50, eye: 0xffee58 },
  { n: 'พ่อมดเวหา', em: '🧙', s: 0xf2c199, h: 0x5e35b1, t: 0x4527a0, hat: 'wiz', beard: 0xeeeeee },
  { n: 'แชมป์แข่งบิน', em: '🏁', s: 0xe8b088, h: 0xffffff, t: 0xe53935, hat: 'helm', v: 0x1e88e5, stripe: 0xe53935 },
  { n: 'แพนด้ากัปตัน', em: '🐼', s: 0xffffff, h: 0xffffff, t: 0x212121, ear: 'panda', sn: 0xf5f5f5, eyeP: 1, mcap: 0x1a3c8c },
  { n: 'เอเลี่ยนนักบิน', em: '👽', s: 0x8ff06b, h: 0x8ff06b, t: 0x7b1fa2, ear: 'ant', big: 1 },
];
const SLOTC = [0x29b6f6, 0xff5252, 0x66bb6a, 0xba68c8];
const SLOTCSS = ['#29b6f6', '#ff5252', '#66bb6a', '#ba68c8'];
