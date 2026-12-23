import sys; sys.path.insert(0, '/workspace/sky-explorer-combat-2p/test')
from h import *
async def main():
    async with async_playwright() as pw:
        b = await launch(pw); c = await ctx(b, 844, 390); p = await page(c, FILE)
        await asyncio.sleep(4); await p.screenshot(path='/tmp/m_land.png')
        await p.click('#b1p'); await asyncio.sleep(2)
        info = await p.evaluate('__sky.W.sites.map(s=>[s.code,Math.round(s.x),Math.round(s.z),s.h,Object.keys(s).join()].join(" "))'); print('\n'.join(info[:2])); print(len(info))
        # foot at terminal
        print(await p.evaluate('''()=>{const s=__sky.W.sites[0],q=__sky.G.P[0];__sky.spawnAt(q,s,0,true);return JSON.stringify([s.enter,s.queue&&s.queue.slice?s.queue.slice(0,2):s.queue,s.shops,s.tcen,s.lift,s.gate,s.zone])}'''))
        await asyncio.sleep(1.5); await p.screenshot(path='/tmp/w0.png')
        await p.evaluate('''()=>{const s=__sky.W.sites[0],q=__sky.G.P[0];const e=s.tcen;q.x=e.x;q.z=e.z;q.y=s.h+.2;q.camOk=false}''')
        await asyncio.sleep(1.5); await p.screenshot(path='/tmp/w1.png'); print(json.dumps((await st(p))[0]))
        await p.evaluate('''()=>{const s=__sky.W.sites[0],q=__sky.G.P[0];const e=s.shops[0];q.x=e.x;q.z=e.z;q.y=s.h+.2;q.camOk=false}''')
        await asyncio.sleep(1.2); await p.screenshot(path='/tmp/w2.png'); print((await st(p))[0]['shop'])
        await b.close(); print('ERR', ERR[:12])
asyncio.run(main())
