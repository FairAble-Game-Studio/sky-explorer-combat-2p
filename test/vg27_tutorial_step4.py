# VG-27: tutorial Step 4 (takeoff) with the realistic takeoff. usage: python3 test/vg27_tutorial_step4.py [url]
import sys, asyncio; sys.path.insert(0, '/workspace/sky-explorer-combat-2p/test')
from h import *
URL = sys.argv[1] if len(sys.argv) > 1 else FILE
bad = 0
def ok(n, v, d=''):
    global bad; bad += not v; print('PASS' if v else 'FAIL', n, d, flush=True)
async def wait(p, js, t=40):
    try: await p.wait_for_function(js, timeout=t * 1000); return True
    except Exception: return False
async def run(b, land):
    c = await ctx(b, 844, 390) if land else await ctx(b)
    p = await page(c, URL, 'tut4'); T = Touch(p); await asyncio.sleep(2)
    tag = 'landscape: ' if land else 'portrait: '
    await p.evaluate('__sky.startTutorial()'); await asyncio.sleep(1)
    await p.evaluate("(()=>{const p=G.P[0]; p.x=p.cr.x+3; p.z=p.cr.z+3; board(p); tutEnter(4);})()"); await asyncio.sleep(0.8)
    s = await p.evaluate('[TUT.on,TUT.step,G.P[0].foot,G.P[0].gnd,G.P[0].A.n]')
    ok(tag + 'tutorial step 4 entered, player seated in plane on ground', s[0] and s[1] == 4 and not s[2] and s[3], s)
    ux, uy = await mid(p, '#pane0 .bt[data-b="up"]'); jx, jy = await mid(p, '#pane0 .joy')
    await T.down(1, ux, uy); await asyncio.sleep(2.5); await T.down(2, jx, jy); await T.move(2, jx, jy - 45)
    log = []
    for i in range(60):
        log.append(await p.evaluate('(()=>{const p=G.P[0];return [TUT.step,p.gnd,+p.spd.toFixed(1),+p.pitch.toFixed(3),+p.agl.toFixed(1)]})()'))
        if log[-1][0] >= 5: break
        await asyncio.sleep(0.25)
    r = log[-1][0] >= 5
    ok(tag + 'throttle + pull up -> realistic takeoff -> step 5', r, log[-1])
    g = [x for x in log if x[1]]
    ok(tag + 'stayed on wheels during ground roll (no liftoff below spd 35)', all(x[2] >= 35 for x in log if not x[1]) if any(not x[1] for x in log) else False, f'max ground spd {max([x[2] for x in g] or [0])}')
    air = [x for x in log if not x[1] and x[4] < 40]
    ok(tag + 'climb pitch gentle (<0.40 rad)', air and max(x[3] for x in air) < 0.40, f'max pitch {max([x[3] for x in air] or [0])}')
    print(tag, 'samples [step,gnd,spd,pitch,agl]:', log[::3])
    await p.screenshot(path=f'/workspace/sky-explorer-combat-2p/test/vg27_tut_step4_{"land" if land else "port"}.png')
    await c.close()
async def main():
    async with async_playwright() as pw:
        b = await launch(pw); await run(b, False); await run(b, True); await b.close()
    errs = [e for e in ERR if 'favicon' not in e[2]]
    ok('0 console/page errors', not errs, errs[:5])
    print('RESULT', 'ALL PASS' if not bad else f'{bad} FAIL')
asyncio.run(main())
