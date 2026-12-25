# AI airlines full flight cycle airport-to-airport: python3 test/airflight.py [url]
import sys, asyncio; sys.path.insert(0, '/workspace/sky-explorer-combat-2p/test')
from h import *
URL = sys.argv[1] if len(sys.argv) > 1 else FILE
bad = 0
def ok(n, v, d=''):
    global bad; bad += not v; print('PASS' if v else 'FAIL', n, d, flush=True)
SAMPLE = """(()=>{const live=W.sites.filter(q=>q.mega&&q.gateZ&&q.rwy&&q.L); const F=APT.fleet; const out=[];
for (const a of F.planes){ let best=null,bd=1e9; for(const s of live){const d=Math.hypot(s.x-a.grp.position.x,s.z-a.grp.position.z); if(d<bd){bd=d;best=s;}}
 out.push({i:a.i,g:a.g,nm:a.nm,ph:a.phase,from:a.from,to:a.to,y:+a.grp.position.y.toFixed(1),agl:+(a.grp.position.y-best.h).toFixed(1),near:best.code,d:+bd.toFixed(0),pitch:+a.grp.rotation.x.toFixed(2),x:+a.grp.position.x.toFixed(1),z:+a.grp.position.z.toFixed(1)});}
return {n:out.length, sites:live.map(s=>s.code), ai:__sky.G.ai, planes:out};})()"""
async def main():
    async with async_playwright() as pw:
        br = await launch(pw); c = await ctx(br, 844, 390); p = await page(c, URL, 'sky'); await asyncio.sleep(1.5)
        await p.evaluate("__sky.S.gm=0; __sky.startGame('1p')"); await asyncio.sleep(1.5)
        s0 = await p.evaluate(SAMPLE)
        ok('1P: 9 AI airline planes in the global fleet, no wingman', s0['n'] == 9 and s0['ai'] is None, (s0['n'], s0['ai'], s0['sites']))
        starts = {}
        for q in s0['planes']: starts.setdefault(q['near'], []).append(q['nm'])
        print('nearest airport at start:', starts)
        phases = {q['i']: set() for q in s0['planes']}; maxagl = {q['i']: 0 for q in s0['planes']}; froms = {q['i']: set() for q in s0['planes']}
        airborne_sites = set(); jumps = 0; prev = {q['i']: (q['x'], q['z'], q['y']) for q in s0['planes']}
        nose = []
        for k in range(int(sys.argv[2]) if len(sys.argv) > 2 else 200):
            await asyncio.sleep(1.0)
            s = await p.evaluate(SAMPLE)
            for q in s['planes']:
                phases[q['i']].add(q['ph']); maxagl[q['i']] = max(maxagl[q['i']], q['agl']); froms[q['i']].add(q['from'] + '>' + q['to'])
                if q['agl'] > 60: airborne_sites.add(q['near'])
                if q['ph'] == 'takeoff' and q['agl'] > 5: nose.append(q['pitch'])
                px, pz, py = prev[q['i']]; dd = ((q['x']-px)**2 + (q['z']-pz)**2 + (q['y']-py)**2) ** .5
                if dd > 700: jumps += 1; print('jump', q, prev[q['i']])
                prev[q['i']] = (q['x'], q['z'], q['y'])
        need = {'park', 'taxi-out', 'takeoff', 'cruise', 'land', 'taxi-in'}
        for i in phases:
            ok(f'AI airline #{i}: full cycle phases', need <= phases[i], sorted(phases[i]))
            ok(f'AI airline #{i}: climbs to 200-350 m+', maxagl[i] >= 200, round(maxagl[i]))
            ok(f'AI airline #{i}: flies legs between different airports', len(froms[i]) >= 1 and all(r.split('>')[0] != r.split('>')[1] for r in froms[i]), sorted(froms[i]))
        ok('AI planes seen airborne near several different airports', len(airborne_sites) >= 2, sorted(airborne_sites))
        ok('no position jumps between phases (continuous path)', jumps == 0, jumps)
        ok('nose pitches UP during takeoff', nose and max(nose) > 0.1, (len(nose), max(nose) if nose else None))
        await p.screenshot(path='/workspace/sky-explorer-combat-2p/test/airflight.png')
        await p.evaluate("__sky.startGame('2p')"); await asyncio.sleep(1.5)
        s2 = await p.evaluate(SAMPLE); ok('2P: 8 AI airline planes, no wingman', s2['n'] == 8 and s2['ai'] is None, s2['n'])
        await br.close()
    errs = [e for e in ERR if e[1] in ('error', 'page')]
    ok('0 console/page errors', not errs, errs[:5])
    print('RESULT', 'ALL PASS' if not bad else f'{bad} FAIL')
asyncio.run(main())
