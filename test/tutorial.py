# usage: tutorial.py [url] [shot_suffix]   beginner tutorial (🎓 คนเล่นมือใหม่), real touch input, emulated mobile Chrome
import sys, math, asyncio; sys.path.insert(0, '/workspace/sky-explorer-combat-2p/test')
from h import *
URL = sys.argv[1] if len(sys.argv) > 1 else FILE
SHOT = '/workspace/sky-explorer-combat-2p/test/'
R = []
def ok(n, v, d=''): R.append((n, bool(v))); print('PASS' if v else 'FAIL', n, d, flush=True)
async def wait(p, js, t=20):
    try: await p.wait_for_function(js, timeout=t * 1000); return True
    except Exception: return False
B = lambda n: f'#pane0 .bt[data-b="{n}"]'
TS = lambda p: p.evaluate('[TUT.on,TUT.step,TUT.ph,TUT.sub,TUT.hl,TUT.done]')
HL = lambda p: p.evaluate("[...document.querySelectorAll('.tutHL')].map(e=>e.dataset.b||'joy')")
async def tap(p, sel): await p.touchscreen.tap(*(await mid(p, sel)))
async def hold(T, i, xy, t):
    await T.down(i, *xy); await asyncio.sleep(t); await T.up(i)
async def walk_to(p, T, jx, jy, target_js, stop_js, n=100):
    for i in range(n):
        s = await p.evaluate('(()=>{const q=__sky.G.P[0], c=' + target_js + '; let d=Math.atan2(c.x-q.x,-(c.z-q.z))-q.camYaw; while(d>Math.PI)d-=2*Math.PI; while(d<-Math.PI)d+=2*Math.PI; return [d, !!(' + stop_js + ')]})()')
        if s[1]: return True
        await T.down(2, jx, jy); await T.move(2, jx + math.sin(s[0]) * 45, jy - math.cos(s[0]) * 45); await asyncio.sleep(.3); await T.up(2)
    return False
async def run_flow(b, land=False):
    c = await (b.new_context(viewport={'width': 844, 'height': 390}, has_touch=True, is_mobile=True, user_agent=UA) if land else ctx(b))
    p = await page(c, URL, 'tut' + ('L' if land else '')); T = Touch(p); await asyncio.sleep(2.5)
    tag = 'landscape: ' if land else ''
    vis = await p.locator('#bTut').is_visible(); txt = await p.locator('#bTut').inner_text() if vis else ''
    bb = await p.locator('#bTut').bounding_box()
    ok(tag + '🎓 คนเล่นมือใหม่ button visible on start screen', vis and 'คนเล่นมือใหม่' in txt and bb and bb['y'] + bb['height'] <= (390 if land else 844), (txt.replace('\n', ' '), bb))
    if not land:
        await p.screenshot(path=SHOT + 'live_tutorial_btn.png')
        lb = await p.locator('#bTut').bounding_box(); await p.touchscreen.tap(lb['x'] + lb['width'] / 2, lb['y'] + lb['height'] / 2)
    else: await p.click('#bTut')
    await asyncio.sleep(1.5); s = await TS(p); a = (await st(p))[0]
    ok(tag + 'tutorial launches on foot, step 1/7', s[0] and s[1] == 1 and a['foot'] and await p.locator('#tut').is_visible() and '1/7' in await p.locator('#tutStep').inner_text(), s)
    ok(tag + 'step 1 highlights joystick', 'joy' in await HL(p), await HL(p))
    jx, jy = await mid(p, '#pane0 .joy')
    await T.down(2, jx, jy); await T.move(2, jx, jy - 50); await asyncio.sleep(1.5); await T.up(2); await asyncio.sleep(.3)
    s = await TS(p); ok(tag + 'walking with joystick -> jump part, jump highlighted', s[2] == 1 and 'jump' in await HL(p), s)
    await hold(T, 1, await mid(p, B('jump')), .25); await asyncio.sleep(1.2)
    ok(tag + 'jump -> step 2', (await TS(p))[1] == 2, await TS(p))
    ok(tag + 'step 2 shows 3D waypoint beacon', await p.evaluate('TUT.wp.visible'))
    await T.down(2, jx, jy); await T.move(2, jx, jy - 50)
    r = await wait(p, 'TUT.step==3', 15); await T.up(2); await asyncio.sleep(.3)
    ok(tag + 'walk into terminal -> step 3', r, await TS(p))
    r = await walk_to(p, T, jx, jy, '__sky.G.P[0].cr', 'TUT.step!=3 || !!boardable(__sky.G.P[0])')
    await asyncio.sleep(.4); hl = await HL(p); await p.screenshot(path='/workspace/tut-work/tut_step3.png')
    ok(tag + 'near plane: 🔑 ขึ้นเครื่อง button highlighted', r and 'exit' in hl and 'ขึ้น' in await p.locator(B('exit')).inner_text(), hl)
    
    await tap(p, B('exit')); await asyncio.sleep(1)
    s = await TS(p); ok(tag + 'board with pilot key -> step 4', s[1] == 4 and not (await st(p))[0]['foot'], s)
    ok(tag + 'step 4 highlights ⬆ เร่ง', 'up' in await HL(p), await HL(p))
    ux, uy = await mid(p, B('up')); await T.down(1, ux, uy); await asyncio.sleep(2.5); await T.down(2, jx, jy); await T.move(2, jx, jy - 45)
    r = await wait(p, 'TUT.step==5', 40); await asyncio.sleep(.8)
    ok(tag + 'throttle + pull up -> takeoff -> step 5', r, await TS(p))
    ok(tag + 'step 5 spawned 2 glowing rings', await p.evaluate('TUT.rings.length==2'))
    if not land: await asyncio.sleep(.5); await p.screenshot(path=SHOT + 'live_tutorial_play.png')
    for i in range(400):
        q = await p.evaluate('(()=>{const q=TUT.rings[TUT.ring],p=__sky.G.P[0]; if(!q) return null; let a=Math.atan2(q.x-p.x,-(q.z-p.z))-p.yaw; while(a>Math.PI)a-=2*Math.PI; while(a<-Math.PI)a+=2*Math.PI; return [TUT.step,a,q.y-p.y]})()')
        if not q or q[0] != 5: break
        await T.move(2, jx + max(-45, min(45, q[1] * 90)), jy - max(-40, min(40, q[2] * .8))); await asyncio.sleep(.15)
    await T.up(2); await T.up(1); await asyncio.sleep(.8)
    ok(tag + 'fly through both rings -> step 6', (await TS(p))[1] == 6, await TS(p))
    ok(tag + 'step 6 practice target spawned + ยิง highlighted', await p.evaluate('!!TUT.tgt && TUT.drone.visible') and 'fire' in await HL(p), await HL(p))
    hp0 = (await st(p))[0]['hp']
    await hold(T, 1, await mid(p, B('fire')), 1.8); await asyncio.sleep(.5)
    ok(tag + 'gun practice -> missile part, มิสไซล์ highlighted', (await TS(p))[3] == 1 and 'mis' in await HL(p), await TS(p))
    await tap(p, B('mis')); r = await wait(p, 'TUT.sub==2', 12)
    await asyncio.sleep(.4)
    ok(tag + 'missile -> nuke part, ☢️ นิวเคลียร์ highlighted', r and 'nuke' in await HL(p) and await p.locator(B('nuke')).is_visible(), await TS(p))
    await tap(p, B('nuke')); r = await wait(p, 'TUT.step==7', 12); await asyncio.sleep(.8)
    ok(tag + 'nuke -> step 7 landing, player unharmed', r and (await st(p))[0]['hp'] >= hp0 - 1, (await TS(p), hp0, (await st(p))[0]['hp']))
    ok(tag + 'step 7 highlights ⬇ ผ่อน + airport beacon', 'dn' in await HL(p) and await p.evaluate('TUT.wp.visible'), await HL(p))
    dx, dy = await mid(p, B('dn')); await T.down(1, dx, dy); r = await wait(p, 'TUT.ph==2', 45); await T.up(1); await asyncio.sleep(.3)
    ok(tag + 'ease down + land + stop -> 🚪 ลงเครื่อง highlighted', r and 'exit' in await HL(p), await TS(p))
    await tap(p, B('exit')); r = await wait(p, 'TUT.done', 6); await asyncio.sleep(.5)
    dt = await p.locator('#tutDone').inner_text()
    ok(tag + 'exit aircraft -> completion 🎉 เก่งมาก! จบคอร์สนักบินมือใหม่แล้ว!', r and await p.locator('#tutDone').is_visible() and 'เก่งมาก! จบคอร์สนักบินมือใหม่แล้ว!' in dt, dt.split('\n')[1] if dt else '')
    if not land:
        await p.screenshot(path='/workspace/tut-work/tut_done.png')
        await tap(p, '#tutPlay'); await asyncio.sleep(1.5)
        ok('เล่นเกมปกติเลย -> normal 1P game, tutorial closed', await p.evaluate("G.state=='play' && !TUT.on && !document.body.classList.contains('tutOn') && G.gm===S.gm") and not await p.locator('#tutDone').is_visible() and not await p.locator('#tut').is_visible())
        # skip-step path + exit + pause entry
        await p.evaluate('__sky.goMenu()'); await asyncio.sleep(.8); await p.click('#bTut'); await asyncio.sleep(1.2)
        seq = []
        for k in range(7):
            await tap(p, '#tutSkip'); await asyncio.sleep(.7); seq.append(await p.evaluate('TUT.done ? 8 : TUT.step'))
        ok('ข้ามขั้นนี้ advances 2,3,4,5,6,7 then finishes', seq == [2, 3, 4, 5, 6, 7, 8] and await p.locator('#tutDone').is_visible(), seq)
        await tap(p, '#tutMenu'); await asyncio.sleep(.8)
        ok('completion กลับเมนูหลัก -> menu', await p.evaluate("G.state=='menu' && !TUT.on") and await p.locator('#bTut').is_visible())
        await p.evaluate('__sky.S.gm=0'); await p.click('#b1p'); await asyncio.sleep(1.2)
        await p.locator('#pane0 [data-a=pause]').dispatch_event('pointerdown', {'pointerId': 71, 'bubbles': True}); await asyncio.sleep(.5)
        pv = await p.locator('#pTut').is_visible(); await p.screenshot(path='/workspace/tut-work/tut_pause.png')
        ok('pause menu has 🎓 คนเล่นมือใหม่', pv and 'คนเล่นมือใหม่' in await p.locator('#pTut').inner_text())
        await tap(p, '#pTut'); await asyncio.sleep(1.5)
        ok('pause -> tutorial starts (combat weapons available even from Passenger Mode)', (await TS(p))[:2] == [True, 1] and await p.evaluate('G.gm==2 && !G.paused'))
        await tap(p, '#tutExit'); await asyncio.sleep(.8)
        ok('✖ ออก exits tutorial to menu and restores Passenger Mode', await p.evaluate("G.state=='menu' && !TUT.on && G.gm===0") and not await p.locator('#tut').is_visible())
        await p.evaluate('__sky.S.gm=2')
    await c.close()
async def main():
    async with async_playwright() as pw:
        b = await launch(pw); await run_flow(b); await run_flow(b, True); await b.close()
    ext = [u for u in REQ if not u.startswith(('file:', 'data:', 'blob:', LIVE)) and not (URL.startswith('http') and u.startswith(URL.split('?')[0].rsplit('/', 1)[0]))]
    print('ERR', ERR[:12]); ok('no page/console errors', not ERR); ok('no external requests', not ext, ext[:3])
    print(sum(v for _, v in R), '/', len(R), [n for n, v in R if not v])
asyncio.run(main())
