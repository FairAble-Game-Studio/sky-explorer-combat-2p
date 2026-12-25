# VG-22: pinned online-room buttons, A380/747 2nd deck + stairs, varied airport distances.  python3 test/vg22.py [url ...]
import sys, asyncio; sys.path.insert(0, '/workspace/sky-explorer-combat-2p/test')
from h import *
SHOT = '/workspace/sky-explorer-combat-2p/test/'
bad = 0
def ok(n, v, d=''):
    global bad; bad += not v; print('PASS' if v else 'FAIL', n, d, flush=True)
BOX = """(()=>{const o={ih:innerHeight,iw:innerWidth,ps:document.getElementById('panel').scrollTop,ms:document.getElementById('mScroll').scrollTop};for(const id of ['bMake','bJoin','b1p','b2p','bTut']){const r=document.getElementById(id).getBoundingClientRect();const e=document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2);o[id]={t:+r.top.toFixed(1),b:+r.bottom.toFixed(1),l:+r.left.toFixed(1),r:+r.right.toFixed(1),txt:document.getElementById(id).textContent.trim(),hit:!!(e&&(e===document.getElementById(id)||document.getElementById(id).contains(e)))};}return o;})()"""
async def pinned(br, url, tag):
    for (w, h) in [(375, 667), (390, 844), (667, 375), (844, 390)]:
        c = await ctx(br, w, h); p = await page(c, url, tag); await asyncio.sleep(2)
        o = await p.evaluate(BOX)
        for id in ['bMake', 'bJoin', 'b1p', 'b2p', 'bTut']:
            b = o[id]
            ok(f'{tag} {w}x{h}: #{id} "{b["txt"]}" fully inside viewport, no scrolling', b['t'] >= 0 and b['b'] <= o['ih'] and b['l'] >= 0 and b['r'] <= o['iw'] and b['hit'] and o['ps'] == 0 and o['ms'] == 0, (b, o['ih']))
        if (w, h) == (844, 390) and tag == 'hub' or (w, h) == (375, 667) and tag == 'sky':
            await p.screenshot(path=SHOT + 'live_join_pinned.png' if tag == 'hub' and w == 844 else SHOT + f'vg22_join_{tag}_{w}x{h}.png')
        await p.touchscreen.tap(*(await mid(p, '#bJoin'))); await asyncio.sleep(0.6)
        j = await p.evaluate("(()=>{const ov=document.getElementById('joinOv'),i=document.getElementById('codeIn');return [!ov.classList.contains('hidden'), i && i.maxLength, i && i.placeholder]})()")
        ok(f'{tag} {w}x{h}: tapping 🔑 ใส่รหัสห้อง opens the 4-letter room code modal', j[0] and j[1] == 4, j)
        await c.close()
async def deck(br, url, tag, ac, shot=None):
    c = await ctx(br, 844, 390); p = await page(c, url, tag); await asyncio.sleep(1.5)
    await p.evaluate(f"__sky.S.ac[0]={ac};__sky.S.gm=0"); await p.click('#b1p'); await asyncio.sleep(2)
    nm = await p.evaluate("__sky.G.P[0].A.n")
    await p.touchscreen.tap(*(await mid(p, '#pane0 .bt[data-b="cab"]'))); await asyncio.sleep(1.2)
    d = await p.evaluate("(()=>{const q=G.P[0],C=CABINS[0];let stairs=0;C.g.traverse(o=>{});return [q.inCabin, C.L.dd, C.L.st, C.L.seats.filter(s=>s.up).length, C.g.children.length]})()")
    btn = p.locator('#pane0 .bt[data-b="deck"]')
    ok(f'{tag} {nm}: 🚶 เดินในเครื่อง enters a double-deck cabin with staircase + upper seats', d[0] and d[1] and d[3] > 0, d)
    ok(f'{tag} {nm}: 🪜 ขึ้นชั้น 2 button visible on deck 1', await btn.is_visible() and 'ขึ้นชั้น 2' in await btn.inner_text(), await btn.inner_text())
    await btn.tap(); await asyncio.sleep(6)
    q = await p.evaluate("(()=>{const q=G.P[0];return [+(q.cy||0).toFixed(2), CABINS[0].L.uh, q.deckTo||0]})()")
    ok(f'{tag} {nm}: 🪜 ขึ้นชั้น 2 climbs the stairs to the Upper Deck (y = {q[1]})', abs(q[0] - q[1]) < 0.05 and not q[2], q)
    ok(f'{tag} {nm}: button now says 🪜 ลงชั้น 1', 'ลงชั้น 1' in await btn.inner_text(), await btn.inner_text())
    if shot:
        await p.evaluate("(()=>{const q=G.P[0];q.cz=3.2;q.cx=0.1;q.ccy=Math.PI*0.82;})()"); await asyncio.sleep(1.5)
        await p.screenshot(path=shot)
    await p.touchscreen.tap(*(await mid(p, '#pane0 .bt[data-b="seat"]'))); await asyncio.sleep(0.8)
    s = await p.evaluate("(()=>{const q=G.P[0];return [q.sit, q.sit>=0 && !!CABINS[0].L.seats[q.sit].up]})()")
    ok(f'{tag} {nm}: 💺 นั่งดูวิว sits in an Upper Deck VIP seat', s[0] >= 0 and s[1], s)
    await p.touchscreen.tap(*(await mid(p, '#pane0 .bt[data-b="seat"]'))); await asyncio.sleep(0.6)
    await btn.tap(); await asyncio.sleep(7)
    q = await p.evaluate("(()=>{const q=G.P[0];return [+(q.cy||0).toFixed(2), q.deckTo||0]})()")
    ok(f'{tag} {nm}: 🪜 ลงชั้น 1 returns to Deck 1 (y = 0)', q[0] < 0.05 and not q[1] and 'ขึ้นชั้น 2' in await btn.inner_text(), q)
    await c.close()
async def single(br, url, tag):
    c = await ctx(br, 844, 390); p = await page(c, url, tag); await asyncio.sleep(1.5)
    await p.evaluate("__sky.S.ac[0]=1;__sky.S.gm=0"); await p.click('#b1p'); await asyncio.sleep(2)
    await p.evaluate("enterCabin(G.P[0])"); await asyncio.sleep(0.8)
    ok(f'{tag} single-deck Regional Jet: no 🪜 deck button, cabin not double-deck', not await p.locator('#pane0 .bt[data-b="deck"]').is_visible() and not await p.evaluate("!!CABINS[0].L.dd"))
    await c.close()
async def airports(br, url, tag):
    c = await ctx(br, 844, 390); p = await page(c, url, tag); await asyncio.sleep(1.5)
    await p.evaluate("__sky.S.gm=2"); await p.click('#b1p'); await asyncio.sleep(2)
    r = await p.evaluate("""(()=>{const S=W.sites, nn=[], pairs=[];for(let i=0;i<S.length;i++){let bd=1e9;for(let j=0;j<S.length;j++){if(i==j)continue;const d=Math.hypot(S[i].x-S[j].x,S[i].z-S[j].z);pairs.push(d);if(d<bd)bd=d;}nn.push([S[i].code,Math.round(bd)]);}
      const flat=S.filter(s=>!s.cv).map(s=>{const hs=[];for(let a=-420;a<=420;a+=70)for(let b=-680;b<=680;b+=80){const x=s.rot?s.x+b:s.x+a, z=s.rot?s.z+a:s.z+b; hs.push(W.terr(x,z));}return [s.code, +Math.min(...hs).toFixed(1), +Math.max(...hs).toFixed(1)];});
      return {map:MAPS[W.i].n, nn, minPair:Math.round(Math.min(...pairs)), flat};})()""")
    nn = [d for _, d in r['nn']]
    ok(f'{tag} World Tour: no two airports overlap (min pairwise distance {r["minPair"]} m >= 1400 m)', r['minPair'] >= 1400, r['nn'])
    ok(f'{tag} World Tour nearest-airport distances: short <2.5km, medium 2.5-5km, long >6km all present', any(d < 2500 for d in nn) and any(2500 <= d <= 5000 for d in nn) and any(d > 6000 for d in nn), r['nn'])
    ok(f'{tag} World Tour: every land airport terrain flat at 8 m', all(abs(a - 8) < 0.5 and abs(b - 8) < 0.5 for _, a, b in r['flat']), r['flat'])
    await c.close()
async def main():
    urls = sys.argv[1:] or [FILE]
    async with async_playwright() as pw:
        br = await launch(pw)
        for url in urls:
            tag = 'hub' if 'submarine' in url else 'sky'
            await pinned(br, url, tag)
            await deck(br, url, tag, 18, SHOT + 'live_a380_deck2.png' if tag == 'sky' else None)
            await deck(br, url, tag, 0)
            await single(br, url, tag)
            await airports(br, url, tag)
        await br.close()
    errs = [e for e in ERR if e[1] in ('error', 'page')]
    ok('0 console/page errors', not errs, errs[:5])
    ext = [u for u in REQ if not (u.startswith('file:') or u.startswith('https://fairable-game-studio.github.io/') or u.startswith('data:') or u.startswith('blob:'))]
    ok('0 external requests', not ext, ext[:5])
    print('RESULT', 'ALL PASS' if not bad else f'{bad} FAIL')
asyncio.run(main())
