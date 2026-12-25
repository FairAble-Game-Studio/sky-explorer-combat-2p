# VG-27 realistic smooth airplane takeoff: python3 test/vg27_takeoff.py [url]
import sys, asyncio, math; sys.path.insert(0, '/workspace/sky-explorer-combat-2p/test')
from h import *
URL = sys.argv[1] if len(sys.argv) > 1 else FILE
bad = 0
def ok(n, v, d=''):
    global bad; bad += not v; print('PASS' if v else 'FAIL', n, d, flush=True)
ST = "(()=>{const p=G.P[0];return {t:+G.t.toFixed(2),gnd:p.gnd,spd:+p.spd.toFixed(1),pitch:+p.pitch.toFixed(3),y:+p.y.toFixed(2),agl:+p.agl.toFixed(2),vy:+p.vy.toFixed(2),msg:p.msg,k:p.A.k,n:p.A.n,foot:p.foot}})()"
async def run(b, name, w, hh):
    c = await ctx(b, w, hh); p = await page(c, URL, name); await asyncio.sleep(1.5)
    idx = await p.evaluate("AIR.findIndex(a=>a.n.includes(" + repr(name) + "))")
    await p.evaluate(f"__sky.S.ac[0]={idx}; __sky.S.foot=false; __sky.S.real=false; __sky.startGame('1p')"); await asyncio.sleep(1.5)
    T = Touch(p); ux, uy = await mid(p, '#pane0 .bt[data-b="up"]')
    s0 = await p.evaluate(ST); print(name, 'start', s0)
    await T.down(1, ux, uy)
    log = []; t0 = asyncio.get_event_loop().time()
    while asyncio.get_event_loop().time() - t0 < 16:
        s = await p.evaluate(ST); s['w'] = round(asyncio.get_event_loop().time() - t0, 2); log.append(s)
        if not s['gnd'] and s['agl'] > 60: break
        await asyncio.sleep(0.08)
    await T.up(1)
    await p.screenshot(path=f'/workspace/sky-explorer-combat-2p/test/vg27_{name}_{w}x{hh}.png')
    lift = next((i for i, s in enumerate(log) if not s['gnd']), None)
    ok(f'{name}: lifted off', lift is not None)
    if lift is None: await c.close(); return
    roll = log[:lift]
    maxg = max(s['spd'] for s in roll)
    ok(f'{name}: stayed on ground (wheels) while spd < 35', all(s['gnd'] for s in log if s['spd'] < 35), f'max ground speed before liftoff={maxg}')
    ok(f'{name}: ground roll reached rotation speed (>=42)', maxg >= 42, maxg)
    air = log[lift:]
    early = [s for s in air if s['agl'] < 40]
    pit = [s['pitch'] for s in early]
    ok(f'{name}: smooth diagonal climb pitch (rises gradually, peak within 0.08..0.40 rad)', (0.08 < max(pit) < 0.40 and all(x < 0.40 for x in pit) and all(b >= a - 0.01 for a, b in zip(pit, pit[1:]))) if len(pit) > 2 else False, f'pitch range {min(pit):.3f}..{max(pit):.3f} rad = {math.degrees(min(pit)):.1f}..{math.degrees(max(pit)):.1f} deg')
    dy = [round(air[i+1]['y'] - air[i]['y'], 2) for i in range(len(air)-1)]
    vys = [s['vy'] for s in air]; jumps = [round(vys[k+1]-vys[k], 2) for k in range(len(vys)-1)]
    ok(f'{name}: altitude rises gradually (climb rate continuous, no sudden jump)', max(vys) < 45 and max(jumps) < 6 and min(dy) >= 0, f'max altitude step between samples {max(dy)} m, vertical speed grows smoothly to max {max(vys)} m/s, biggest vy increase between samples {max(jumps)} m/s, min altitude step {min(dy)}')
    msgs = []
    for s in log:
        if s['msg'] and (not msgs or msgs[-1] != s['msg']): msgs.append(s['msg'])
    print(name, 'callouts:', msgs)
    print(name, 'telemetry t | gnd | spd | pitch(rad) | agl | vy')
    for s in log[::2]: print('  ', s['w'], s['gnd'], s['spd'], s['pitch'], s['agl'], s['vy'])
    tl = log[lift]['w']
    print(name, f'liftoff at t={tl}s spd={log[lift]["spd"]} pitch={log[lift]["pitch"]}; ground-roll duration {tl}s')
    await c.close()
async def heli(b):
    c = await ctx(b, 390, 844); p = await page(c, URL, 'heli'); await asyncio.sleep(1.5)
    idx = await p.evaluate("AIR.findIndex(a=>a.k==='h')")
    await p.evaluate(f"__sky.S.ac[0]={idx}; __sky.S.foot=false; __sky.startGame('1p')"); await asyncio.sleep(1.5)
    T = Touch(p); ux, uy = await mid(p, '#pane0 .bt[data-b="up"]'); await T.down(1, ux, uy); await asyncio.sleep(3); await T.up(1)
    s = await p.evaluate(ST); ok('helicopter still lifts vertically (airborne, agl>5 after 3s of up)', not s['gnd'] and s['agl'] > 5, s)
    await c.close()
async def main():
    async with async_playwright() as pw:
        b = await launch(pw)
        await run(b, 'A380', 390, 844)
        await run(b, 'F-22', 844, 390)
        await heli(b)
        await b.close()
    errs = [e for e in ERR if 'favicon' not in e[2]]
    ok('0 console/page errors', not errs, errs[:5])
    print('RESULT', 'ALL PASS' if not bad else f'{bad} FAIL')
asyncio.run(main())
