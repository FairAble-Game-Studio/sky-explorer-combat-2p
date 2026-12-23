import sys; sys.path.insert(0, '/workspace/sky-explorer-combat-2p/test')
from h import *
URL = sys.argv[1] if len(sys.argv) > 1 else FILE
bad = 0
def ok(n, v, d=''):
    global bad; bad += not v; print('PASS' if v else 'FAIL', n, d, flush=True)
async def wait(p, js, t=20):
    try: await p.wait_for_function(js, timeout=t * 1000); return True
    except Exception: return False
R = "__sky.G.P.find(q=>!q.local)"; M = "__sky.G.P.find(q=>q.local)"
def back(log, slot): # frames where the remote moves against its own velocity
    n = b = 0; pr = None
    for f in log:
        for k in range(1, len(f), 6):
            if f[k] != slot: continue
            x, z, vx, vz = f[k + 1], f[k + 3], f[k + 4], f[k + 5]; v = (vx * vx + vz * vz) ** .5
            if pr and v > 3:
                n += 1; d = ((x - pr[0]) * vx + (z - pr[1]) * vz) / v; b += d < -0.02
            pr = (x, z)
    return b, n
async def main():
    async with async_playwright() as pw:
        b1 = await launch(pw); b2 = await launch(pw); ca = await ctx(b1, 390, 844); cb = await ctx(b2, 844, 390); a = await page(ca, URL, 'host'); await asyncio.sleep(1)
        await a.evaluate("__sky.S.ac[0]=5;__sky.S.gm=2"); await a.click('#bMake'); ok('room made', await wait(a, "/^[A-Z0-9]{4}$/.test(document.querySelector('#lbCode').textContent)&&__sky.NET.joined", 25)); code = await a.inner_text('#lbCode'); print(code)
        g = await page(cb, URL + '?room=' + code, 'guest'); await asyncio.sleep(1); ok('link prefills code', await g.input_value('#codeIn') == code); await g.evaluate("__sky.S.ac[0]=8"); await g.click('#joinGo')
        ok('guest in lobby', await wait(a, '__sky.NET.ros.length==2', 25)); await asyncio.sleep(.8); await a.screenshot(path='/tmp/o_lobby.png'); await a.click('#lbGo')
        ok('both start', await wait(g, "__sky.G.state=='play'&&__sky.G.P.length==2", 15)); await asyncio.sleep(1)
        AIRB = "()=>{const q=" + M + ";q.x=0;q.z=600;q.y=350;q.yaw=.6;q.gnd=false;q.spd=60;q.thr=.7;q.rpm=1;q.grace=60;q.camOk=false;q.fuel=100}"
        await a.evaluate(AIRB); await asyncio.sleep(1.5); await g.evaluate("__sky.LOG.a=[];__sky.LOG.on=true"); await a.evaluate("__sky.PANES[0].J.on=true;__sky.PANES[0].J.x=.4"); await asyncio.sleep(9); await a.evaluate("__sky.PANES[0].J.on=false;__sky.PANES[0].J.x=0"); L = await g.evaluate("(__sky.LOG.on=false,__sky.LOG.a)"); r = back(L, 0); ok('flying host on joiner: 0 backward frames', r[0] == 0 and r[1] > 40, r)
        x = (await st(a))[0]; y = [q for q in await st(g) if q['slot'] == 0][0]; ok('flight position synced', abs(x['x'] - y['x']) + abs(x['z'] - y['z']) < 60, round(abs(x['x'] - y['x']) + abs(x['z'] - y['z']), 1)); ok('aircraft type synced', y['ac'] == 5)
        # guest walks
        await g.evaluate("()=>{const q=" + M + ",s=__sky.W.sites[0];__sky.spawnAt(q,s,1,true);q.yaw=q.camYaw=Math.PI}"); ok('foot flag synced', await wait(a, R + '.foot', 6)); await asyncio.sleep(.6); await a.evaluate("__sky.LOG.a=[];__sky.LOG.on=true"); await g.evaluate("__sky.PANES[0].J.on=true;__sky.PANES[0].J.y=1"); await asyncio.sleep(6); await g.evaluate("__sky.PANES[0].J.on=false;__sky.PANES[0].J.y=0"); await asyncio.sleep(1); L = await a.evaluate("(__sky.LOG.on=false,__sky.LOG.a)"); r = back(L, 1); ok('walking guest seen by host: 0 backward frames', r[0] == 0 and r[1] > 20, r)
        x = [q for q in await st(g) if q['slot'] == 1][0]; y = [q for q in await st(a) if q['slot'] == 1][0]; ok('foot position synced', abs(x['x'] - y['x']) + abs(x['z'] - y['z']) < 2, round(abs(x['x'] - y['x']) + abs(x['z'] - y['z']), 2)); ok('parked aircraft synced', await a.evaluate('!!' + R + '.cr'))
        # guest shoots: tracers on host + kill credited
        await g.evaluate("()=>{const q=" + M + ",e=__sky.EN.find(e=>e.ty==5&&!e.dead);window.TE=e;q.x=e.x;q.z=e.z+11;q.y=e.y+.2;q.yaw=q.camYaw=0;q.grace=60}"); await asyncio.sleep(1.2); await g.evaluate("__sky.PANES[0].B.fire=1"); r = await wait(a, "__sky.BL.some(b=>b.s==1||b.own==1||b.slot==1)||__sky.G.P.find(q=>!q.local).shoot", 8); ok('guest gunfire visible on host', r); r = await wait(g, "TE.dead>0||(()=>{const q=" + M + ";q.camYaw=Math.atan2(TE.x-q.x,-(TE.z-q.z));if(Math.hypot(TE.x-q.x,TE.z-q.z)>25){q.x=TE.x;q.z=TE.z+11}})()", 20); await g.evaluate("__sky.PANES[0].B.fire=0"); id = await g.evaluate('TE.id'); r2 = await wait(a, f'__sky.EN[{id}].dead>0', 5); kk = await wait(a, R + '.kills>=1', 5); ok('guest kill synced + credited', r and r2 and kk, (r, r2, kk, await g.evaluate('[TE.hp,TE.dead,TE.x-'+M+'.x,TE.z-'+M+'.z,TE.y-'+M+'.y,'+M+'.amF,'+M+'.hp]')))
        if len(sys.argv) > 2: print('failures', bad); return
        # host missile + nuke seen by guest
        await a.evaluate("()=>{const f=__sky.W.forts[0],q=" + M + ";q.x=f.x;q.z=f.z+1050;q.y=320;q.yaw=0;q.pitch=0;q.roll=0;q.spd=60;q.grace=60;q.nk=2}"); await asyncio.sleep(.6); n0 = await g.evaluate('__sky.EN.filter(e=>!e.dead).length'); await a.locator('#pane0 .bt[data-b=mis]').dispatch_event('pointerdown', {'pointerId': 50}); ok('host missile seen by guest', await wait(g, '__sky.MS.length>0', 5)); await a.locator('#pane0 .bt[data-b=nuke]').dispatch_event('pointerdown', {'pointerId': 51}); r = await wait(g, f'__sky.EN.filter(e=>!e.dead).length<{n0 - 3}', 30); h = [q for q in await st(g) if q['slot'] == 1][0]; ok('nuke synced, friend unharmed', r and h['hp'] >= 99, (n0, await g.evaluate('__sky.EN.filter(e=>!e.dead).length'), h['hp'])); await asyncio.sleep(.5); await g.screenshot(path='/tmp/o_nuke.png')
        # passengers + score
        await a.evaluate("()=>{const s=__sky.W.sites[1],q=" + M + ";__sky.setCraft(q,1);__sky.spawnAt(q,s,0,false);q.x=s.zone.x;q.z=s.zone.z}"); r = await wait(g, R + '.pax.length>1', 12); await asyncio.sleep(3); w = await a.evaluate('__sky.G.grp[1].n'); v = await g.evaluate('__sky.G.grp[1].n'); ok('passengers + waiting group synced', r and abs(w - v) <= 1, (w, v))
        await g.evaluate("()=>{const s=__sky.W.sites[2],q=" + M + ";__sky.setCraft(q,1);__sky.spawnAt(q,s,1,false);q.x=s.zone.x;q.z=s.zone.z}"); r = await wait(g, M + '.pax.length>1', 12); await asyncio.sleep(2.6); ok('guest pick-up lowers host group', r, await a.evaluate('__sky.G.grp[2].n'))
        await asyncio.sleep(5.5); s0 = [q for q in await st(g) if q['slot'] == 1][0]; await g.close(); await asyncio.sleep(3); g = await page(cb, URL, 'guest2'); r = await wait(g, "__sky.G.state=='play'&&__sky.G.P.length==2", 30); await asyncio.sleep(1); s1 = [q for q in await st(g) if q['slot'] == 1] if r else []
        ok('guest auto-rejoin, no typing', r and s1 and s1[0]['score'] == s0['score'] and s1[0]['pax'] >= s0['pax'] and abs(s1[0]['x'] - s0['x']) < 30 and s1[0]['ac'] == 1, (s0['score'], s0['pax'], s1 and (s1[0]['score'], s1[0]['pax'], round(s1[0]['x'] - s0['x'])))); ok('same code', await g.evaluate('__sky.NET.code') == code)
        # host leaves by closing: guest becomes host; old host returns
        await a.close(); r = await wait(g, '__sky.NET.isHost', 30); ok('host migration', r); a = await page(ca, URL, 'host2'); r = await wait(a, "__sky.G.state=='play'&&__sky.G.P.length==2", 30); ok('old host auto-rejoins as player', r and not await a.evaluate('__sky.NET.isHost'), await a.evaluate('__sky.NET.slot')); await asyncio.sleep(1); ok('back in one room', await g.evaluate('__sky.NET.ros.length') == 2)
        # leaving on purpose clears memory
        await a.evaluate('__sky.goMenu()'); ok('leave clears memory', await a.evaluate("!localStorage.skyexp_rejoin_v1")); await asyncio.sleep(1); ok('peer removed', await g.evaluate('__sky.G.P.length') == 1)
        # both gone -> a lone player comes back to same game
        await asyncio.sleep(5); await g.close(); await asyncio.sleep(1); g = await page(cb, URL, 'guest3'); r = await wait(g, "__sky.G.state=='play'", 45); ok('lone player reopens same room', r and await g.evaluate('__sky.NET.code') == code)
        await b1.close(); await b2.close(); print('ERR', ERR[:10]); print('failures', bad + len(ERR))
asyncio.run(main())
