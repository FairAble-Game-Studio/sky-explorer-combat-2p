import sys; sys.path.insert(0, '/workspace/sky-explorer-combat-2p/test')
from h import *
from PIL import Image
FLY='''([x,z,h,yaw])=>{const q=__sky.G.P[0];__sky.setCraft(q,5);q.foot=false;q.cr=null;q.x=x;q.z=z;q.y=h;q.yaw=yaw;q.pitch=0;q.roll=0;q.gnd=false;q.spd=60;q.thr=.5;q.rpm=1;q.vx=Math.sin(yaw)*60;q.vz=-Math.cos(yaw)*60;q.vy=0;q.camOk=false;q.hp=120;q.fuel=100;q.grace=30}'''
def sheet(fs,o,cols=2):
    im=[Image.open(f) for f in fs]; w,h=im[0].size; r=(len(im)+cols-1)//cols
    S=Image.new('RGB',(w*cols,h*r)); [S.paste(m,(w*(i%cols),h*(i//cols))) for i,m in enumerate(im)]; S.save(o)
async def main():
    async with async_playwright() as pw:
        b = await launch(pw); c = await ctx(b, 640, 330); p = await page(c, FILE); await asyncio.sleep(4)
        await p.evaluate("__sky.S.gm=2"); await p.click('#b1p'); await asyncio.sleep(1)
        n = await p.evaluate('__sky.W.sites.length'); fs=[]
        for i in range(n):
            q = await p.evaluate('(i)=>{const s=__sky.W.sites[i];const l=s.tcen||s;let dx=l.x-s.x,dz=l.z-s.z;const d=Math.hypot(dx,dz)||1;dx/=d;dz/=d;if(!s.tcen){dx=0;dz=-1}return [s.x-dx*330,s.z-dz*330,s.h+110,Math.atan2(dx,-dz)]}', i)
            await p.evaluate(FLY, q); await asyncio.sleep(1.0); f=f'/tmp/c{i}.png'; await p.screenshot(path=f); fs.append(f)
        sheet(fs,'/tmp/sheet1.png'); fs=[]
        for m in range(1,5):
            await p.evaluate("(m)=>{__sky.goMenu();__sky.S.map=m;__sky.startGame('1p')}", m); await asyncio.sleep(1.5); f=f'/tmp/d{m}a.png'; await p.screenshot(path=f); fs.append(f)
            q = await p.evaluate('()=>{const s=__sky.W.sites[1];return [s.x,s.z+500,s.h+190,0.3]}'); await p.evaluate(FLY, q); await asyncio.sleep(1.0); f=f'/tmp/d{m}b.png'; await p.screenshot(path=f); fs.append(f)
            print(m, await p.evaluate("[__sky.W.sites.length,__sky.EN.length,__sky.W.forts.length,__sky.renderer.info.render.calls,__sky.renderer.info.render.triangles]"))
        sheet(fs,'/tmp/sheet2.png'); await b.close(); print('ERR', ERR[:12])
asyncio.run(main())
