// ======================= VG-20: MEGA INTERNATIONAL AIRPORT + AIRCRAFT UPGRADES + DAY/NIGHT =======================
// Local site coords: +lx = toward the BACK (landside entrance), -lx = toward the FRONT (apron / runway). lz = across the terminal.
const MEGA = { XF: 186, XB: 338, ZW: 105, H: 22, XCHK: 306, XSEC: 274, XIMM: 242, XSHOP: 210 };
const APT = { sites: [], anim: [], movers: [], nightMats: [], glowPts: null, planes: [], t: 0.12, mode: 'auto', DAY: 180, flash: [] };
window.APT = APT;
const aptLocal = (s, x, z) => s.rot ? [z - s.z, s.x - x] : [x - s.x, z - s.z];
APT.local = aptLocal;
const aptIn = (s, x, z, m) => { if (!s || !s.mega) return false; const q = aptLocal(s, x, z); m = m || 0; return q[0] > MEGA.XF - m && q[0] < MEGA.XB + m && Math.abs(q[1]) < MEGA.ZW + m; };
function inMega(p) { if (!W) return false; const s = W.siteAt(p.x, p.z); return !!(s && aptIn(s, p.x, p.z, 0) && p.y < s.h + MEGA.H); }

function aptSprite(lines, bg, fg, w, h) {
  const t = signTex(lines, bg, fg, 512, Math.round(512 * h / w)); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false, transparent: true })); sp.scale.set(w, h, 1); return sp;
}
function megaTerminal(w, s, L, P) {
  const { m, w: win, gl, d1, d2, gs, dm, dg } = s, h = s.h, M = MEGA, XF = M.XF, XB = M.XB, ZW = M.ZW, H = M.H;
  const BL = [0x1565c0, 0xc62828, 0x00897b, 0xef6c00, 0x6a1b9a][s.i % 5];
  const wall = (x0, x1, z0, z1, y0, y1, c, g) => L.bx(g || m, x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, h + (y0 + y1) / 2, (z0 + z1) / 2, c, true);
  const solidBox = (x0, x1, z0, z1, y0, y1) => { const a = L.p(x0, z0), b = L.p(x1, z1); w.solid(a[0], b[0], h + y0, h + y1, a[1], b[1]); };
  const G = new THREE.Group(); s.det.add(G); s.aptG = G; s.mega = true;
  const put = (mesh, lx, y, lz) => { const q = L.p(lx, lz); mesh.position.set(q[0], y, q[1]); G.add(mesh); return mesh; };
  const glowMat = (day, night) => { const mt = new THREE.MeshBasicMaterial({ color: day }); APT.nightMats.push({ m: mt, day: new THREE.Color(day), night: new THREE.Color(night) }); return mt; };
  s.shops = s.shops || []; s.staff = []; s.seats = []; s.stations = []; s.arches = []; s.bubbles = []; s.belts = [];
  const shop = (k, lx, lz, r, cl) => { const a = P(lx, lz), c = P(cl[0], cl[1]); s.shops.push({ k, x: a.x, z: a.z, r, cx: c.x, cz: c.z, cy: L.yaw + cl[2] }); };
  const ctr = (lx, lz, wx, wz, c, g) => { L.bx(dm, wx, 1.15, wz, lx, h + 0.6, lz, c, true); L.bx(dm, wx + 0.4, 0.14, wz + 0.4, lx, h + 1.24, lz, 0xffffff); };
  const station = (k, lx, lz, r, t) => { const a = P(lx, lz); s.stations.push({ k, x: a.x, z: a.z, r, t }); };
  // ---------- floor (zones coloured) ----------
  L.bx(d1, XB - XF + 30, 0.12, ZW * 2 + 30, (XF + XB) / 2, h + 0.02, 0, 0xcfd8dc);
  L.bx(dm, XB - XF, 0.14, ZW * 2, (XF + XB) / 2, h + 0.05, 0, 0xf1ece2);
  L.bx(dm, XB - M.XCHK, 0.14, ZW * 2 - 2, (M.XCHK + XB) / 2, h + 0.07, 0, 0xfff3d6); // check-in hall
  L.bx(dm, M.XCHK - M.XSEC, 0.14, ZW * 2 - 2, (M.XSEC + M.XCHK) / 2, h + 0.07, 0, 0xe3e9f7); // security
  L.bx(dm, M.XSEC - M.XIMM, 0.14, ZW * 2 - 2, (M.XIMM + M.XSEC) / 2, h + 0.07, 0, 0xe0f2ec); // immigration
  L.bx(dm, M.XIMM - M.XSHOP, 0.14, ZW * 2 - 2, (M.XSHOP + M.XIMM) / 2, h + 0.07, 0, 0xfde8ef); // shopping concourse
  L.bx(dm, M.XSHOP - XF, 0.14, ZW * 2 - 2, (XF + M.XSHOP) / 2, h + 0.07, 0, 0xe4eef8); // gates
  L.bx(dm, XB - XF - 4, 0.15, 12, (XF + XB) / 2, h + 0.08, 0, 0xd7c9a8); // central walking carpet
  // ---------- outer shell ----------
  const WH = 0xf4f6f8;
  for (const e of [-1, 1]) { wall(XF, XB, e * ZW, e * (ZW + 1), 0, H, WH); for (let x = XF + 6; x < XB - 4; x += 12) L.bx(win, 8, 9, 0.3, x, h + 13, e * (ZW + 0.2), 0xbfe3ff); }
  // back wall (landside entrance) with a big 26 m opening
  wall(XB, XB + 1, -ZW, -13, 0, H, WH); wall(XB, XB + 1, 13, ZW, 0, H, WH); wall(XB, XB + 1, -13, 13, 8, H, WH);
  for (const z of [-13, 13]) L.bx(m, 1.4, 8, 1.2, XB + 0.5, h + 4, z, BL);
  L.bx(gs, 0.3, 7.6, 25, XB + 0.5, h + 3.8, 0, 0x9fd8ff);
  L.bx(m, 16, 0.6, 32, XB + 8, h + 8.6, 0, BL, true); for (const z of [-14, 14]) L.bx(m, 0.8, 8.4, 0.8, XB + 14, h + 4.2, z, 0xb0bec5, true);
  L.bx(d1, 40, 0.12, 60, XB + 20, h + 0.02, 0, 0xb0bec5);
  // front wall (airside) glass with 10 gate doors
  const gateZ = []; for (let k = 0; k < 10; k++) gateZ.push(-94.5 + k * 21);
  s.gateZ = gateZ;
  { let z0 = -ZW; for (const gz of gateZ) { wall(XF - 1, XF, z0, gz - 3, 0, H, WH); wall(XF - 1, XF, gz - 3, gz + 3, 5.5, H, WH); z0 = gz + 3; } wall(XF - 1, XF, z0, ZW, 0, H, WH); }
  for (let x = 0; x < 0; x++) {}
  for (const gz of gateZ) { L.bx(gs, 0.3, 5.2, 5.6, XF - 0.5, h + 2.6, gz, 0x9fd8ff); }
  for (let z = -ZW + 3; z < ZW; z += 6) if (!gateZ.some((gz) => Math.abs(gz - z) < 5)) L.bx(gs, 0.3, 12, 5, XF - 0.6, h + 11, z, 0xa9dcff);
  for (let z = -ZW; z <= ZW; z += 21) L.bx(m, 1.2, H, 1, XF - 0.5, h + H / 2, z - 10.5 + 10.5, BL);
  // roof: vaulted (stepped arch) high ceiling
  const RW = ZW + 4, steps = 8;
  for (let k = 0; k < steps; k++) { const z0 = -RW + k * (RW / steps), z1 = RW - k * (RW / steps), y = H + 0.6 + k * 1.15; L.bx(m, XB - XF + 8, 1.0, z1 - z0, (XF + XB) / 2, h + y, 0, k % 2 ? 0xe8eef5 : BL); }
  for (let k = 0; k < steps; k++) { const zz = RW - k * (RW / steps); }
  // vault ribs + ceiling light strips (glow at night)
  const ceilM = glowMat(0xffffff, 0xfff3b0);
  for (let x = XF + 8; x < XB; x += 16) { L.bx(dm, 1.2, 0.8, ZW * 2, x, h + H - 0.4, 0, 0xcfd8dc); const q = L.p(x + 3, 0), a = s.rot ? ZW * 2 - 8 : 1.2, b = s.rot ? 1.2 : ZW * 2 - 8; const lm = new THREE.Mesh(new THREE.BoxGeometry(a, 0.3, b), ceilM); lm.position.set(q[0], h + H - 1.0, q[1]); G.add(lm); }
  // glowing window strips (night)
  const winM = glowMat(0xbfe3ff, 0xffe08a);
  for (const e of [-1, 1]) for (let x = XF + 6; x < XB - 4; x += 12) { const q = L.p(x, e * (ZW - 0.25)), a = s.rot ? 0.2 : 8, b = s.rot ? 8 : 0.2; const wm = new THREE.Mesh(new THREE.BoxGeometry(a, 9, b), winM); wm.position.set(q[0], h + 13, q[1]); wm.visible = false; G.add(wm); s.nightWin = s.nightWin || []; s.nightWin.push(wm); }
  // big name signs
  L.sign(s.far, [s.fl + ' ' + s.code + ' ' + s.n + ' · MEGA TERMINAL'], '#0b2d55', '#ffffff', 110, 12, XB + 1.2, h + H + 6, 0, Math.PI / 2);
  L.sign(s.far, [s.fl + ' ' + s.code + ' ' + s.e], '#0b2d55', '#ffffff', 110, 12, XF - 1.4, h + H + 6, 0, -Math.PI / 2);
  L.sign(s.det, ['🚪 ทางเข้า ENTRANCE · เช็กอิน ✈️'], '#0288d1', '#fff', 26, 3.4, XB + 1.2, h + 10.5, 0, Math.PI / 2);

  // ---------- ZONE 1: CHECK-IN & BAGGAGE LOADING (BACK) : 13 LEFT + 13 RIGHT ----------
  const bub = (txt, lx, y, lz, bg) => { const sp = aptSprite([txt], bg || '#ffffff', '#1b2a3a', Math.max(9, txt.length * 0.62), 2.6); put(sp, lx, h + y, lz); sp.userData.ph = Math.random() * 6; s.bubbles.push(sp); return sp; };
  const bagCols = [0xe53935, 0x1e88e5, 0xfdd835, 0x43a047, 0x8e24aa, 0xff7043, 0x212121, 0xec407a];
  const chats = [['กระเป๋าโหลด 2 ใบครับ', 'ใบใหญ่โหลดสายพานเลย!'], ['ขอโหลด 13 ใบค่ะ', 'ได้เลยค่ะ วางบนสายพานนะ'], ['กระเป๋าเล็กถือขึ้นเครื่องได้', 'ขอบคุณครับ!'], ['ใบนี้โอเวอร์ไซซ์ไหมคะ', 'ไม่ค่ะ ถือขึ้นเครื่องได้เลย'], ['โหลด 1 ใบครับ', 'รับทราบครับ ✈️']];
  let bn = 0;
  for (const e of [1, -1]) for (let k = 0; k < 13; k++) {
    const z = e * (13 + k * 7), side = e > 0 ? 'L' : 'R'; bn++;
    // desk
    L.bx(dm, 2.2, 1.15, 4.6, 320, h + 0.6, z, BL, true); L.bx(dm, 2.6, 0.14, 5, 320, h + 1.24, z, 0xffffff);
    L.bx(dg, 0.2, 0.8, 1.4, 319.6, h + 1.8, z + 1.4, 0x80d8ff);
    // conveyor belt running back from the desk into the baggage chute
    L.bx(dm, 13, 0.8, 1.6, 327.5, h + 0.4, z, 0x37474f, true); L.bx(dg, 12.6, 0.06, 1.2, 327.5, h + 0.83, z, 0x263238);
    for (let q = 0; q < 6; q++) L.bx(dm, 0.12, 0.08, 1.2, 322 + q * 2.2, h + 0.87, z, 0x78909c);
    // baggage chute curtain at the back
    L.bx(dm, 0.4, 2.4, 2.2, 334.2, h + 1.6, z, 0x212121); 
    // counter number sign (glowing)
    L.sign(s.det, [(e > 0 ? 'ซ้าย L' : 'ขวา R') + (k + 1)], k % 2 ? '#ffd21f' : '#00e5ff', '#102030', 3.2, 1.6, 320, h + 4.6, z, -Math.PI / 2);
    L.bx(dm, 0.2, 1.8, 0.2, 320, h + 3.2, z, 0x90a4ae);
    // staff behind desk
    s.staff.push(Object.assign(P(322.6, z), { yaw: L.yaw - Math.PI / 2, look: 10 + (k + s.i) % 2 }));
    // moving checked suitcases on the belt
    const bag = new THREE.Mesh(gget('aptbag', () => new THREE.BoxGeometry(1.1, 0.8, 0.7)), new THREE.MeshLambertMaterial({ color: bagCols[(k + (e > 0 ? 0 : 3)) % bagCols.length] }));
    G.add(bag); s.belts.push({ m: bag, s, x0: 322, x1: 334, z, ph: (k * 0.37 + (e > 0 ? 0 : 0.5)) % 1, y: h + 1.25, sp: 0.16 + (k % 3) * 0.03 });
    if (k % 4 === 1) { const c = chats[(k + (e > 0 ? 0 : 2)) % chats.length]; bub('🧑‍💼 ' + c[0], 318.5, 5.2, z + e * 1.5, '#fff9c4'); }
    if (k % 4 === 3) { const c = chats[(k + 1) % chats.length]; bub('🧳 ' + c[1], 316.5, 4.4, z - e * 1.2, '#e1f5fe'); }
  }
  // back-wall baggage hall sign + queue rails
  L.sign(s.det, ['🧳 โหลดกระเป๋า CHECK-IN · ซ้าย L1–L13 | ขวา R1–R13'], '#0d47a1', '#fff', 44, 3.6, XB - 1.2, h + 13, 0, -Math.PI / 2);
  for (const e of [-1, 1]) for (let k = 0; k < 5; k++) { L.bx(dm, 0.2, 1, 0.2, 313, h + 0.5, e * (16 + k * 18), 0x90a4ae); }
  for (const e of [-1, 1]) L.bx(dm, 0.1, 0.1, 72, 313, h + 1, e * 52, 0x1565c0);
  station('checkin', 315, 0, 9, '🎫 เช็กอิน / โหลดกระเป๋า (+15 🪙)');
  station('checkin', 316.5, 48, 8, '🎫 เช็กอิน / โหลดกระเป๋า (+15 🪙)');
  station('checkin', 316.5, -48, 8, '🎫 เช็กอิน / โหลดกระเป๋า (+15 🪙)');
  // ticket machines near entrance
  for (const z of [-7, 7]) { L.bx(dm, 1, 2, 1.2, 333, h + 1, z, 0x00acc1, true); L.bx(dg, 0.1, 0.8, 0.8, 332.4, h + 1.4, z, 0xb2ebf2); }

  // ---------- zone divider walls with wide openings ----------
  const divider = (x, col, gaps) => { let z0 = -ZW; const gs2 = gaps.slice().sort((a, b) => a[0] - b[0]); for (const g of gs2) { if (g[0] > z0) wall(x - 0.4, x + 0.4, z0, g[0], 0, H, col); wall(x - 0.4, x + 0.4, g[0], g[1], 6.5, H, col); z0 = g[1]; } if (z0 < ZW) wall(x - 0.4, x + 0.4, z0, ZW, 0, H, col); };
  divider(M.XCHK, 0xdfe7ef, [[-60, -50], [-8, 8], [50, 60]]);

  // ---------- ZONE 2: SECURITY (UV / X-RAY BAG + SHOE SCANNER & BODY ARCH) ----------
  const laneZ = [-66, -40, 40, 66];
  const uvM = glowMat(0xb388ff, 0xe040fb), scrM = glowMat(0x4a148c, 0x7c4dff);
  s.trays = [];
  laneZ.forEach((z, li) => {
    // conveyor belt along x (from back x=300 to front x=280)
    L.bx(dm, 22, 0.9, 1.8, 290, h + 0.45, z, 0x455a64, true); L.bx(dg, 21.6, 0.06, 1.4, 290, h + 0.93, z, 0x212121);
    // roller table at the start (put bag + shoes)
    L.bx(dm, 3, 0.9, 3.4, 302.5, h + 0.45, z, 0xb0bec5, true);
    // UV / X-ray tunnel
    const tun = (dx, dy, dz, lx, y, lz, mat) => { const q = L.p(lx, lz), a = s.rot ? dz : dx, b = s.rot ? dx : dz; const mm = new THREE.Mesh(new THREE.BoxGeometry(a, dy, b), mat); mm.position.set(q[0], h + y, q[1]); G.add(mm); return mm; };
    L.bx(dm, 5, 0.4, 4.2, 290, h + 3.3, z, 0xeceff1); for (const e of [-1, 1]) L.bx(dm, 5, 2.6, 0.3, 290, h + 2.1, z + e * 2, 0xeceff1, true);
    tun(4.6, 2.0, 3.6, 290, 2.1, z, uvM).material.transparent = true; uvM.opacity = 0.45; uvM.transparent = true;
    for (const e of [-1, 1]) { const c = tun(0.2, 2.2, 3.8, 290 + e * 2.5, 2.1, z, uvM); }
    L.bx(dm, 0.3, 1.4, 1.4, 290 + 2.7, h + 2.2, z, 0x7c4dff);
    // UV monitor screen beside the tunnel
    L.bx(dm, 0.8, 1.2, 0.8, 292, h + 0.6, z + (z > 0 ? 3.4 : -3.4), 0x37474f, true); const scr = tun(0.2, 1.8, 2.8, 292, 2.1, z + (z > 0 ? 3.4 : -3.4), scrM); L.bx(dm, 0.3, 2.1, 3.1, 292.15, h + 2.1, z + (z > 0 ? 3.4 : -3.4), 0x212121);
    scr.position.x += s.rot ? 0 : -0.2; scr.position.z += s.rot ? -0.2 : 0;
    // trays with small hand-carry bag + shoes moving through the tunnel
    for (let t = 0; t < 2; t++) { const tg = new THREE.Group(); const tray = new THREE.Mesh(gget('apttray', () => new THREE.BoxGeometry(1.4, 0.18, 1.1)), new THREE.MeshLambertMaterial({ color: 0x90a4ae })); tg.add(tray);
      const bag = new THREE.Mesh(gget('apthand', () => new THREE.BoxGeometry(0.8, 0.45, 0.5)), new THREE.MeshLambertMaterial({ color: bagCols[(li * 2 + t) % bagCols.length] })); bag.position.set(-0.25, 0.32, 0); tg.add(bag);
      for (const e of [-1, 1]) { const sh = new THREE.Mesh(gget('aptshoe', () => new THREE.BoxGeometry(0.45, 0.2, 0.18)), new THREE.MeshLambertMaterial({ color: e > 0 ? 0xffffff : 0xff5252 })); sh.position.set(0.42, 0.2, e * 0.2); tg.add(sh); }
      G.add(tg); s.trays.push({ g: tg, s, z, ph: t * 0.5 + li * 0.2, x0: 301, x1: 279.5 }); }
    // security officer by the monitor
    s.staff.push(Object.assign(P(293.5, z + (z > 0 ? 5 : -5)), { yaw: L.yaw + (z > 0 ? Math.PI : 0), look: 13 }));
    L.sign(s.det, ['🟣 UV SCAN ' + (li + 1) + ' 👟👜'], '#4a148c', '#fff', 9, 1.8, 296, h + 5.2, z, Math.PI / 2);
  });
  // walk-through body scanner arches (between lanes, centre)
  const archZ = [-22, -12, 12, 22];
  archZ.forEach((z, ai) => {
    for (const e of [-1, 1]) { L.bx(dm, 1.2, 4.4, 0.6, 290, h + 2.2, z + e * 2.2, 0xcfd8dc, true); L.bx(dg, 0.2, 3.4, 0.2, 289.3, h + 2.2, z + e * 2.2, 0x00e5ff); }
    L.bx(dm, 1.4, 0.6, 5, 290, h + 4.6, z, 0x90a4ae);
    const lamp = new THREE.Mesh(gget('aptlamp', () => new THREE.SphereGeometry(0.35, 10, 8)), new THREE.MeshBasicMaterial({ color: ai % 2 ? 0xffc107 : 0x00e676 })); put(lamp, 290, h + 5.1, z);
    s.arches.push({ s, lx: 290, z, lamp });
    s.staff.push(Object.assign(P(287, z + 3.4), { yaw: L.yaw + Math.PI / 2, look: 13 }));
  });
  L.sign(s.det, ['🛂➜ ตรวจความปลอดภัย SECURITY · สแกนกระเป๋า UV + สแกนตัว'], '#4a148c', '#fff', 40, 3.2, M.XCHK - 0.6, h + 9, 0, -Math.PI / 2);
  L.sign(s.det, ['🚶 วางกระเป๋าเล็ก + รองเท้า 👟👜 บนถาด → ผ่านเครื่อง UV'], '#311b92', '#ffe082', 30, 2.6, 303, h + 6.4, 0, -Math.PI / 2);
  station('uv', 296, -66, 8, '🟣 สแกนกระเป๋า UV (+15 🪙)'); station('uv', 296, 66, 8, '🟣 สแกนกระเป๋า UV (+15 🪙)'); station('uv', 297, 0, 9, '🟣 สแกนกระเป๋า UV (+15 🪙)');
  divider(M.XSEC, 0xdfe7ef, [[-60, -50], [-8, 8], [50, 60]]);

  // ---------- ZONE 3: IMMIGRATION / ตม. ----------
  const boothZ = [-72, -58, -44, 44, 58, 72];
  boothZ.forEach((z, bi) => {
    L.bx(dm, 4, 3.2, 5, 258, h + 1.6, z, 0xeceff1, true); L.bx(gs, 0.2, 1.8, 4.4, 255.9, h + 2.2, z, 0xb3e5fc);
    L.bx(dm, 4.4, 0.3, 5.4, 258, h + 3.3, z, 0x00695c);
    L.bx(dm, 1.2, 1.1, 4.4, 255.2, h + 0.55, z, 0x00897b, true);
    // officer inside + passport on the counter + stamp
    s.staff.push(Object.assign(P(258.6, z), { yaw: L.yaw - Math.PI / 2, look: 10 }));
    L.bx(dg, 0.5, 0.06, 0.36, 255.2, h + 1.14, z - 0.8, bi % 2 ? 0x8e1b2c : 0x1a3d8f); L.bx(dm, 0.2, 0.3, 0.2, 255.2, h + 1.25, z + 0.9, 0x5d4037);
    L.sign(s.det, ['🛂 ตม. ' + (bi + 1)], '#00695c', '#fff', 4.4, 1.4, 258, h + 4.4, z, Math.PI / 2);
  });
  const egZ = [-26, -16, 16, 26];
  egZ.forEach((z, ei) => {
    for (const e of [-1, 1]) { L.bx(dm, 3.2, 2.2, 0.5, 258, h + 1.1, z + e * 1.6, 0xcfd8dc, true); L.bx(gs, 2.6, 1.4, 0.12, 258, h + 1.5, z + e * 1.25, 0xb2dfdb); }
    L.bx(dm, 0.5, 2.6, 0.5, 256.4, h + 1.3, z, 0x37474f); L.bx(dg, 0.2, 0.4, 0.4, 256.1, h + 2.3, z, 0x00e676); // face-scan camera glowing green
    L.bx(dg, 0.1, 0.3, 2.6, 258, h + 2.25, z, 0x00e5ff);
  });
  L.sign(s.det, ['🛂 ตม. IMMIGRATION · ตรวจพาสปอร์ต & 📷 สแกนหน้า'], '#00695c', '#fff', 40, 3.2, M.XSEC - 0.6, h + 9, 0, -Math.PI / 2);
  L.sign(s.det, ['📷 E-GATE สแกนหน้า'], '#004d40', '#7dffb0', 14, 2.2, 262, h + 5.6, 0, -Math.PI / 2);
  station('imm', 253, 0, 10, '🛂 ตรวจพาสปอร์ต & สแกนหน้า (+20 🪙)'); station('imm', 253, -58, 8, '🛂 ตรวจพาสปอร์ต & สแกนหน้า (+20 🪙)'); station('imm', 253, 58, 8, '🛂 ตรวจพาสปอร์ต & สแกนหน้า (+20 🪙)');
  divider(M.XIMM, 0xdfe7ef, [[-60, -50], [-10, 10], [50, 60]]);

  // ---------- ZONE 4: AIRSIDE SHOPPING CONCOURSE (7 SHOPS) ----------
  SHOPS.food = SHOPS.food || { n: '🍜 ศูนย์อาหาร Food Court', it: [['burger', '🍜 ก๋วยเตี๋ยว', 'เติม ❤️ เต็ม', 10], ['juice', '🧋 ชานมไข่มุก', 'วิ่งเร็ว 90 วิ', 15], ['ice', '🍨 ไอศกรีมถ้วย', 'กระโดดสูง 90 วิ', 15]] };
  SHOPS.toy = SHOPS.toy || { n: '🧸 ร้านของเล่น & ของฝาก', it: [['crown', '👑 มงกุฎทอง', 'ใส่บนหัว', 50], ['paint', '🎨 สีเครื่องบิน', 'เปลี่ยนสีพิเศษ', 40], ['trail', '🌈 ควันสีรุ้ง', 'บินมีควันสวยๆ', 40]] };
  SHOPS.vip = SHOPS.vip || { n: '🛋️ เลานจ์ VIP & ร้านหนังสือ', it: [['jet', '🎒 เจ็ทแพ็ก', 'กดกระโดดค้าง = บิน', 80], ['juice', '☕ กาแฟ VIP', 'วิ่งเร็ว 90 วิ', 15], ['burger', '🍰 เค้ก', 'เติม ❤️ เต็ม', 10]] };
  const shopDefs = [
    ['cafe', '☕ ร้านคาเฟ่ CAFE', '#ef6c00', 1, -78, 0xffcc80],
    ['food', '🍜 ศูนย์อาหาร FOOD COURT', '#d84315', 1, -46, 0xffab91],
    ['toy', '🧸 ของเล่น & ของฝาก TOYS', '#8e24aa', 1, 46, 0xce93d8],
    ['vip', '🛋️ เลานจ์ VIP & หนังสือ', '#37474f', 1, 78, 0xb0bec5],
    ['duty', '🛍️ ดิวตี้ฟรี DUTY-FREE', '#c2185b', -1, -70, 0xf8bbd0],
    ['arms', '🔫 ร้านอาวุธ ARMORY', '#263238', -1, 0, 0x90a4ae],
    ['upg', '🔧 อัปเกรดเครื่องบิน PLANE UPGRADES', '#ff8f00', -1, 70, 0xffe082],
  ];
  s.shopList = [];
  for (const [k, label, bg, side, z, col] of shopDefs) {
    const back = side > 0 ? M.XIMM - 0.6 : M.XSHOP + 0.6, front = side > 0 ? M.XIMM - 13 : M.XSHOP + 13, cx = (back + front) / 2;
    // shop box: back wall + side walls, open toward concourse
    L.bx(dm, 0.6, 7, 28, back, h + 3.5, z, col, true); for (const e of [-1, 1]) L.bx(dm, Math.abs(front - back), 7, 0.6, cx, h + 3.5, z + e * 14, col, true);
    L.bx(dm, Math.abs(front - back), 0.4, 28.6, cx, h + 7.1, z, bg === '#ff8f00' ? 0xff8f00 : 0xffffff);
    const face = side > 0 ? -1 : 1; // direction from back wall to concourse
    const counterX = back + face * 9;
    ctr(counterX, z, 1.8, 16, k === 'arms' ? 0x37474f : k === 'upg' ? 0xff8f00 : 0xd84315);
    const standX = counterX + face * 1.6;
    shop(k, counterX + face * 3.2, z, 8, [standX, z, face > 0 ? Math.PI / 2 : -Math.PI / 2]);
    L.sign(s.det, [label], bg, '#fff', 22, 3, front + face * 0.4, h + 8.6, z, face > 0 ? Math.PI / 2 : -Math.PI / 2);
    // shelf goods
    for (let q = 0; q < 8; q++) L.bx(dm, 0.8, 0.9, 1.6, back + face * 1.2, h + 1.6 + (q % 2) * 1.8, z - 10 + Math.floor(q / 2) * 6.4, bagCols[(q + z + 80) % bagCols.length | 0]);
    s.shopList.push({ k, label, x: P(counterX + face * 3.2, z).x, z: P(counterX + face * 3.2, z).z, lx: counterX + face * 3.2, lz: z });
  }
  // lounge seating in the middle of the concourse
  for (const q of [[226, -24], [226, 24], [218, -24], [218, 24]]) { L.bx(dm, 1.3, 0.16, 9, q[0], h + 0.62, q[1], 0x3949ab, true); L.bx(dm, 0.16, 1, 9, q[0] + 0.65, h + 1.2, q[1], 0x3949ab); for (const e of [-3, 0, 3]) s.seats.push(Object.assign(P(q[0] + 0.12, q[1] + e), { yaw: L.yaw - Math.PI / 2 })); }
  for (const q of [[236, 0], [214, 0], [226, 90], [226, -90]]) { const c = L.p(q[0], q[1]); dm.cyl(0.8, 0.6, 1, c[0], h + 0.5, c[1], 0xffffff); dm.sph(1.1, 1.3, 1.1, c[0], h + 2, c[1], 0x43a047, 1); }
  L.sign(s.det, ['🛍️ AIRSIDE · ร้านค้ามากมาย SHOPS & LOUNGE'], '#ad1457', '#fff', 34, 3, M.XIMM - 0.6, h + 12.5, 0, -Math.PI / 2);

  // ---------- ZONE 5: FRONT GATES 1..10 ----------
  gateZ.forEach((gz, gi) => {
    const n = gi + 1;
    L.sign(s.det, ['GATE ' + n + ' · ประตู ' + n], n === 9 || n === 10 ? '#ffd21f' : '#0d47a1', n === 9 || n === 10 ? '#102030' : '#ffffff', 11, 2.8, XF + 0.3, h + 7.6, gz, Math.PI / 2);
    L.sign(s.far, ['GATE ' + n], '#ffd21f', '#102030', 8, 2.4, XF - 1.3, h + 7.6, gz, -Math.PI / 2);
    // gate podium + seats
    L.bx(dm, 1.4, 1.15, 3.2, XF + 6, h + 0.6, gz + 5.5, 0x1565c0, true);
    for (const dz of [-7.5]) { L.bx(dm, 6, 0.16, 1.2, XF + 13, h + 0.62, gz + dz, 0x3949ab, true); for (const e of [-2, 0, 2]) s.seats.push(Object.assign(P(XF + 13, gz + dz + e * 0 + 0), { yaw: L.yaw + Math.PI / 2 })); }
    s.staff.push(Object.assign(P(XF + 7.6, gz + 5.5), { yaw: L.yaw + Math.PI / 2, look: 11 }));
  });
  L.sign(s.det, ['✈️ ประตูขึ้นเครื่อง BOARDING GATES 1 – 10'], '#ffd21f', '#102030', 34, 3, M.XSHOP + 0.6, h + 12.5, 0, Math.PI / 2);
  // ---------- apron: parked planes at gates + baggage tugs, carts, belt loaders, ground crew ----------
  const parkAt = [[0, 0], [2, 1], [4, 21], [6, 3], [8, 18], [9, 23]];
  s.gatePlanes = [];
  for (const [gi, ac] of parkAt) {
    const gz = gateZ[gi], nose = XF - 8, bb = new THREE.Box3().setFromBufferAttribute ? null : null;
    const geo = staticGeo(ac); geo.computeBoundingBox(); const len = geo.boundingBox.max.z - geo.boundingBox.min.z, half = len / 2;
    const cx = nose - half; const q = L.p(cx, gz);
    const g = new THREE.Group(); g.add(new THREE.Mesh(geo, AMAT)); const gl2 = new THREE.Mesh(acDef(ac).gg, GLASS); gl2.renderOrder = 3; g.add(gl2);
    g.position.set(q[0], h, q[1]); g.rotation.y = -(L.yaw + Math.PI / 2); W_ADD(w, g);
    // nav / landing lights
    const nl = []; for (const e of [-1, 1]) { const lq = L.p(cx, gz + e * (geo.boundingBox.max.x - geo.boundingBox.min.x) * 0.48); const lm = new THREE.Mesh(gget('aptnav', () => new THREE.SphereGeometry(0.45, 8, 6)), new THREE.MeshBasicMaterial({ color: e > 0 ? 0x00ff66 : 0xff2020 })); lm.position.set(lq[0], h + 3.2, lq[1]); lm.visible = false; W_ADD(w, lm); nl.push(lm); }
    { const lq = L.p(nose - 1, gz); const lm = new THREE.Mesh(gget('aptland', () => new THREE.SphereGeometry(0.5, 8, 6)), new THREE.MeshBasicMaterial({ color: 0xffffff })); lm.position.set(lq[0], h + 2.2, lq[1]); lm.visible = false; W_ADD(w, lm); nl.push(lm); }
    s.gatePlanes.push({ gate: gi + 1, ac, x: q[0], z: q[1], lx: cx, lz: gz, lights: nl });
    // belt loader ramp beside the belly, inclined toward the fuselage
    const bz = gz + 6.5, bx = cx + 1;
    const ramp = L.bx(dm, 9, 0.5, 1.6, bx - 3.5, h + 1.9, bz, 0xfdd835);
    L.bx(dm, 3, 1.4, 2.6, bx - 8.5, h + 0.7, bz, 0xfbc02d, true); L.bx(dm, 1.6, 1.4, 1.8, bx - 10.4, h + 1.6, bz, 0xfbc02d);
    for (let k = 0; k < 4; k++) L.bx(dm, 0.3, 0.3, 1.8, bx - 7 + k * 2.2, h + 1.2 + k * 0.0, bz, 0x37474f);
    // baggage tug + carts
    L.bx(dm, 2.2, 1.6, 3.4, bx - 15, h + 0.9, bz + 4, 0xff6f00, true); L.bx(dg, 0.2, 0.5, 1.6, bx - 13.8, h + 1.3, bz + 4, 0xfff59d);
    for (let c = 0; c < 3; c++) { const cz = bz + 8 + c * 4.2; L.bx(dm, 2.6, 0.5, 3.6, bx - 15, h + 0.7, cz, 0x90a4ae); L.bx(dm, 2.8, 0.2, 3.8, bx - 15, h + 2.6, cz, 0xeceff1); for (const e of [-1, 1]) L.bx(dm, 0.2, 1.8, 0.2, bx - 15 + e * 1.2, h + 1.7, cz, 0x607d8b); for (let bq = 0; bq < 3; bq++) L.bx(dm, 1.0, 0.7, 0.8, bx - 15.6 + (bq % 2) * 1.1, h + 1.3, cz - 1 + bq * 0.9, bagCols[(c + bq + gi) % bagCols.length]); }
    // ground crew
    s.staff.push(Object.assign(P(bx - 9.5, bz + 2.2), { yaw: L.yaw, look: 12 }));
    s.staff.push(Object.assign(P(bx - 13, bz + 6), { yaw: L.yaw + 1, look: 12 }));
    // suitcases riding up the belt loader into the cargo hold
    for (let t = 0; t < 2; t++) { const bag = new THREE.Mesh(gget('aptbag', () => new THREE.BoxGeometry(1.1, 0.8, 0.7)), new THREE.MeshLambertMaterial({ color: bagCols[(gi + t * 3) % bagCols.length] })); W_ADD(w, bag); s.belts.push({ m: bag, s, loader: true, x0: bx - 8, x1: bx + 1.2, z: bz, ph: t * 0.5, y: h, sp: 0.22 }); }
  }
  // apron edge lights
  for (let z = -ZW; z <= ZW; z += 15) { const q = L.p(XF - 40, z); w.lights.push([q[0], h + 0.6, q[1], 0x40a0ff]); }
  // ---------- legacy hooks used by tutorial / passenger logic ----------
  s.gate = P(XF + 8, gateZ[0]); s.queue = []; for (let k = 0; k < 12; k++) s.queue.push(P(XF + 4 + (k % 3) * 2.4, gateZ[0] - 9 + Math.floor(k / 3) * 1.8)); s.gyaw = L.yaw + Math.PI / 2;
  s.walk = [P(300, 8), P(226, 8), P(226, -8), P(300, -8)]; s.enter = P(XB + 12, 0); s.tcen = P(262, 0);
  APT.sites.push(s);
}
function W_ADD(w, o) { w.g.add(o); }
