# extra views: nuke cloud from far, terminal with passengers + shop, tower, cockpit
import sys; sys.path.insert(0, '/workspace/sky-explorer-combat-2p/test')
from h import *
URL = sys.argv[1] if len(sys.argv) > 1 else FILE
OUT = sys.argv[2] if len(sys.argv) > 2 else '/tmp/'
async def main():
    async with async_playwright() as pw:
        b = await launch(pw); c = await ctx(b, 844, 390); p = await page(c, URL); await asyncio.sleep(5); await p.screenshot(path='/tmp/x_menu_l.png')
        await p.evaluate("__sky.S.ac[0]=5;__sky.S.gm=2"); await p.click('#b1p'); await asyncio.sleep(4.5)
        await p.evaluate("()=>{const s=__sky.W.sites[0],q=__sky.G.P[0];__sky.spawnAt(q,s,0,true);const f=(s.seats&&s.seats[0])||s.tcen;const b=s.seats[2]||f;window.SE=s.seats;q.x=3219.2;q.z=1736;;q.y=s.h+.1;q.yaw=q.camYaw=2.75;q.camP=.02;q.msgT=0}"); await asyncio.sleep(1.2); await p.screenshot(path=OUT + 'live_onfoot_airport.png')
        await p.evaluate("()=>{const s=__sky.W.sites[0],h=s.shops[0],q=__sky.G.P[0];q.x=h.x-10;q.z=h.z-12;q.y=s.h+.1;q.yaw=q.camYaw=2.45;q.camP=.02}"); await asyncio.sleep(1); await p.screenshot(path=OUT + 'live_shop_inside.png')
        await p.evaluate("()=>{const s=__sky.W.sites[0],q=__sky.G.P[0];q.x=s.enter.x-34;q.z=s.enter.z-26;q.y=s.h+.1;q.yaw=q.camYaw=1.2;q.camP=-.05}"); await asyncio.sleep(1); await p.screenshot(path='/tmp/x_out.png')
        await p.evaluate("()=>{const s=__sky.W.sites[0],q=__sky.G.P[0];q.x=s.lift.x;q.z=s.lift.z;q.y=s.h+.1}"); await asyncio.sleep(.5); await p.touchscreen.tap(*(await mid(p, '#pane0 .bt[data-b="use"]'))); await asyncio.sleep(1.5); print(await p.evaluate('JSON.stringify(SE)')); print('tower y', (await st(p))[0]['y']); await p.screenshot(path='/tmp/x_tower.png')
        FLY = "([x,z,h,yaw])=>{const q=__sky.G.P[0];q.foot=false;q.cr=null;q.x=x;q.z=z;q.y=h;q.yaw=yaw;q.pitch=0;q.roll=.12;q.gnd=false;q.spd=60;q.thr=.7;q.rpm=1;q.vy=0;q.camOk=false;q.hp=120;q.grace=60;q.nk=2}"
        await p.evaluate(FLY, [-900, -900, 330, .9]); await asyncio.sleep(.4); await p.evaluate("()=>{const q=__sky.G.P[0];__sky.EN.filter(e=>!e.dead&&e.ty<2).slice(0,2).forEach((e,i)=>{e.x=q.x+Math.sin(q.yaw+i*.12-.04)*(170+i*50);e.z=q.z-Math.cos(q.yaw+i*.12-.04)*(170+i*50);e.y=q.y+8;e.yaw=q.yaw;e.hp=i?60:200})}"); await asyncio.sleep(.9)
        await p.locator('#pane0 .bt[data-b=fire]').dispatch_event('pointerdown', {'pointerId': 60}); await asyncio.sleep(.25); await p.locator('#pane0 .bt[data-b=mis]').dispatch_event('pointerdown', {'pointerId': 61}); await asyncio.sleep(.35); await p.screenshot(path=OUT + 'live_flight_combat.png'); await p.locator('#pane0 .bt[data-b=fire]').dispatch_event('pointerup', {'pointerId': 60})
        q = await p.evaluate("()=>{const f=__sky.W.forts[0];return [f.x,f.z+1500,420,0]}"); await p.evaluate(FLY, q); await asyncio.sleep(.3); await p.locator('#pane0 .bt[data-b=nuke]').dispatch_event('pointerdown', {'pointerId': 62}); k = 0
        for i in range(60):
            await asyncio.sleep(.25); 
            if await p.evaluate('__sky.G.flash') > 0.02: break
        await p.evaluate("()=>{const f=__sky.NKF[0].g.position,q=__sky.G.P[0];q.x=f.x;q.z=f.z+1500;q.y=330;q.yaw=0;q.pitch=0;q.roll=0;q.camOk=false}"); await asyncio.sleep(1.3); await p.screenshot(path='/tmp/x_nuke.png'); await asyncio.sleep(1.5); await p.screenshot(path=OUT + 'live_nuke.png')
        await p.locator('#pane0 [data-a=cam]').dispatch_event('pointerdown', {'pointerId': 63}); await asyncio.sleep(1); await p.screenshot(path='/tmp/x_cock.png'); await p.locator('#pane0 .map').dispatch_event('pointerdown', {'pointerId': 64}); await asyncio.sleep(.7); await p.screenshot(path='/tmp/x_big.png')
        await b.close(); print('ERR', ERR)
asyncio.run(main())
