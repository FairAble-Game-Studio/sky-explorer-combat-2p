import sys, asyncio; sys.path.insert(0, '/workspace/sky-explorer-combat-2p/test')
from h import *
URL = sys.argv[1] if len(sys.argv) > 1 else FILE
bad = 0
def ok(n, v, d=''):
    global bad; bad += not v; print('PASS' if v else 'FAIL', n, d, flush=True)
async def wait(p, js, t=15):
    try: await p.wait_for_function(js, timeout=t * 1000); return True
    except Exception: return False
async def tapc(p, sel):
    b = p.locator(sel).first
    await b.dispatch_event('pointerdown', {'pointerId': 77}); await asyncio.sleep(0.4)
VIS = lambda sel: f"(()=>{{const e=document.querySelector('{sel}'); return !!e && e.style.display!=='none' && e.offsetParent!==null}})()"
TXT = lambda sel: f"(()=>{{const e=document.querySelector('{sel}'); return e ? e.textContent : ''}})()"
SETUP2 = """()=>{const P=__sky.G.P, a=P.find(q=>q.slot===0), b=P.find(q=>q.slot===1);
 if (b.ride>=0) __sky.rideLeave(b); if (a.foot) {} else {}
 const s=__sky.W.sites[0]; __sky.spawnAt(a,s,0,false); __sky.spawnAt(b,s,1,true);
 b.x=a.x+10; b.z=a.z+6; b.y=a.y; a.grace=b.grace=60;}"""
async def main():
    async with async_playwright() as pw:
        br = await launch(pw); c = await ctx(br, 844, 390); p = await page(c, URL, 'sky'); await asyncio.sleep(1.5)
        await p.evaluate("__sky.startGame('2p')"); await asyncio.sleep(1.5)
        await p.evaluate(SETUP2); await asyncio.sleep(0.6)
        ok('2P: P2 on foot near P1 plane sees ✈️ ขึ้นเครื่องของ P1', await p.evaluate(VIS('#pane1 .rideGo')) and 'ขึ้นเครื่องของ P1' in await p.evaluate(TXT('#pane1 .rideGo')), await p.evaluate(TXT('#pane1 .rideGo')))
        await tapc(p, '#pane1 .rideGo')
        r = await p.evaluate("__sky.G.P.find(q=>q.slot===1).ride"); ok('2P: P2 boards P1 plane (ride=0, cabin)', r == 0 and await p.evaluate("__sky.G.P[1].inCabin"), r)
        await asyncio.sleep(0.3)
        ok('2P: passenger badge ✈️ นั่งเครื่องของ P1', 'นั่งเครื่องของ P1' in await p.evaluate(TXT('#pane1 .rideB')), await p.evaluate(TXT('#pane1 .rideB')))
        ok('2P: pilot badge 👥 เพื่อนอยู่บนเครื่อง (P2)', 'เพื่อนอยู่บนเครื่อง' in await p.evaluate(TXT('#pane0 .rideB')), await p.evaluate(TXT('#pane0 .rideB')))
        # P1 takes off and flies
        await p.evaluate("()=>{const a=__sky.G.P.find(q=>q.slot===0); a.gnd=false; a.y+=120; a.spd=55; a.thr=.8; a.rpm=1; window.FL=setInterval(()=>{a.z-=55/30; a.x+=8/30; a.y+=2/30; a.spd=55; a.gnd=false},33)}")
        await asyncio.sleep(2.5)
        d = await p.evaluate("(()=>{const a=__sky.G.P.find(q=>q.slot===0), b=__sky.G.P.find(q=>q.slot===1); return [Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z), a.y, b.ride]})()")
        ok('2P: P2 rides along with P1 in flight', d[0] < 3 and d[1] > 60 and d[2] == 0, [round(v, 1) for v in d])
        cz0 = await p.evaluate("__sky.G.P[1].cz"); await p.evaluate("__sky.PANES[1].J.on=true;__sky.PANES[1].J.y=1"); await asyncio.sleep(1); await p.evaluate("__sky.PANES[1].J.on=false;__sky.PANES[1].J.y=0")
        cz1 = await p.evaluate("__sky.G.P[1].cz"); ok('2P: passenger can walk in the cabin aisle', abs(cz1 - cz0) > 0.5, (round(cz0, 2), round(cz1, 2)))
        await tapc(p, "#pane1 .bt[data-b=seat]"); ok('2P: 💺 นั่งดูวิว seats passenger', await p.evaluate("__sky.G.P[1].sit") >= 0)
        await tapc(p, "#pane1 .bt[data-b=seat]")
        await p.screenshot(path='/workspace/sky-explorer-combat-2p/test/live_ride.png')
        await tapc(p, '#pane1 .rideView'); ok('2P: 👁️ มุมมองนอกเครื่อง toggles outside view', await p.evaluate("__sky.G.P[1].rideOut") is True)
        await tapc(p, '#pane1 .rideView')
        ok('2P: mid-flight exit button is 🪂 กระโดดร่มลง', 'กระโดดร่ม' in await p.evaluate(TXT('#pane1 .rideExit')), await p.evaluate(TXT('#pane1 .rideExit')))
        await tapc(p, '#pane1 .rideExit')
        s = await p.evaluate("(()=>{const b=__sky.G.P.find(q=>q.slot===1); return [b.ride, b.foot, b.chute, b.inCabin]})()")
        ok('2P: 🪂 parachutes out mid-flight', s[0] == -1 and s[1] and s[2] and not s[3], s)
        await p.evaluate("clearInterval(FL)")
        landed = await wait(p, "(()=>{const b=__sky.G.P.find(q=>q.slot===1); return b.gnd && !b.chute})()", 40); ok('2P: parachute lands safely', landed)
        # ground exit
        await p.evaluate(SETUP2); await asyncio.sleep(0.6); await tapc(p, '#pane1 .rideGo')
        ok('2P: board again on ground', await p.evaluate("__sky.G.P.find(q=>q.slot===1).ride") == 0)
        ok('2P: ground exit button is 🚪 ลงจากเครื่องเพื่อน', 'ลงจากเครื่องเพื่อน' in await p.evaluate(TXT('#pane1 .rideExit')))
        await tapc(p, '#pane1 .rideExit')
        s = await p.evaluate("(()=>{const a=__sky.G.P.find(q=>q.slot===0), b=__sky.G.P.find(q=>q.slot===1); return [b.ride, b.foot, b.chute, Math.hypot(a.x-b.x,a.z-b.z)]})()")
        ok('2P: 🚪 exits beside P1 plane on ground', s[0] == -1 and s[1] and not s[2] and s[3] < 20, [round(v, 1) if isinstance(v, float) else v for v in s])
        await c.close()
        # ---- online ----
        b1 = await launch(pw); b2 = await launch(pw); ca = await ctx(b1, 844, 390); cb = await ctx(b2, 844, 390); a = await page(ca, URL, 'host'); await asyncio.sleep(1)
        await a.evaluate("__sky.S.gm=2"); await a.click('#bMake'); ok('online: room made', await wait(a, "/^[A-Z0-9]{4}$/.test(document.querySelector('#lbCode').textContent)&&__sky.NET.joined", 25))
        code = await a.inner_text('#lbCode'); g = await page(cb, URL + '?room=' + code, 'guest'); await asyncio.sleep(1); await g.click('#joinGo')
        ok('online: guest in lobby', await wait(a, '__sky.NET.ros.length==2', 25)); await asyncio.sleep(.8); await a.click('#lbGo')
        ok('online: both start', await wait(g, "__sky.G.state=='play'&&__sky.G.P.length==2", 15) and await wait(a, "__sky.G.state=='play'&&__sky.G.P.length==2", 15)); await asyncio.sleep(1)
        await a.evaluate("()=>{const q=__sky.G.P.find(q=>q.local), s=__sky.W.sites[0]; __sky.spawnAt(q,s,0,false); q.grace=60}")
        await g.evaluate("()=>{const q=__sky.G.P.find(q=>q.local), h=__sky.G.P.find(q=>!q.local), s=__sky.W.sites[0]; __sky.spawnAt(q,s,1,true); q.x=h.x+9; q.z=h.z+5; q.y=h.y; q.grace=60}")
        await asyncio.sleep(1.2)
        ok('online: guest near host plane sees ✈️ ขึ้นเครื่องของ P1', await g.evaluate(VIS('#pane0 .rideGo')), await g.evaluate(TXT('#pane0 .rideGo')))
        await tapc(g, '#pane0 .rideGo')
        ok('online: guest boards host plane', await g.evaluate("__sky.G.P.find(q=>q.local).ride") == 0)
        ok('online: host sees guest ride synced (rd)', await wait(a, "__sky.G.P.find(q=>!q.local).ride===0", 8))
        await asyncio.sleep(0.3)
        ok('online: host badge 👥 เพื่อนอยู่บนเครื่อง', 'เพื่อนอยู่บนเครื่อง' in await a.evaluate(TXT('#pane0 .rideB')), await a.evaluate(TXT('#pane0 .rideB')))
        await a.evaluate("()=>{const a=__sky.G.P.find(q=>q.local); a.gnd=false; a.y+=150; a.spd=55; a.thr=.8; a.rpm=1; window.FL=setInterval(()=>{a.z-=55/30; a.spd=55; a.gnd=false},33)}")
        await asyncio.sleep(3)
        d = await g.evaluate("(()=>{const h=__sky.G.P.find(q=>!q.local), q=__sky.G.P.find(q=>q.local); return [Math.hypot(h.x-q.x,h.y-q.y,h.z-q.z), q.y]})()")
        ok('online: guest moves with flying host', d[0] < 25 and d[1] > 60, [round(v, 1) for v in d])
        d2 = await a.evaluate("(()=>{const h=__sky.G.P.find(q=>q.local), q=__sky.G.P.find(q=>!q.local); return Math.hypot(h.x-q.x,h.z-q.z)})()")
        ok('online: host sees guest aboard near host plane', d2 < 30, round(d2, 1))
        await tapc(g, '#pane0 .rideExit')
        s = await g.evaluate("(()=>{const q=__sky.G.P.find(q=>q.local); return [q.ride, q.foot, q.chute]})()")
        ok('online: guest parachutes out cleanly', s[0] == -1 and s[1] and s[2], s)
        ok('online: host sees guest ride cleared', await wait(a, "__sky.G.P.find(q=>!q.local).ride===-1", 8))
        await a.evaluate("clearInterval(FL)")
        errs = [e for e in ERR if 'net::' not in e[2] and 'favicon' not in e[2]]
        ok('0 console/page errors', not errs, errs[:5])
        print('RESULT', 'ALL PASS' if not bad else f'{bad} FAIL')
asyncio.run(main())
