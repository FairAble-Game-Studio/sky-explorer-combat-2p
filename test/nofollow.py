# VG-21 no AI bot follows the player: python3 test/nofollow.py [sky_url] [hub_sky_url]
import sys, asyncio; sys.path.insert(0, '/workspace/sky-explorer-combat-2p/test')
from h import *
URL = sys.argv[1] if len(sys.argv) > 1 else FILE
bad = 0
def ok(n, v, d=''):
    global bad; bad += not v; print('PASS' if v else 'FAIL', n, d, flush=True)
AIR = "(()=>{const s=W.sites[0]; const A=(APT.fleet?APT.fleet.planes:[]).filter(a=>a.grp); const p=__sky.G.P[0]; const c=p.foot&&p.cr?p.cr:p; return {ai:__sky.G.ai, P:__sky.G.P.length, info:APT.airlineInfo(), gates:A.map(a=>a.g), pos:A.map(a=>[+a.grp.position.x.toFixed(1),+a.grp.position.z.toFixed(1)]), phases:A.map(a=>a.phase), pl:[+c.x.toFixed(1),+c.z.toFixed(1)]}})()"
FLY = "(()=>{const p=__sky.G.P[0]; if(p.foot) {try{enterCraft?0:0}catch(e){}} p.foot=false; p.gnd=false; p.y+=400; p.thr=1; p.spd=80;})()"
MOVE = "(()=>{const p=__sky.G.P[0]; p.x+=%d; p.z+=%d; if(p.cr){p.cr.x+=%d; p.cr.z+=%d;}})()"
async def run(p, tag):
    for gm, name in [(0, 'Passenger'), (1, 'Combat'), (2, 'All-in-One')]:
        await p.evaluate(f"__sky.S.gm={gm}; __sky.startGame('1p')"); await asyncio.sleep(1.2)
        a0 = await p.evaluate(AIR)
        ok(f'{tag} 1P {name}: no AI wingman (G.ai null), G.P has only the player', a0['ai'] is None and a0['P'] == 1, (a0['ai'], a0['P']))
        ok(f'{tag} 1P {name}: 1 real + 9 AI airlines = 10', a0['info'] == {'real': 1, 'ai': 9, 'total': 10} and len(a0['gates']) == 9, (a0['info'], a0['gates']))
        # fly the player far away in steps; airlines must not chase
        await p.evaluate(FLY)
        ds = []
        for k in range(4):
            await p.evaluate(MOVE % (600, 400, 600, 400)); await asyncio.sleep(0.6)
            a = await p.evaluate(AIR)
            ds.append([round(((x - a['pl'][0]) ** 2 + (z - a['pl'][1]) ** 2) ** 0.5) for x, z in a['pos']])
        moved = sum(1 for i in range(len(a0['pos'])) if a['pos'][i] != a0['pos'][i])
        chasing = any(all(d[i] < 150 for d in ds) for i in range(len(ds[0])))
        ok(f'{tag} 1P {name}: AI airlines never chase player (min dist grows as player flies away)', not chasing and min(ds[-1]) > 800, {'dist_first': ds[0], 'dist_last': ds[-1], 'airlines_moved_on_own': moved})
        ok(f'{tag} 1P {name}: G.ai still null after flying', a['ai'] is None)
        await p.evaluate("__sky.goMenu()") if await p.evaluate("typeof goMenu==='function'") else None
        await asyncio.sleep(0.4)
    await p.evaluate("__sky.startGame('2p')"); await asyncio.sleep(1.2)
    b = await p.evaluate(AIR)
    ok(f'{tag} 2P split: no AI wingman, 2 real + 8 AI airlines = 10', b['ai'] is None and b['P'] == 2 and b['info'] == {'real': 2, 'ai': 8, 'total': 10} and len(b['gates']) == 8, (b['ai'], b['P'], b['info'], b['gates']))
    await p.screenshot(path=f'/workspace/sky-explorer-combat-2p/test/nofollow_{tag}.png')
async def main():
    async with async_playwright() as pw:
        br = await launch(pw); c = await ctx(br, 844, 390)
        p = await page(c, URL, 'sky'); await asyncio.sleep(1.5)
        await run(p, 'sky')
        if len(sys.argv) > 2:
            p2 = await page(c, sys.argv[2], 'hub'); await asyncio.sleep(1.5)
            ok('hub sky.html keeps 🏠 สลับเกม button', await p2.evaluate("!!document.getElementById('hubSwMenu')"))
            await run(p2, 'hub')
        await br.close()
    errs = [e for e in ERR if e[1] in ('error', 'page')]
    ok('0 console/page errors', not errs, errs[:5])
    print('RESULT', 'ALL PASS' if not bad else f'{bad} FAIL')
asyncio.run(main())
