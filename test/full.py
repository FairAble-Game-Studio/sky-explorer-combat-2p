# usage: full.py [url]   real touch input, emulated mobile Chrome
import sys; sys.path.insert(0, '/workspace/sky-explorer-combat-2p/test')
from h import *
URL = sys.argv[1] if len(sys.argv) > 1 else FILE
R = []
def ok(n, v, d=''): R.append((n, bool(v))); print('PASS' if v else 'FAIL', n, d, flush=True)
async def wait(p, js, t=20):
    try: await p.wait_for_function(js, timeout=t * 1000); return True
    except Exception: return False
B = lambda n, i=0: f'#pane{i} .bt[data-b="{n}"]'
async def main():
    async with async_playwright() as pw:
        b = await launch(pw); c = await ctx(b); p = await page(c, URL); T = Touch(p); await asyncio.sleep(3)
        await p.evaluate("__sky.S.ac[0]=5"); await p.click('#b1p'); await asyncio.sleep(1.5); a = (await st(p))[0]
        ok('starts parked on apron', a['gnd'] and not a['foot'])
        # takeoff with touch: hold throttle + push stick up
        x, y = await mid(p, B('up')); jx, jy = await mid(p, '#pane0 .joy')
        await T.down(1, x, y); await asyncio.sleep(3); await T.down(2, jx, jy); await T.move(2, jx, jy - 40)
        r = await wait(p, '__sky.st()[0].agl>60', 40); q = (await st(p))[0]; ok('takeoff by touch, two fingers', r, (round(q['agl']), round(q['spd'])))
        await T.move(2, jx + 45, jy); y0 = q['yaw']; await asyncio.sleep(4); q = (await st(p))[0]; ok('turn right with stick', q['yaw'] - y0 > 0.2 or q['yaw'] - y0 < -3, round(q['yaw'] - y0, 2)); await T.up(2); await T.up(1)
        # combat, air: bring an enemy jet in front
        j = await p.evaluate("""()=>{const q=__sky.G.P[0],e=__sky.EN.find(e=>!e.dead&&(e.ty==0||e.ty==1));q.x=0;q.z=0;q.y=420;q.yaw=0;q.pitch=0;q.roll=0;q.spd=70;q.thr=.6;q.grace=30;q.camOk=false;e.x=8;e.y=425;e.z=-230;e.yaw=0;e.hp=30;window.TE=e;return e.ty}""")
        x, y = await mid(p, B('fire')); a0 = (await st(p))[0]; await T.down(1, x, y)
        hold = "TE.dead>0||(()=>{if(!TE.dead){const q=__sky.G.P[0];TE.x=q.x+Math.sin(q.yaw)*200;TE.z=q.z-Math.cos(q.yaw)*200;TE.y=q.y+q.vy*.3}})()"
        await asyncio.sleep(0.6); nb = await p.evaluate('__sky.BL.length'); await p.screenshot(path='/tmp/f_gun.png')
        r = await wait(p, hold, 25); q = (await st(p))[0]; await T.up(1); ok('visible bullets + ammo counts down', nb > 0 and q['am'] < a0['am'], (nb, q['am'])); ok('cannon kills enemy jet', r and q['kills'] > a0['kills'], q['kills'])
        await p.evaluate("""()=>{const q=__sky.G.P[0],e=__sky.EN.find(e=>!e.dead&&(e.ty==0||e.ty==1));q.y=420;q.pitch=0;e.x=q.x+Math.sin(q.yaw)*300;e.z=q.z-Math.cos(q.yaw)*300;e.y=q.y;e.hp=30;window.TE=e}""")
        lk = await wait(p, '__sky.G.P[0].lock', 8); await p.screenshot(path='/tmp/f_lock.png'); x, y = await mid(p, B('mis')); k0 = (await st(p))[0]; await T.down(1, x, y); await asyncio.sleep(.15); await T.up(1)
        await asyncio.sleep(.4); await p.screenshot(path='/tmp/f_mis.png'); r = await wait(p, 'TE.dead>0', 25); q = (await st(p))[0]; ok('lock-on + homing missile kill', lk and r and q['kills'] > k0['kills'] and q['mi'] < 6, (q['kills'], q['mi']))
        # ground target
        await p.evaluate("""()=>{const q=__sky.G.P[0],e=__sky.EN.find(e=>!e.dead&&e.ty==2)||__sky.EN.find(e=>!e.dead&&e.ty==4);window.TE=e;q.x=e.x;q.z=e.z+380;q.y=e.y+90;q.yaw=0;q.pitch=-.2;q.roll=0;q.spd=60;q.grace=30;q.mi=4;e.hp=Math.min(e.hp,60);q.camOk=false}""")
        lk = await wait(p, '__sky.G.P[0].lock', 6)
        for _ in range(3):
            await T.down(1, x, y); await asyncio.sleep(.15); await T.up(1); await asyncio.sleep(.8)
        g = await p.evaluate('[TE.ty,TE.dead]'); k1 = (await st(p))[0]['kills']; ok('missile kills ground target', k1 > q['kills'], (g, k1))
        # nuke
        await p.evaluate("""()=>{const f=__sky.W.forts[0],q=__sky.G.P[0];q.x=f.x;q.z=f.z+1050;q.y=320;q.yaw=0;q.pitch=0;q.roll=0;q.spd=60;q.grace=60;q.camOk=false;q.nk=2}"""); await asyncio.sleep(.5)
        al = await p.evaluate('__sky.EN.filter(e=>!e.dead).length'); h0 = (await st(p))[0]; x, y = await mid(p, B('nuke')); await T.down(1, x, y); await asyncio.sleep(.2); await T.up(1)
        r = await wait(p, '__sky.EN.filter(e=>!e.dead).length<%d' % (al - 3), 40); await asyncio.sleep(1.2); await p.evaluate('__sky.G.P[0].camYaw=Math.atan2(__sky.W.forts[0].x-__sky.G.P[0].x,-(__sky.W.forts[0].z-__sky.G.P[0].z))'); await p.screenshot(path='/tmp/f_nuke.png'); q = (await st(p))[0]
        ok('nuke wipes fort, friendly unharmed', r and q['hp'] >= h0['hp'] - 1 and q['nk'] == 1, (al, await p.evaluate('__sky.EN.filter(e=>!e.dead).length'), q['hp'], q['nk'], q['kills']))
        # landing: on final, 700 m out, then only the brake button (Flight Assist flares)
        await p.evaluate("""()=>{const s=__sky.W.sites[0],q=__sky.G.P[0],a=s.rot||0,yaw=s.yaw;window.LS=s;q.yaw=yaw;q.x=s.x-Math.sin(yaw)*760;q.z=s.z+Math.cos(yaw)*760;q.y=s.h+42;q.pitch=0;q.roll=0;q.spd=42;q.thr=.35;q.vy=0;q.camOk=false}""")
        x, y = await mid(p, B('dn')); await T.down(1, x, y); r = await wait(p, '__sky.G.P[0].gnd', 40); await p.screenshot(path='/tmp/f_land.png'); r2 = await wait(p, '__sky.G.P[0].spd<1.5', 25); await T.up(1); q = (await st(p))[0]; ok('runway landing and stop', r and r2 and not q['dead'], (round(q['x']), round(q['z']), q['hp']))
        await p.screenshot(path='/tmp/f_exitbtn.png'); x, y = await mid(p, B('exit')); await p.touchscreen.tap(x, y); await asyncio.sleep(.8); q = (await st(p))[0]; ok('exit aircraft', q['foot']); xs = q['x'], q['z']; await p.screenshot(path='/tmp/f_foot.png')
        ok('pilot key badge visible', await p.locator('#pane0 .key').is_visible())
        await T.down(2, jx, jy); await T.move(2, jx + 30, jy - 45); await asyncio.sleep(1.2); await T.up(2); q = (await st(p))[0]; import math; d = math.dist(xs, (q['x'], q['z'])); ok('walk', d > 3, round(d, 1))
        y0 = q['y']; await T.down(1, *(await mid(p, B('jump')))); m = 0
        for _ in range(8): await asyncio.sleep(.06); m = max(m, (await st(p))[0]['y'] - y0)
        await T.up(1); ok('jump', m > .5, round(m, 2))
        await p.evaluate("()=>{const q=__sky.G.P[0];q.x=q.cr.x+7;q.z=q.cr.z}"); await asyncio.sleep(.5); u = await p.locator(B('exit')).inner_text(); await p.screenshot(path='/tmp/f_board.png'); vis = await p.locator(B('exit')).is_visible(); await p.touchscreen.tap(*(await mid(p, B('exit')))); await asyncio.sleep(.6); ok('board again', not (await st(p))[0]['foot'], (vis, u))
        # passengers by taxi
        await p.evaluate("()=>{const s=__sky.W.sites[0],q=__sky.G.P[0];__sky.setCraft(q,1);__sky.spawnAt(q,s,0,false);q.x=s.zone.x;q.z=s.zone.z}"); r = await wait(p, '__sky.G.P[0].pax.length>0', 15); await asyncio.sleep(1.5); q = (await st(p))[0]; await p.screenshot(path='/tmp/f_pax.png'); ok('taxi pick-up', r, q['pax']); s0 = q['score'], q['co']
        await p.evaluate("()=>{const q=__sky.G.P[0],s=__sky.W.sites[q.pax[0]];q.x=s.zone.x;q.z=s.zone.z;q.y=s.h}"); r = await wait(p, '__sky.G.P[0].deliv>0', 20); await asyncio.sleep(.4); await p.screenshot(path='/tmp/f_drop.png'); q = (await st(p))[0]; ok('drop-off adds score + coins', r and q['score'] > s0[0] and q['co'] > s0[1], (s0, q['score'], q['co'], q['deliv']))
        # passengers by foot (escort)
        await p.evaluate("()=>{const s=__sky.W.sites[3],q=__sky.G.P[0];q.pax=[];__sky.spawnAt(q,s,0,true);q.x=s.queue[0].x;q.z=s.queue[0].z;q.y=s.h+.2}"); await asyncio.sleep(.5); await p.touchscreen.tap(*(await mid(p, B('use')))); r = await wait(p, '__sky.G.P[0].fol.length>0', 5); await asyncio.sleep(1); await p.screenshot(path='/tmp/f_escort.png'); q = (await st(p))[0]; ok('escort on foot', r, q['fol']); await asyncio.sleep(1)
        await p.evaluate("()=>{const q=__sky.G.P[0];q.x=q.cr.x+6;q.z=q.cr.z+2}"); await asyncio.sleep(.5); await p.touchscreen.tap(*(await mid(p, B('exit')))); await asyncio.sleep(1); q = (await st(p))[0]; ok('escorted passengers board', q['pax'] > 0 and not q['foot'], q['pax'])
        # terminal walk + shop purchase
        await p.evaluate("()=>{const s=__sky.W.sites[0],q=__sky.G.P[0];q.pax=[];__sky.spawnAt(q,s,0,true);q.x=s.enter.x-8;q.z=s.enter.z;q.y=s.h+.1;q.yaw=q.camYaw=Math.PI/2;q.camP=0;q.sv.co=500}"); await T.down(2, jx, jy); await T.move(2, jx, jy - 50); await asyncio.sleep(3.2); await T.up(2); q = (await st(p))[0]; s = await p.evaluate("[__sky.W.sites[0].enter.x,__sky.W.sites[0].h]"); await p.screenshot(path='/tmp/f_term.png'); ok('walk through terminal door', q['x'] > s[0] + 4 and abs(q['y'] - s[1]) < 1.2, round(q['x'] - s[0], 1))
        for k in ('cafe', 'arms', 'hangar', 'duty'):
            await p.evaluate("(k)=>{const h=__sky.W.sites[0].shops.find(o=>o.k==k),q=__sky.G.P[0];q.x=h.x;q.z=h.z;q.hp=60;q.camOk=false}", k); await asyncio.sleep(.6); await p.touchscreen.tap(*(await mid(p, B('use')))); await asyncio.sleep(.5); await p.screenshot(path=f'/tmp/f_{k}.png'); c0 = (await st(p))[0]['co']; it = p.locator('#pane0 .shop [data-buy]').first; await it.dispatch_event('pointerdown', {'pointerId': 77, 'bubbles': True}); await asyncio.sleep(.4); c1 = (await st(p))[0]['co']; ok('shop ' + k + ' buy', c1 < c0, (c0, c1)); await p.locator('#pane0 .shop .cl').dispatch_event('pointerdown', {'pointerId': 78}); await asyncio.sleep(.3)
        # on-foot fight
        await p.evaluate("()=>{const e=__sky.EN.find(e=>!e.dead&&e.ty==5)||(()=>{const e=__sky.EN.find(e=>e.ty==5);e.dead=0;e.hp=20;e.x=e.hx;e.y=e.hy;e.z=e.hz;return e})(),q=__sky.G.P[0];window.TE=e;e.hp=20;q.x=e.x;q.z=e.z+11;q.y=e.y+.2;q.yaw=q.camYaw=0;q.grace=20;q.hp=100;q.camOk=false}"); await asyncio.sleep(.4); k0 = (await st(p))[0]; await T.down(1, *(await mid(p, B('fire')))); await asyncio.sleep(.5); await p.screenshot(path='/tmp/f_guard.png'); r = await wait(p, 'TE.dead>0', 12); await T.up(1); q = (await st(p))[0]; ok('on-foot blaster beats guard bot', r and q['kills'] > k0['kills'] and q['amF'] < 40, (q['kills'], q['amF']))
        # peaceful / passenger mode hides weapons
        await p.evaluate('__sky.setGm(0)'); await asyncio.sleep(.5); v = [await p.locator(B(n)).is_visible() for n in ('fire', 'mis', 'nuke')] + [await p.locator('#pane0 .nv .am').is_visible()]; await p.evaluate("()=>{const q=__sky.G.P[0];__sky.setCraft(q,5);__sky.spawnAt(q,__sky.W.sites[0],0,false)}"); await asyncio.sleep(.5); v += [await p.locator(B(n)).is_visible() for n in ('fire', 'mis', 'flare', 'nuke')]; await p.screenshot(path='/tmp/f_peace.png'); ok('Passenger Mode hides weapons + ammo', not any(v), v)
        await p.evaluate('__sky.setGm(1)'); await asyncio.sleep(.5); ok('Combat Mode shows them again', await p.locator(B('fire')).is_visible() and await p.locator('#pane0 .nv .am').is_visible())
        # death + respawn
        await p.evaluate("()=>{const q=__sky.G.P[0];q.grace=0;q.x=0;q.z=0;q.y=500;q.gnd=false;q.spd=60;q.hp=1}"); await p.evaluate("__sky.G.P[0].hp=0;"); await asyncio.sleep(.2)
        # cockpit
        await p.evaluate("()=>{const q=__sky.G.P[0];q.hp=120;q.dead=0;q.y=300;q.cock=false}"); await p.locator('#pane0 [data-a=cam]').dispatch_event('pointerdown', {'pointerId': 79}); await asyncio.sleep(1); await p.screenshot(path='/tmp/f_cock.png'); ok('cockpit view toggles', await p.evaluate('__sky.G.P[0].cock'))
        await b.close(); print('ERR', ERR[:12]); ok('no page/console errors', not ERR); ext = [u for u in REQ if not u.startswith(('file:', 'data:', 'blob:', LIVE))]; ok('no external requests', not ext, ext[:3])
        print(sum(v for _, v in R), '/', len(R), [n for n, v in R if not v])
asyncio.run(main())
