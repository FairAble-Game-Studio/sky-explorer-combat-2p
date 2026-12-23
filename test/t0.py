import sys; sys.path.insert(0, '/workspace/sky-explorer-combat-2p/test')
from h import *
async def main():
    async with async_playwright() as pw:
        b = await launch(pw); c = await ctx(b); p = await page(c, FILE)
        await asyncio.sleep(8); print(await p.evaluate('__sky.thumbs')); await p.screenshot(path='/tmp/s_menu.png')
        await p.click('#b1p'); await asyncio.sleep(4); await p.screenshot(path='/tmp/s_play.png'); print(json.dumps(await st(p))[:900])
        await b.close(); print('ERR', ERR[:12])
asyncio.run(main())
