import sys; sys.path.insert(0, '/workspace/sky-explorer-combat-2p/test')
from h import *
URL = sys.argv[1] if len(sys.argv) > 1 else FILE
OUT = sys.argv[2] if len(sys.argv) > 2 else '/tmp/'
OV = '''()=>{const out=[];for(const P of document.querySelectorAll('.pane')){const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>2&&s.display!='none'&&s.visibility!='hidden'&&s.opacity>0.05};const A=[...P.querySelectorAll('.bt,.joy,.tb button,.map')].filter(vis),H=[...P.querySelectorAll('.ins,.nv>div')].filter(vis);const hit=(a,b)=>{const p=a.getBoundingClientRect(),q=b.getBoundingClientRect();return p.left<q.right-1&&q.left<p.right-1&&p.top<q.bottom-1&&q.top<p.bottom-1};const nm=e=>e.dataset.b||e.dataset.a||e.className;A.forEach((a,i)=>{for(const b of A.slice(i+1))if(hit(a,b)){const p=a.getBoundingClientRect(),q=b.getBoundingClientRect();if(a.classList.contains('bt')&&b.classList.contains('bt')){const d=Math.hypot(p.x+p.width/2-q.x-q.width/2,p.y+p.height/2-q.y-q.height/2);if(d>(Math.min(p.width,p.height)+Math.min(q.width,q.height))/2-2)continue}out.push(P.id+':'+nm(a)+'×'+nm(b))}for(const h of H)if(hit(a,h))out.push(P.id+':'+nm(a)+'×'+nm(h))});for(const e of A.concat(H)){const r=e.getBoundingClientRect(),q=P.getBoundingClientRect();if(r.left<q.left-1||r.right>q.right+1||r.top<q.top-1||r.bottom>q.bottom+1)out.push(P.id+':off '+nm(e))}}return out}'''
bad = 0
def ok(n, v, d=''):
    global bad; bad += not v; print('PASS' if v else 'FAIL', n, d, flush=True)
async def main():
    async with async_playwright() as pw:
        b = await launch(pw)
        for (w, h, tag) in ((390, 844, 'portrait'), (844, 390, 'land')):
            c = await ctx(b, w, h); p = await page(c, URL); T = Touch(p); await asyncio.sleep(2)
            for f in (0, 1):
                await p.evaluate("(f)=>{__sky.goMenu();__sky.S.gm=2;__sky.startGame('1p');if(f){const s=__sky.W.sites[0];const q=__sky.G.P[0];__sky.spawnAt(q,s,0,true);q.x=q.cr.x+6;q.z=q.cr.z}else __sky.G.P[0].nk=2}", f); await asyncio.sleep(1.2); o = await p.evaluate(OV); ok(f'1P {tag} HUD/controls no overlap foot={f}', not o, o)
            await p.evaluate("__sky.goMenu();__sky.S.ac=[5,11]"); await p.click('#b2p'); await asyncio.sleep(1.5); o = await p.evaluate(OV); ok(f'2P {tag} aircraft no overlap', not o, o); await p.screenshot(path=f'/tmp/sp_{tag}.png')
            m = lambda n, i: mid(p, f'#pane{i} .bt[data-b="{n}"]')
            u0 = await m('up', 0); u1 = await m('up', 1); j0 = await mid(p, '#pane0 .joy'); j1 = await mid(p, '#pane1 .joy')
            await T.down(1, *u0); await T.down(2, *u1); await asyncio.sleep(3); await T.down(3, *j0); await T.down(4, *j1); await T.move(3, j0[0], j0[1] - 32); await T.move(4, j1[0] + 32, j1[1]); await asyncio.sleep(1)
            i = await p.evaluate("__sky.G.P.map(q=>[+q.in.x.toFixed(2),+q.in.y.toFixed(2)])"); s = await st(p); ok(f'2P {tag} four fingers at once, isolated', abs(i[0][0]) < .1 and i[0][1] > .5 and i[1][0] > .5 and abs(i[1][1]) < .1 and s[0]['spd'] > 5 and s[1]['y'] > 9, (i, round(s[0]['spd']), round(s[1]['y'])))
            for k in (1, 2, 3, 4): await T.up(k)
            await p.locator('#pane1 [data-a=flip]').dispatch_event('pointerdown', {'pointerId': 70}); await asyncio.sleep(.6); fl = await p.evaluate('__sky.G.flipP2')
            j1 = await mid(p, '#pane1 .joy'); await T.down(4, *j1); await T.move(4, j1[0] - 32, j1[1] + 32); await asyncio.sleep(.5); i = await p.evaluate("[+__sky.G.P[1].in.x.toFixed(2),+__sky.G.P[1].in.y.toFixed(2)]"); await p.screenshot(path=f'/tmp/sp_{tag}_flip.png'); await T.up(4)
            ok(f'2P {tag} P2 flipped: his right=right, his up=up', fl and i[0] > .3 and i[1] > .3, i)
            await p.locator('#pane1 [data-a=flip]').dispatch_event('pointerdown', {'pointerId': 71})
            await p.evaluate("()=>{const s=__sky.W.sites[0],q=__sky.G.P;q[1].fuel=100;__sky.spawnAt(q[1],s,1,true);q[1].x=s.enter.x+8;q[1].z=s.enter.z;q[1].y=s.h+.1;q[1].yaw=q[1].camYaw=1.57;const e=__sky.EN.find(e=>!e.dead&&e.ty<2),a=q[0];a.x=-300;a.z=-900;a.y=300;a.gnd=false;a.yaw=.4;a.pitch=0;a.roll=.2;a.spd=70;a.thr=.7;a.camOk=false;a.grace=30;e.x=a.x+Math.sin(.4)*190;e.z=a.z-Math.cos(.4)*190;e.y=310;e.hp=30}"); f = await m('fire', 0); await asyncio.sleep(1.0); await T.down(1, *f); await asyncio.sleep(.35); await p.screenshot(path=f'{OUT}live_2p_split.png' if tag == 'land' and OUT != '/tmp/' else f'/tmp/sp_{tag}_mix.png'); await T.up(1); o = await p.evaluate(OV); ok(f'2P {tag} foot+air no overlap', not o, o)
            await c.close()
        await b.close(); print('ERR', ERR[:10]); print('failures', bad + len(ERR))
asyncio.run(main())
