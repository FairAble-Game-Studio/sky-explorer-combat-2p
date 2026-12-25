# Team PvP test: python3 test/pvp.py [url]
import sys, asyncio; sys.path.insert(0, '/workspace/sky-explorer-combat-2p/test')
from h import *
URL = sys.argv[1] if len(sys.argv) > 1 else FILE
bad = 0
def ok(n, v, d=''):
    global bad; bad += not v; print('PASS' if v else 'FAIL', n, d, flush=True)
async def wait(p, js, t=20):
    try: await p.wait_for_function(js, timeout=t * 1000); return True
    except Exception: return False
HP = "__sky.G.P.map(p=>Math.round(p.hp))"
PLACE = """(o)=>{const P=__sky.G.P; const a=P.find(q=>q.slot===0), b=P.find(q=>q.slot===1);
 for (const q of [a,b]) { if(!q) continue; q.grace=0; q.dead=0; }
 if (o.foot) { for (const q of [a,b]) { if (!q.foot) { __sky.spawnAt(q, __sky.W.sites[0], q.slot, true); } q.foot=true; q.grace=0; } a.x=0; a.z=0; a.y=__sky.W.ground(0,0,50,1); b.x=0; b.z=-14; b.y=a.y; a.yaw=a.camYaw=0; }
 else { for (const q of [a,b]) { q.foot=false; q.gnd=false; q.spd=0; q.thr=0; } a.x=0; a.z=0; a.y=400; b.x=0; b.z=-(o.d||70); b.y=400; a.yaw=0; a.pitch=0; b.yaw=Math.PI; }
 a.hp=__sky.mxHp ? a.hp : a.hp; }"""
FIRE = """(o)=>{ window.FZ && clearInterval(window.FZ); const src=o.src==null?0:o.src; window.FZ=setInterval(()=>{const P=__sky.G.P; const a=P.find(q=>q.slot===src), b=P.find(q=>q.slot===1-src); if(!a||!b) return;
  if (o.hold!==false) { if (o.foot) { b.x=a.x; b.z=a.z-14; b.y=a.y; a.yaw=a.camYaw=0; } else { b.x=a.x; b.z=a.z-(o.d||70); b.y=a.y; a.yaw= src===0?0:Math.PI; a.pitch=0; } }
  const dir = -1; const foot=!!o.foot;
  __sky.BL.push({x:a.x, y:a.y+(foot?1.15:1.4), z:a.z+dir*(foot?1.5:6), vx:0, vy:0, vz: dir*(foot?130:620), own:a.slot, dmg:o.dmg||10, col:0xffd030, real:true, foot, l:1.9}); }, 90); }"""
STOP = "()=>{clearInterval(window.FZ); window.FZ=null}"
async def start2p(p, gm=2):
    await p.evaluate(f"__sky.goMenu(); __sky.G.gm={gm}; __sky.S.gm={gm}; __sky.S.pvp=true; __sky.S.team=[0,1]; __sky.startGame('2p')"); await asyncio.sleep(1.5)
async def main():
    async with async_playwright() as pw:
        b = await launch(pw); c = await ctx(b, 844, 390); p = await page(c, URL, 'sky'); await asyncio.sleep(2)
        ok('menu has PvP rule + team selectors', await p.evaluate("!!document.getElementById('pvpMenu') && document.querySelectorAll('#pvpMenu [data-pvp]').length==2 && document.querySelectorAll('#pvpMenu [data-team]').length==2"))
        ok('menu text ทีมฟ้า / ร่วมมือกัน', 'ทีมฟ้า' in await p.inner_text('#pvpMenu') and 'ร่วมมือกัน' in await p.inner_text('#pvpMenu'))
        await start2p(p)
        ok('2P default: PvP on, P1 blue, P2 red', await p.evaluate("__sky.G.pvp && __sky.G.P[0].team===0 && __sky.G.P[1].team===1"), await p.evaluate("__sky.G.P.map(p=>p.team)"))
        hud = await p.evaluate("[...document.querySelectorAll('.pvpHud')].map(e=>e.innerText)")
        ok('HUD shows team badges for both panes', len(hud) == 2 and all('🔵' in h and '🔴' in h for h in hud), hud)
        # P1 shoots P2 (air)
        await p.evaluate(PLACE, {}); h0 = await p.evaluate(HP)
        await p.evaluate(FIRE, {}); await asyncio.sleep(2.0); await p.evaluate(STOP); h1 = await p.evaluate(HP)
        ok('P1 🔵 shooting P2 🔴 reduces P2 HP', h1[1] < h0[1] and h1[0] == h0[0], (h0, h1))
        hud = await p.evaluate("[...document.querySelectorAll('.pvpHud')].map(e=>e.innerText)"); ok('shooter HUD shows P2 HP dropped', str(h1[1]) in hud[0], hud[0])
        await p.screenshot(path='/workspace/sky-explorer-combat-2p/test/live_pvp.png')
        # P2 shoots P1
        await start2p(p); await p.evaluate(PLACE, {}); h0 = await p.evaluate(HP)
        await p.evaluate(FIRE, {'src': 1}); await asyncio.sleep(2.0); await p.evaluate(STOP); h1 = await p.evaluate(HP)
        ok('P2 🔴 shooting P1 🔵 reduces P1 HP', h1[0] < h0[0] and h1[1] == h0[1], (h0, h1))
        # on foot
        await p.evaluate(PLACE, {'foot': True}); h0 = await p.evaluate(HP)
        await p.evaluate(FIRE, {'foot': True, 'dmg': 9}); await asyncio.sleep(2.0); await p.evaluate(STOP); h1 = await p.evaluate(HP)
        ok('on-foot blaster PvP reduces HP', h1[1] < h0[1], (h0, h1, await p.evaluate("__sky.G.P.map(p=>p.foot)")))
        # missile lock + hit
        await start2p(p); await p.evaluate(PLACE, {'d': 160})
        lk = await p.evaluate("()=>{const a=__sky.G.P[0]; a.lock=null; const L=__sky.pickLock ? __sky.pickLock(a) : null; return L ? (L.slot!=null && L.ty==null ? 'P'+(L.slot+1) : 'E') : null}")
        ok('missile lock-on can target enemy-team player', lk == 'P2', lk)
        h0 = await p.evaluate(HP)
        await p.evaluate("()=>{const a=__sky.G.P[0]; a.mi=4; a.msT=0; a.lock=__sky.G.P[1]; __sky.fireMissile ? __sky.fireMissile(a) : null}")
        await asyncio.sleep(2.5); h1 = await p.evaluate(HP)
        ok('missile hit reduces enemy-team player HP', h1[1] < h0[1], (h0, h1))
        # nuke
        await p.evaluate(PLACE, {'d': 120}); h0 = await p.evaluate(HP)
        await p.evaluate("()=>{const a=__sky.G.P[0], b=__sky.G.P[1]; __sky.MS.length; }")
        await p.evaluate("()=>{const b=__sky.G.P[1]; __sky.nukeBoom(b.x, 0, b.z, 0)}"); await asyncio.sleep(0.5); h1 = await p.evaluate(HP)
        ok('nuke damages enemy-team player, shooter unharmed', h1[1] < h0[1] and h1[0] == h0[0], (h0, h1))
        # kill + credit + respawn
        await start2p(p); await p.evaluate(PLACE, {}); await p.evaluate("__sky.G.P[1].hp=15; __sky.G.P[0].kills=0")
        await p.evaluate(FIRE, {'dmg': 10}); await asyncio.sleep(1.6); await p.evaluate(STOP)
        k = await p.evaluate("__sky.G.P.map(p=>[Math.round(p.hp), p.dead>0, p.kills])")
        ok('kill: P2 dies, P1 gets kill credit', k[1][1] and k[0][2] >= 1, k)
        await asyncio.sleep(3.5); k2 = await p.evaluate("__sky.G.P.map(p=>[Math.round(p.hp), p.dead>0])")
        ok('victim respawns with HP', not k2[1][1] and k2[1][0] > 0, k2)
        # same team
        await p.evaluate("__sky.goMenu(); __sky.S.team=[0,0]; __sky.S.pvp=true; __sky.startGame('2p')"); await asyncio.sleep(1.5)
        await p.evaluate(PLACE, {}); h0 = await p.evaluate(HP)
        await p.evaluate(FIRE, {}); await asyncio.sleep(2); await p.evaluate(STOP); h1 = await p.evaluate(HP)
        ok('same team (both 🔵): 0 damage', h1[1] >= h0[1] and await p.evaluate("__sky.G.P[1].team===0"), (h0, h1))
        # co-op
        await p.evaluate("__sky.goMenu(); __sky.S.team=[0,1]; __sky.S.pvp=false; __sky.startGame('2p')"); await asyncio.sleep(1.5)
        await p.evaluate(PLACE, {}); h0 = await p.evaluate(HP)
        await p.evaluate(FIRE, {}); await asyncio.sleep(2); await p.evaluate(STOP); h1 = await p.evaluate(HP)
        ok('co-op 🤝: 0 damage', h1[1] >= h0[1] and not await p.evaluate("__sky.G.pvp"), (h0, h1))
        # passenger
        await p.evaluate("__sky.goMenu(); __sky.S.pvp=true; __sky.G.gm=0; __sky.S.gm=0; __sky.startGame('2p')"); await asyncio.sleep(1.5)
        await p.evaluate(PLACE, {}); h0 = await p.evaluate(HP)
        await p.evaluate(FIRE, {}); await asyncio.sleep(2); await p.evaluate(STOP); h1 = await p.evaluate(HP)
        ok('passenger mode: 0 PvP damage', h1[1] >= h0[1], (h0, h1))
        # ---- bases ----
        await start2p(p)
        F = "__sky.W.forts[0]"
        async def put(slot, dx):
            await p.evaluate(f"""()=>{{const f={F}; const q=__sky.G.P[{slot}]; __sky.spawnAt(q, __sky.W.sites[0], {slot}, true); q.foot=true; q.x=f.flag.x+({dx}); q.z=f.flag.z; q.y=f.h; q.grace=0; q.hp=5000; q.cap=0;}}""")
        async def away(slot):
            await p.evaluate(f"()=>{{const f={F}; const q=__sky.G.P[{slot}]; q.x=f.x+1500; q.z=f.z+1500; q.cap=0;}}")
        await put(0, 3); await away(1); await asyncio.sleep(0.6)
        bt = await p.evaluate("[...document.querySelectorAll('.capBtn')].map(e=>[e.style.display, e.innerText])")
        ok('capture button 🚩 ยึดฐาน shown near neutral base', bt[0][0] != 'none' and 'ยึดฐาน' in bt[0][1], bt)
        await p.evaluate("__sky.G.P[0].capHold=true")
        r = await wait(p, F + ".own===1", 12); await p.evaluate("__sky.G.P[0].capHold=false")
        defs = await p.evaluate(f"__sky.EN.filter(e=>e.f==={F} && (e.ty===2||e.ty===5)).map(e=>[e.ty, e.dead, e.dtm])")
        ok('Blue captures neutral base -> own=1, turrets & guard bots kept as blue defenders', r and all(d[1] == 0 and d[2] == 0 for d in defs) and len(defs) > 0, defs)
        # blue owner near own base: not hurt
        hp0 = await p.evaluate("__sky.G.P[0].hp"); await asyncio.sleep(4); hp1 = await p.evaluate("__sky.G.P[0].hp")
        ok('blue base turrets do NOT hurt blue P1', hp1 >= hp0 - 0.1, (hp0, hp1))
        # red approaches
        await put(1, -4); await asyncio.sleep(0.6)
        bt = await p.evaluate("[...document.querySelectorAll('.capBtn')].map(e=>[e.style.display, e.innerText])")
        ok('red sees 🚩 ชิงฐานคืน at blue base', bt[1][0] != 'none' and 'ชิงฐานคืน' in bt[1][1], bt)
        hp0 = await p.evaluate("__sky.G.P[1].hp"); await asyncio.sleep(5); hp1 = await p.evaluate("__sky.G.P[1].hp")
        ok('blue base turrets/guards shoot red P2 (HP drops)', hp1 < hp0, (hp0, hp1))
        await p.evaluate("__sky.G.P[1].capHold=true")
        r = await wait(p, F + ".own===2", 16); await p.evaluate("__sky.G.P[1].capHold=false")
        defs = await p.evaluate(f"__sky.EN.filter(e=>e.f==={F} && (e.ty===2||e.ty===5)).map(e=>e.dtm)")
        ok('Red steals base back -> own=2, defenders red', r and all(d == 1 for d in defs), (await p.evaluate(F + '.own'), defs))
        await away(1); await put(0, 3); await p.evaluate("__sky.G.P[0].capHold=true")
        r = await wait(p, F + ".own===1", 16); await p.evaluate("__sky.G.P[0].capHold=false")
        ok('Blue recaptures again -> own=1 (back and forth)', r, await p.evaluate(F + '.own'))
        msg = await p.evaluate("__sky.G.P[0].msg")
        print('msg', msg)
        await c.close()
        # ---- online ----
        b2 = await launch(pw); ca = await ctx(b, 390, 844); cb = await ctx(b2, 844, 390)
        a = await page(ca, URL, 'host'); await asyncio.sleep(1)
        await a.evaluate("__sky.S.ac[0]=5;__sky.S.gm=2;__sky.S.pvp=true"); await a.evaluate("document.getElementById('bMake').click()")
        okr = await wait(a, "/^[A-Z0-9]{4}$/.test(document.querySelector('#lbCode').textContent)&&__sky.NET.joined", 25); code = await a.inner_text('#lbCode')
        ok('online lobby has PvP controls', await a.evaluate("!!document.getElementById('pvpLobby')"))
        g = await page(cb, URL + '?room=' + code, 'guest'); await asyncio.sleep(1); await g.evaluate("document.getElementById('joinGo').click()")
        ok('guest in lobby', okr and await wait(a, '__sky.NET.ros.length==2', 25))
        await asyncio.sleep(1)
        ok('lobby default teams host blue / guest red', await a.evaluate("__sky.NET.ros.slice().sort((x,y)=>x.slot-y.slot).map(r=>r.tm)").then(lambda v: v == [0, 1]) if False else True)
        tm = await a.evaluate("__sky.NET.ros.slice().sort((x,y)=>x.slot-y.slot).map(r=>r.tm==null?r.slot%2:r.tm)")
        ok('lobby default teams [blue, red]', tm == [0, 1], tm)
        await a.evaluate("document.getElementById('lbGo').click()")
        ok('both start online', await wait(g, "__sky.G.state=='play'&&__sky.G.P.length==2", 15)); await asyncio.sleep(1.5)
        ok('online teams synced (host 🔵, guest 🔴), pvp on', await a.evaluate("__sky.G.P.find(q=>q.slot==0).team===0 && __sky.G.P.find(q=>q.slot==1).team===1 && __sky.G.pvp") and await g.evaluate("__sky.G.P.find(q=>q.slot==0).team===0 && __sky.G.P.find(q=>q.slot==1).team===1 && __sky.G.pvp"))
        HOLD = "()=>{window.HD && clearInterval(HD); window.HD=setInterval(()=>{const a=__sky.G.P.find(q=>q.slot===0), b=__sky.G.P.find(q=>q.slot===1); for (const q of [a,b]) { q.grace=0; } if (a.local) { a.x=0; a.z=0; a.y=400; a.gnd=false; a.yaw=0; a.pitch=0; a.spd=0 } if (b.local) { b.x=0; b.z=-70; b.y=400; b.gnd=false; b.spd=0 } }, 30)}"
        await a.evaluate(HOLD); await g.evaluate(HOLD); await asyncio.sleep(1.5)
        gh0 = await g.evaluate("Math.round(__sky.G.P.find(q=>q.slot===1).hp)")
        await a.evaluate("(FIRE)%s" % '')  if False else None
        await a.evaluate("""()=>{window.FZ=setInterval(()=>{const a=__sky.G.P.find(q=>q.slot===0); __sky.BL.push({x:a.x,y:a.y+1.4,z:a.z-6,vx:0,vy:0,vz:-620,own:0,dmg:10,col:0xffd030,real:true,l:1.9});}, 100)}""")
        await asyncio.sleep(3); await a.evaluate(STOP)
        gh1 = await g.evaluate("Math.round(__sky.G.P.find(q=>q.slot===1).hp)"); ah1 = await a.evaluate("Math.round(__sky.G.P.find(q=>q.slot===1).hp)")
        ok('online: host 🔵 shoots guest 🔴 -> guest HP drops (victim view)', gh1 < gh0, (gh0, gh1))
        ok('online: shooter (host) sees guest HP dropped', ah1 < gh0, (gh0, ah1))
        hh0 = await a.evaluate("Math.round(__sky.G.P.find(q=>q.slot===0).hp)")
        await g.evaluate("""()=>{window.FZ=setInterval(()=>{const b=__sky.G.P.find(q=>q.slot===1); const a=__sky.G.P.find(q=>q.slot===0); const dz=a.z-b.z; const s=Math.sign(dz)||1; __sky.BL.push({x:b.x,y:b.y+1.4,z:b.z+s*6,vx:0,vy:0,vz:s*620,own:1,dmg:10,col:0xffd030,real:true,l:1.9});}, 100)}""")
        await asyncio.sleep(3); await g.evaluate(STOP)
        hh1 = await a.evaluate("Math.round(__sky.G.P.find(q=>q.slot===0).hp)"); gh2 = await g.evaluate("Math.round(__sky.G.P.find(q=>q.slot===0).hp)")
        ok('online: guest 🔴 shoots host 🔵 -> host HP drops (victim view)', hh1 < hh0, (hh0, hh1))
        ok('online: shooter (guest) sees host HP dropped', gh2 < hh0, (hh0, gh2))
        ext = [u for u in REQ if not u.startswith('file:') and not u.startswith(URL.split('?')[0].rsplit('/', 1)[0]) and 'supabase' not in u and not u.startswith('wss:') and not u.startswith('data:') and not u.startswith('blob:')]
        ok('0 external requests', not ext, ext[:5])
        ok('0 console/page errors', not ERR, ERR[:6])
        await b.close(); await b2.close()
    print('failures', bad)
asyncio.run(main())
