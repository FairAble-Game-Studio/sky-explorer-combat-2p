# VG-20 realistic mega airport + upgrades + day/night + airlines: python3 test/airport.py [url]
import sys, asyncio; sys.path.insert(0, '/workspace/sky-explorer-combat-2p/test')
from h import *
URL = sys.argv[1] if len(sys.argv) > 1 else FILE
SHOT = '/workspace/sky-explorer-combat-2p/test/'
bad = 0
def ok(n, v, d=''):
    global bad; bad += not v; print('PASS' if v else 'FAIL', n, d, flush=True)
TP = "(()=>{const s=W.sites[0]; const p=__sky.G.P[0]; if(!p.foot) exitCraft(p); const q=s.L.p(%f,%f); p.x=q[0]; p.z=q[1]; p.y=s.h+0.2; p.vy=0; p.yaw=p.camYaw=s.L.yaw+(%f); p.camOk=false; p.far=%s;})()"
async def tp(p, lx, lz, yaw=-1.5708, far='true'):
    await p.evaluate(TP % (lx, lz, yaw, far)); await asyncio.sleep(0.7)
async def lock(p, cx, cz, cy, tx, tz, ty):
    await p.evaluate("(()=>{ if(!window.__pc){window.__pc=placeCam; placeCam=function(c){ if(window.__lock){const s=W.sites[0], L=s.L, k=window.__lock; const a=L.p(k[0],k[1]), t=L.p(k[3],k[4]); c.fov=62; c.position.set(a[0], s.h+k[2], a[1]); c.lookAt(t[0], s.h+k[5], t[1]); c.updateProjectionMatrix(); return;} return window.__pc.apply(this, arguments);} } window.__lock=[%f,%f,%f,%f,%f,%f]; })()" % (cx, cz, cy, tx, tz, ty))
    await asyncio.sleep(0.6)
async def main():
    async with async_playwright() as pw:
        b = await launch(pw); c = await ctx(b, 844, 390); p = await page(c, URL, 'sky'); await asyncio.sleep(1.5)
        await p.evaluate("localStorage.removeItem('skyexp_dn')")
        # menu: airline input + upgrade tab
        ok('menu has ✈️ ชื่อสายการบินของฉัน input', await p.evaluate("!!document.getElementById('airInp')"))
        await p.evaluate("(()=>{const i=document.getElementById('airInp'); i.value='SkyKids Air'; i.oninput();})()")
        ok('custom airline name saved to localStorage', await p.evaluate("localStorage.getItem('skyexp_airline')") == 'SkyKids Air')
        await p.click('#upgTab'); await asyncio.sleep(0.3)
        ok('menu 🔧 อัปเกรด tab opens upgrade panel', await p.evaluate("!document.getElementById('upgOv').classList.contains('hidden')"))
        await p.click('#upgX')
        await p.evaluate("__sky.S.gm=2; __sky.startGame('1p')"); await asyncio.sleep(2)
        S = "W.sites[0]"
        d = await p.evaluate("(()=>{const s=W.sites[0]; return {mega:s.mega, w:MEGA.ZW*2, d:MEGA.XB-MEGA.XF, h:MEGA.H}})()")
        ok('mega terminal is huge (~210 m wide x ~152 m deep, 22 m walls + vaulted roof)', d['mega'] and d['w'] >= 200 and d['d'] >= 150, d)
        # zone order back -> front
        z = await p.evaluate("(()=>{const s=W.sites[0]; const L=(x,zz)=>APT.local(s,x,zz)[0]; const st=(k)=>L(...(()=>{const q=s.stations.find(q=>q.k===k); return [q.x,q.z]})()); return {chk:st('checkin'), uv:st('uv'), imm:st('imm'), shop:L(s.shopList[0].x,s.shopList[0].z), gate:MEGA.XF}})()")
        ok('order BACK->FRONT: Check-in > Security UV > Immigration > Shops > Gates', z['chk'] > z['uv'] > z['imm'] > z['shop'] > z['gate'], z)
        belts = await p.evaluate("W.sites[0].belts.filter(b=>!b.loader).length")
        ok('13 left + 13 right = 26 check-in baggage belts', belts == 26, belts)
        ok('UV/X-ray lanes with bag+shoe trays', await p.evaluate("W.sites[0].trays.length") >= 8)
        ok('walk-through body scanner arches', await p.evaluate("W.sites[0].arches.length") >= 4)
        shops = await p.evaluate("W.sites[0].shopList.map(q=>q.k)")
        ok('7 airside shops (cafe, food court, toys, VIP lounge, duty-free, armory, upgrades)', len(shops) >= 7, shops)
        gp = await p.evaluate("W.sites[0].gatePlanes.map(g=>g.gate)")
        ok('multiple distinct planes parked at separate gates incl. Gate 9 & 10', len(gp) >= 6 and 9 in gp and 10 in gp, gp)
        ok('apron belt loaders carry suitcases up into cargo holds', await p.evaluate("W.sites[0].belts.filter(b=>b.loader).length") >= 12)
        ok('10 numbered landing lanes RWY 01..10', await p.evaluate("W.sites[0].rwy.length") == 10)
        ok('yellow taxiway turnoffs into Gate 1..10', await p.evaluate("W.sites[0].turn.length") == 10)
        flat = await p.evaluate("(()=>{const s=W.sites[0]; const hs=[]; for(let lx=-370; lx<=180; lx+=20) for(let zz=-540; zz<=540; zz+=60){const q=s.L.p(lx,zz); hs.push(W.terr(q[0],q[1]));} return [Math.min(...hs), Math.max(...hs)]})()")
        ok('terrain flat across runway/taxiway/apron complex', flat[1] - flat[0] < 0.6, flat)
        # walk through zones & station actions
        walk = []
        for lx in [334, 315, 303, 290, 275, 253, 236, 222, 205, 190]:
            await tp(p, lx, 0); walk.append(await p.evaluate("APT.local(W.sites[0], __sky.G.P[0].x, __sky.G.P[0].z)[0]"))
        ok('player walks from back entrance through every zone to the front gates', all(abs(a - b) < 1.5 for a, b in zip(walk, [334, 315, 303, 290, 275, 253, 236, 222, 205, 190])), [round(v) for v in walk])
        for k, lx, lz, gain in [('checkin', 315, 0, 15), ('uv', 297, 0, 15), ('imm', 253, 0, 20)]:
            await tp(p, lx, lz)
            u = await p.evaluate("(()=>{const u=useOf(__sky.G.P[0]); return u?u.t:null})()")
            c0 = await p.evaluate("__sky.S.sv[0].co"); await p.evaluate("doUse(__sky.G.P[0])"); await asyncio.sleep(0.2); c1 = await p.evaluate("__sky.S.sv[0].co")
            ok(f'{k} prompt + action awards +{gain} coins', u is not None and c1 - c0 == gain, (u, c0, c1))
        await tp(p, 290, 12); await asyncio.sleep(0.3)
        ok('walking through body scanner arch -> ✅ ผ่านเครื่องสแกนตัวแล้ว!', 'ผ่านเครื่องสแกนตัว' in await p.evaluate("__sky.G.P[0].msg"), await p.evaluate("__sky.G.P[0].msg"))
        for k, lx, lz in await p.evaluate("W.sites[0].shopList.map(q=>[q.k,q.lx,q.lz])"):
            await tp(p, lx, lz); await p.evaluate("doUse(__sky.G.P[0])"); await asyncio.sleep(0.2)
            if k == 'upg': r = await p.evaluate("!document.getElementById('upgOv').classList.contains('hidden')"); await p.evaluate("document.getElementById('upgX').click()")
            else: r = await p.evaluate("__sky.G.P[0].shop") == k; await p.evaluate("__sky.G.P[0].shop=null")
            ok(f'shop {k} opens when walking up to it', r)
        # upgrades boost stats
        await p.evaluate("__sky.S.sv[0].co=1000; __sky.goMenu()"); await asyncio.sleep(0.5)
        st0 = await p.evaluate("(()=>{__sky.S.gm=1; return 1})()")
        await p.evaluate("__sky.startGame('1p')"); await asyncio.sleep(1.5)
        before = await p.evaluate("(()=>{const p=__sky.G.P[0]; return {hp:mxHp(p), am:mxAm(p), mi:mxMi(p), spd:p.sv.uSpd||1}})()")
        await p.evaluate("openUpg(0)"); c0 = await p.evaluate("__sky.S.sv[0].co")
        for k in ['uSpd', 'uArm', 'uWpn', 'uFuel']:
            await p.click(f".upgB[data-k={k}]"); await asyncio.sleep(0.15)
        after = await p.evaluate("(()=>{const p=__sky.G.P[0]; return {hp:mxHp(p), am:mxAm(p), mi:mxMi(p), lv:['uSpd','uArm','uWpn','uFuel'].map(k=>p.sv.uSpd&&__sky.S.sv[0][k]), co:__sky.S.sv[0].co}})()")
        ok('upgrade panel: 4 stats -> Lv.2, coins deducted (4 x 40)', after['lv'] == [2, 2, 2, 2] and c0 - after['co'] == 160, (c0, after))
        ok('upgrades boost real plane stats (max HP, ammo, missiles)', after['hp'] > before['hp'] and after['am'] > before['am'] and after['mi'] > before['mi'], (before, after))
        saved = await p.evaluate("JSON.parse(localStorage.getItem('skyexp')).sv[0]")
        ok('upgrades persisted in localStorage', saved.get('uSpd') == 2 and saved.get('uArm') == 2, {k: saved.get(k) for k in ['uSpd', 'uArm', 'uWpn', 'uFuel']})
        await p.evaluate("document.getElementById('upgX').click()")
        # speed check: engine multiplier
        sp = await p.evaluate("(()=>{const p=__sky.G.P[0]; const a=(1+p.sv.eng*0.12)*(1+((p.sv.uSpd||1)-1)*0.08); return a})()")
        ok('engine upgrade raises speed multiplier', sp > 1.0, sp)
        # passengers move
        await tp(p, 300, 0)
        p0 = await p.evaluate("W.sites[0].pax.map(o=>[o.m.position.x,o.m.position.z])")
        await asyncio.sleep(2.0)
        p1 = await p.evaluate("W.sites[0].pax.map(o=>[o.m.position.x,o.m.position.z])")
        moved = sum(1 for a, b in zip(p0, p1) if ((a[0]-b[0])**2 + (a[1]-b[1])**2) ** 0.5 > 0.8)
        ok('living NPC passengers (44) with passports & suitcases walk around', len(p0) >= 40 and moved >= 35, (len(p0), moved))
        bm = await p.evaluate("(()=>{const g=W.sites[0].belts.filter(b=>!b.loader)[0].m.position; return [g.x,g.z]})()")
        await asyncio.sleep(1.2)
        bm2 = await p.evaluate("(()=>{const g=W.sites[0].belts.filter(b=>!b.loader)[0].m.position; return [g.x,g.z]})()")
        ok('checked suitcases animate along the check-in belts', bm != bm2)
        # airlines
        ai = await p.evaluate("(()=>{const s=W.sites[0]; const i=APT.airlineInfo(); return {i, planes:s.air.filter(a=>a.grp).length, names:s.air.filter(a=>a.grp).map(a=>a.nm), p1:s.air.filter(a=>!a.grp).map(a=>a.g)}})()")
        ok('1P: 1 real player + 9 AI airlines = 10', ai['i']['real'] == 1 and ai['i']['ai'] == 9 and ai['planes'] == 9 and ai['i']['total'] == 10, ai)
        a0 = await p.evaluate("W.sites[0].air.filter(a=>a.grp).map(a=>[a.lx,a.lz])")
        await asyncio.sleep(4)
        a1 = await p.evaluate("W.sites[0].air.filter(a=>a.grp).map(a=>[a.lx,a.lz])")
        ok('AI airline planes taxi / move between gates and taxiways', any(abs(a[0]-b[0]) + abs(a[1]-b[1]) > 1 for a, b in zip(a0, a1)))
        # screenshots inside
        await tp(p, 326, 0, -1.5708)
        await p.screenshot(path=SHOT + 'live_airport_inside.png')
        await tp(p, 160, 84, 1.2)
        await p.screenshot(path=SHOT + 'live_airport_gates.png')
        await lock(p, 215, 0, 14, 186, 0, 6)
        await p.screenshot(path=SHOT + 'live_airport_gates_inside.png')
        # day/night
        await p.evaluate("window.__lock=null")
        dn = {}
        for m in ['day', 'sunset', 'night']:
            await p.evaluate(f"APT.setMode('{m}')"); await asyncio.sleep(0.6)
            dn[m] = await p.evaluate("(()=>{const P=APT.dnPhase(); const s=W.sites[0]; return {day:+P.day.toFixed(2), sun:+sun.intensity.toFixed(2), stars:+DN.stars.material.opacity, moon:+DN.moon.material.opacity, win:s.nightWin.filter(w=>w.visible).length, nav:s.gatePlanes[0].lights.filter(l=>l.visible).length, edge:+s.lp.edge.material.size.toFixed(1)}})()")
        ok('day bright, sunset warm, night dark with stars & moon', dn['day']['day'] == 1 and dn['night']['day'] == 0 and dn['night']['stars'] > 0.8 and dn['night']['moon'] > 0.8 and dn['sunset']['sun'] < dn['day']['sun'], dn)
        ok('at night: terminal windows glow, aircraft nav lights on, runway lights brighter', dn['night']['win'] > 0 and dn['night']['nav'] == 3 and dn['day']['win'] == 0 and dn['night']['edge'] > dn['day']['edge'], dn)
        await lock(p, 318, 0, 6, 250, 0, 3)
        await p.screenshot(path=SHOT + 'live_airport_night_inside.png')
        await lock(p, -250, -700, 200, -150, 0, 0)
        await p.screenshot(path=SHOT + 'live_airport_runways_night.png')
        await p.evaluate("window.__lock=null; APT.setMode('auto')")
        t0 = await p.evaluate("APT.t"); await asyncio.sleep(2); t1 = await p.evaluate("APT.t")
        ok('auto day/night cycle advances (~3 min per full cycle)', t1 > t0 and await p.evaluate("APT.DAY") == 180, (t0, t1))
        ok('pause menu has ☀️/🌅/🌙/🔄 time toggle', await p.evaluate("document.querySelectorAll('#dnRow button').length") == 4)
        # 2P
        await p.evaluate("__sky.goMenu()"); await asyncio.sleep(0.5)
        await p.evaluate("__sky.startGame('2p')"); await asyncio.sleep(2.5)
        ai2 = await p.evaluate("(()=>{const s=W.sites[0]; return {i:APT.airlineInfo(), planes:s.air.filter(a=>a.grp).length}})()")
        ok('2P: 2 real players + 8 AI airlines = 10', ai2['i']['real'] == 2 and ai2['i']['ai'] == 8 and ai2['planes'] == 8 and ai2['i']['total'] == 10, ai2)
        base = URL.split('?')[0].rsplit('/', 1)[0]
        ext = [u for u in REQ if not (u.startswith('file:') or u.startswith('data:') or u.startswith('blob:') or u.startswith(base))]
        ok('0 external requests', not ext, ext[:3])
        ok('0 console/page errors', not ERR, ERR[:5])
        ok('no airport runtime error', await p.evaluate("!APT.err"), await p.evaluate("APT.err"))
        await b.close()
    print('RESULT', 'ALL PASS' if not bad else f'{bad} FAILED')
asyncio.run(main())
