# VG-19 maps + endless waves + FX test: python3 test/maps_waves.py [url]
import sys, asyncio, time; sys.path.insert(0, '/workspace/sky-explorer-combat-2p/test')
from h import *
URL = sys.argv[1] if len(sys.argv) > 1 else FILE
bad = 0
def ok(n, v, d=''):
    global bad; bad += not v; print('PASS' if v else 'FAIL', n, d, flush=True)
async def main():
    async with async_playwright() as pw:
        b = await launch(pw); c = await ctx(b, 844, 390); p = await page(c, URL, 'sky'); await asyncio.sleep(2)
        n = await p.evaluate("__sky.MAPS.length"); ok('20 maps in MAPS', n == 20, n)
        ok('BOUND expanded to 10000 (20x20 km)', await p.evaluate("BOUND") == 10000, await p.evaluate("[BOUND, HALF]"))
        await p.evaluate("document.querySelector('#tabs button[data-t=map]').click()"); await asyncio.sleep(0.8); await p.evaluate("document.getElementById('grid').scrollIntoView()"); await asyncio.sleep(0.3)
        cards = await p.evaluate("document.querySelectorAll('#grid .card, #grid button').length")
        hdr = await p.evaluate("document.getElementById('panel').innerText.slice(0,200)")
        ok('map menu header shows 20 แผนที่', '20 แผนที่' in hdr, hdr.replace('\n', ' | ')[:120])
        names = await p.evaluate("__sky.MAPS.map(m=>m.em+' '+m.n)")
        txt = await p.evaluate("document.getElementById('grid').innerText")
        ok('all 20 map cards listed', all(m.split(' ', 1)[1] in txt for m in names), cards)
        ok('cards show airport & base counts', 'สนามบิน' in txt and 'ฐาน' in txt)
        await p.screenshot(path='/workspace/sky-explorer-combat-2p/test/live_maps_waves.png')
        res = []
        for i in range(20):
            t0 = time.time()
            await p.evaluate(f"__sky.goMenu(); __sky.S.map={i}; __sky.S.gm=1; __sky.G.gm=1; __sky.S.pvp=false; __sky.startGame('1p')"); await asyncio.sleep(1.2)
            r = await p.evaluate("({m:__sky.G.map, f:__sky.W.forts.length, s:__sky.W.sites.length, en:__sky.EN.length, far:Math.max(...__sky.W.sites.concat(__sky.W.forts).map(s=>Math.max(Math.abs(s.x),Math.abs(s.z)))), w:__sky.G.wave, badge:(document.querySelector('.waveBadge')||{}).textContent, st:__sky.G.state})")
            r['load'] = round(time.time() - t0 - 1.2, 2); res.append(r)
            ok(f"map {i+1} {names[i]} loads 1P combat", r['m'] == i and r['f'] >= 6 and r['st'] == 'play' and r['w'] == 1, r)
        # waves on Mars (index 11)
        await p.evaluate("__sky.goMenu(); __sky.S.map=11; __sky.S.gm=1; __sky.G.gm=1; __sky.startGame('1p')"); await asyncio.sleep(1.2)
        nf = await p.evaluate("__sky.W.forts.length")
        for i in range(nf):
            await p.evaluate(f"__sky.onCapture({i}, 0)")
        await asyncio.sleep(0.5)
        r = await p.evaluate("({wt:__sky.G.waveT, own:__sky.W.forts.map(f=>f.own), btn:(()=>{const b=document.querySelector('.waveBtn');return b && b.style.display!=='none' ? b.textContent : null})(), badge:document.querySelector('.waveBadge').textContent, msg:__sky.G.P[0].msg})")
        ok('capturing all forts -> wave 1 victory + 10s countdown', r['wt'] > 0 and r['wt'] <= 10 and all(r['own']), r)
        ok("'🚨 เรียกเวฟใหม่เลย' button visible", r['btn'] and 'เรียกเวฟใหม่' in r['btn'], r['btn'])
        ok('victory message ชนะเวฟ 1', 'ชนะเวฟ 1' in (r['msg'] or ''), r['msg'])
        hp1 = await p.evaluate("Math.max(...__sky.EN.filter(e=>e.ty===2).map(e=>e.hp))")
        await p.click('.waveBtn'); await asyncio.sleep(0.8)
        r = await p.evaluate("({w:__sky.G.wave, wt:__sky.G.waveT, own:__sky.W.forts.map(f=>f.own), msg:__sky.G.P[0].msg, badge:document.querySelector('.waveBadge').textContent, alive:__sky.EN.filter(e=>e.f && e.ty>1 && e.ty!==6 && !e.dead).length, hp:Math.max(...__sky.EN.filter(e=>e.ty===2).map(e=>e.hp))})")
        ok('button -> wave 2 with fresh enemy bases (all uncaptured)', r['w'] == 2 and not any(r['own']) and r['alive'] > 0, r)
        ok('wave 2 turrets stronger', r['hp'] > hp1, (hp1, r['hp']))
        # fly to mars view and screenshot wave 2
        await p.evaluate("(()=>{const p=__sky.G.P[0], f=__sky.W.forts[0]; p.foot=false; p.x=f.x; p.z=f.z+900; p.y=f.h+260; p.yaw=0; p.pitch=-0.2;})()")
        await asyncio.sleep(1.0)
        await p.screenshot(path='/workspace/sky-explorer-combat-2p/test/live_wave2_mars.png')
        # countdown path -> wave 3
        nf = await p.evaluate("__sky.W.forts.length")
        for i in range(nf): await p.evaluate(f"__sky.onCapture({i}, 0)")
        await asyncio.sleep(11.5)
        r = await p.evaluate("({w:__sky.G.wave, own:__sky.W.forts.map(f=>f.own)})")
        ok('10s countdown auto-launches wave 3', r['w'] == 3 and not any(r['own']), r)
        # FX
        fx = await p.evaluate("({rings:FX.rings.length, fw: typeof fireworks, shock: typeof shockwave})")
        await p.evaluate("(()=>{const p=__sky.G.P[0]; p.in.boost=1;})()"); await asyncio.sleep(1.0)
        fx2 = await p.evaluate("FX.rings.filter(r=>r.l>0).length + FX.sl.filter(s=>s.l>0).length")
        ok('FX pools exist (shockwave rings, fireworks, speed lines)', fx['rings'] == 18 and fx['fw'] == 'function', fx)
        ext = [u for u in REQ if not (u.startswith('file:') or u.startswith('data:') or u.startswith('blob:') or u.startswith(URL.split('?')[0].rsplit('/', 1)[0]))]
        ok('0 console/page errors', not ERR, ERR[:5])
        ok('0 external requests', not ext, ext[:5])
        await b.close()
    print('RESULT', 'ALL PASS' if not bad else f'{bad} FAILED')
asyncio.run(main())
