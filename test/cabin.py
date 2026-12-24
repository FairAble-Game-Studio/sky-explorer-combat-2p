
# usage: cabin.py [url]   walkable airplane cabin (🚶 เดินในเครื่อง), autopilot, seated passengers, seat view, eject/parachute
import sys, asyncio; sys.path.insert(0, '/workspace/sky-explorer-combat-2p/test')
from h import *
URL = sys.argv[1] if len(sys.argv) > 1 else FILE
SHOT = '/workspace/sky-explorer-combat-2p/test/'
R = []
def ok(n, v, d=''): R.append((n, bool(v))); print('PASS' if v else 'FAIL', n, d, flush=True)
async def wait(p, js, t=20):
    try: await p.wait_for_function(js, timeout=t * 1000); return True
    except Exception: return False
B = lambda n, i=0: f'#pane{i} .bt[data-b="{n}"]'
async def tap(p, sel): await p.touchscreen.tap(*(await mid(p, sel)))
async def main():
    async with async_playwright() as pw:
        b = await launch(pw); c = await ctx(b); p = await page(c, URL); T = Touch(p); await asyncio.sleep(3)
        await p.evaluate("__sky.S.ac[0]=0;__sky.S.gm=2"); await p.click('#b1p'); await asyncio.sleep(1.5)
        # ---- ground: choice between cabin and exiting ----
        vis = await p.locator(B('cab')).is_visible(); txt = await p.locator(B('cab')).inner_text() if vis else ''
        ok('ground: 🚶 เดินในเครื่อง button visible in cockpit', vis and 'เดินในเครื่อง' in txt, txt)
        ok('ground: 🚪 ลงเครื่อง (exit outside) still visible', await p.locator(B('exit')).is_visible() and 'ลงเครื่อง' in await p.locator(B('exit')).inner_text())
        await tap(p, B('cab')); await asyncio.sleep(1.2); s = (await st(p))[0]
        ok('ground: enter cabin on the ground', s['cab'] and not s['foot'], (s['cab'], s['msg']))
        ok('ground: cabin buttons 💺 นั่งดูวิว / 👋 ทักทายผู้โดยสาร / ✈️ กลับห้องนักบิน / 🚪 ลงจากเครื่อง', all([await p.locator(B(n)).is_visible() for n in ('seat', 'hi', 'exit', 'ej')]) and 'กลับห้องนักบิน' in await p.locator(B('exit')).inner_text() and 'ลงจากเครื่อง' in await p.locator(B('ej')).inner_text())
        ok('ground: no autopilot badge while parked', not await p.locator('#pane0 .apb').is_visible())
        await tap(p, B('exit')); await asyncio.sleep(.8); s = (await st(p))[0]
        ok('ground: ✈️ กลับห้องนักบิน returns to pilot seat', not s['cab'] and not s['foot'], (s['cab'], s['foot']))
        # ---- board passengers at the airport, then see them seated ----
        await p.evaluate("(()=>{const s=__sky.W.sites[0],q=__sky.G.P[0];q.x=s.zone.x;q.z=s.zone.z;q.spd=0})()")
        r = await wait(p, '__sky.G.P[0].pax.length>=4', 20); n = (await st(p))[0]['pax']
        ok('passengers board the plane at the airport', r and n >= 4, n)
        await tap(p, B('cab')); await asyncio.sleep(1.2); s = (await st(p))[0]; n = s['pax']
        cnt = await p.evaluate("CABINS[0].pax.filter(o=>o.visible).length")
        ok('cabin shows seated passengers = boarded count', s['cab'] and cnt == n and s['cabPax'] == n, (cnt, n))
        crew = await p.evaluate("[CABINS[0].mate.root.visible, !!CABINS[0].att]")
        ok('co-pilot in cockpit + flight attendant in cabin', crew[0] and crew[1], crew)
        # greet
        await p.evaluate("(()=>{const q=__sky.G.P[0],L=CABINS[0].L;q.cz=L.seats[0].z;q.cx=0})()"); await asyncio.sleep(.3)
        await tap(p, B('hi')); await asyncio.sleep(.4)
        ok('👋 ทักทายผู้โดยสาร makes a passenger wave', await p.evaluate("__sky.G.P[0].wv > G.t"))
        # sit and stand
        await tap(p, B('seat')); await asyncio.sleep(1); s = (await st(p))[0]
        ok('💺 นั่งดูวิว sits in a passenger seat', s['sit'] >= 0 and 'ลุกขึ้น' in await p.locator(B('seat')).inner_text(), s['sit'])
        await tap(p, B('seat')); await asyncio.sleep(.6); s = (await st(p))[0]
        ok('tap again to stand up', s['sit'] == -1 and s['cab'])
        # walk the aisle with the joystick (down = toward the tail)
        jx, jy = await mid(p, '#pane0 .joy'); z0 = (await st(p))[0]['cz']
        await T.down(2, jx, jy); await T.move(2, jx, jy + 50); await asyncio.sleep(1.5); await T.up(2); await asyncio.sleep(.4)
        z1 = (await st(p))[0]['cz']; ok('joystick walks along the cabin aisle', abs(z1 - z0) > 1.0, (round(z0, 2), round(z1, 2)))
        # exit to apron from cabin on ground
        await tap(p, B('ej')); await asyncio.sleep(1); s = (await st(p))[0]
        ok('ground: 🚪 ลงจากเครื่อง from cabin steps outside onto apron', s['foot'] and not s['cab'], (s['foot'], s['cab']))
        await p.evaluate("(()=>{const q=__sky.G.P[0];q.x=q.cr.x+6;q.z=q.cr.z})()"); await asyncio.sleep(.5)
        await tap(p, B('exit')); await asyncio.sleep(.8); ok('back on board with 🔑', not (await st(p))[0]['foot'])
        # ---- mid-flight ----
        await p.evaluate("(()=>{const q=__sky.G.P[0];q.x=0;q.z=0;q.y=420;q.yaw=0.3;q.pitch=0.1;q.roll=0.2;q.spd=70;q.thr=.6;q.gnd=false;q.grace=90})()"); await asyncio.sleep(.6)
        ok('mid-flight: 🚶 เดินในเครื่อง button visible', await p.locator(B('cab')).is_visible())
        ok('mid-flight: 🪂 ดีดตัว eject button visible', await p.locator(B('ej')).is_visible() and 'ดีดตัว' in await p.locator(B('ej')).inner_text())
        await tap(p, B('cab')); await asyncio.sleep(1.5); s = (await st(p))[0]
        ok('mid-flight: entering cabin activates autopilot', s['cab'] and s['ap'] and not s['gnd'], (s['cab'], s['ap']))
        ok('mid-flight: HUD badge 🤖 ออโต้ไพลอตกำลังบิน', await p.locator('#pane0 .apb').is_visible() and 'ออโต้ไพลอต' in await p.locator('#pane0 .apb').inner_text())
        a0 = (await st(p))[0]; await asyncio.sleep(3); a1 = (await st(p))[0]
        moved = ((a1['x'] - a0['x']) ** 2 + (a1['z'] - a0['z']) ** 2) ** .5
        ok('autopilot flies straight and level', abs(a1['y'] - a0['y']) < 6 and abs(a1['yaw'] - a0['yaw']) < 0.05 and abs(a1['roll']) < 0.08 and moved > 60 and not a1['gnd'], (round(a1['y'] - a0['y'], 1), round(moved), round(a1['roll'], 2)))
        cnt = await p.evaluate("CABINS[0].pax.filter(o=>o.visible).length"); ok('mid-flight cabin still shows seated passengers', cnt == a1['pax'] and cnt > 0, (cnt, a1['pax']))
        ok('mid-flight cabin: 🪂 กระโดดร่ม button at cabin door', await p.locator(B('ej')).is_visible() and 'กระโดดร่ม' in await p.locator(B('ej')).inner_text())
        z0 = a1['cz']; await T.down(2, jx, jy); await T.move(2, jx, jy - 50); await asyncio.sleep(1.2); await T.up(2); await asyncio.sleep(.4)
        ok('mid-flight: walk in cabin with joystick', abs((await st(p))[0]['cz'] - z0) > 0.8)
        await tap(p, B('exit')); await asyncio.sleep(1); s = (await st(p))[0]
        ok('mid-flight: ✈️ กลับห้องนักบิน resumes manual flight', not s['cab'] and not s['ap'] and not s['gnd'] and not s['foot'], (s['cab'], s['gnd']))
        # ---- eject with parachute ----
        await tap(p, B('ej')); await asyncio.sleep(1.2); s = (await st(p))[0]
        ok('🪂 ดีดตัว mid-flight: pilot out with parachute', s['foot'] and s['chute'] and not s['cab'], (s['foot'], s['chute']))
        ok('parachute canopy visible', await p.evaluate("!!__sky.G.P[0].para && __sky.G.P[0].para.visible"))
        y0 = s['y']; await asyncio.sleep(2); s = (await st(p))[0]
        ok('parachute floats down slowly', 0 < y0 - s['y'] < 20, round(y0 - s['y'], 1))
        r = await wait(p, '__sky.G.P[0].gnd', 100); await asyncio.sleep(.8); s = (await st(p))[0]
        ok('parachute lands safely on the ground', r and s['foot'] and not s['chute'] and s['hp'] > 50 and not s['dead'], (s['hp'], s['chute']))
        ok('plane respawns parked at nearest airport after landing', await p.evaluate("(()=>{const c=__sky.G.P[0].cr;return !!c && !c.fly})()"))
        # cabin parachute from door mid-air
        await p.evaluate("(()=>{const q=__sky.G.P[0];q.x=q.cr.x+5;q.z=q.cr.z})()"); await asyncio.sleep(.5); await tap(p, B('exit')); await asyncio.sleep(.8)
        await p.evaluate("(()=>{const q=__sky.G.P[0];q.x=0;q.z=0;q.y=300;q.yaw=0;q.spd=70;q.gnd=false;q.grace=90})()"); await asyncio.sleep(.5)
        await tap(p, B('cab')); await asyncio.sleep(1); await tap(p, B('ej')); await asyncio.sleep(1); s = (await st(p))[0]
        ok('mid-air: 🪂 กระโดดร่ม from inside the cabin', s['foot'] and s['chute'] and not s['cab'], (s['foot'], s['chute'], s['cab']))
        r = await wait(p, '__sky.G.P[0].gnd', 100); ok('second parachute lands safely', r and (await st(p))[0]['hp'] > 50)
        # ---- other aircraft types render a cabin ----
        for ac, nm in [(5, 'F-22 fighter'), (11, 'rescue helicopter'), (12, 'Chinook')]:
            await p.evaluate("(a)=>{const q=__sky.G.P[0];__sky.setCraft(q,a);const s=__sky.W.sites[0];__sky.spawnAt(q,s,0,false);enterCabin(q)}", ac); await asyncio.sleep(1)
            ok(nm + ' cabin renders', (await st(p))[0]['cab'] and await p.evaluate("CABINS[0].ac") == ac)
            await p.evaluate("leaveCabin(__sky.G.P[0])"); await asyncio.sleep(.3)
        # ---- 2P split screen: independent cabins ----
        await p.evaluate("__sky.goMenu()"); await asyncio.sleep(1); await p.evaluate("__sky.S.ac=[0,1]"); await p.click('#b2p'); await asyncio.sleep(1.5)
        await tap(p, B('cab', 1)); await asyncio.sleep(1.2)
        st2 = await st(p); ok('2P: P2 walks in own cabin while P1 stays in cockpit', st2[1]['cab'] and not st2[0]['cab'], [q['cab'] for q in st2])
        await tap(p, B('cab', 0)); await asyncio.sleep(1)
        st2 = await st(p); ok('2P: P1 can also enter cabin', st2[0]['cab'] and st2[1]['cab'])
        await p.screenshot(path='/workspace/cabin-work/split_cabin.png')
        ext = [u for u in REQ if not (u.startswith('file:') or u.startswith('data:') or u.startswith('blob:') or u.startswith(LIVE) or 'github.io' in u)]
        ok('0 console/page errors', not ERR, ERR[:3]); ok('0 external requests', not ext, ext[:3])
        await b.close()
    n = sum(v for _, v in R); print(f'CABIN {n}/{len(R)} passed')
asyncio.run(main())
