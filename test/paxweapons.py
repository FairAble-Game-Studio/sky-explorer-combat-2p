# Passenger mode must have no weapon buttons/HUD: python3 test/paxweapons.py [url ...]
import sys, asyncio; sys.path.insert(0, '/workspace/sky-explorer-combat-2p/test')
from h import *
bad = 0
def ok(n, v, d=''):
    global bad; bad += not v; print('PASS' if v else 'FAIL', n, d, flush=True)
VIS = "(()=>{const P=__sky.PANES[0], d=P.d, p=__sky.G.P[0]; const o={gm:G.gm, foot:p.foot, gnd:p.gnd}; for (const n of ['fire','mis','flare','nuke']) { const b=d.querySelector('.bt[data-b='+n+']'); o[n]=getComputedStyle(b).display!=='none' && b.getBoundingClientRect().width>0; } o.am=getComputedStyle(d.querySelector('.nv .am')).display!=='none'; const wb=d.querySelector('.waveBadge'); o.wave=!!wb && getComputedStyle(wb).display!=='none'; const pv=d.querySelector('.pvpHud'); o.pvp=!!pv && getComputedStyle(pv).display!=='none'; return o;})()"
UPG = "[...document.querySelectorAll('#upgList .upgB')].map(b=>b.dataset.k)"
async def states(p, gm, mode, tag):
    await p.evaluate(f"goMenu()"); await asyncio.sleep(0.3)
    await p.evaluate(f"document.querySelector('#modes button[data-m=\"{gm}\"]').click()"); await asyncio.sleep(0.2)
    await p.click('#b1p' if mode == '1p' else '#b2p'); await asyncio.sleep(1.5)
    res = {}
    res['parked'] = await p.evaluate(VIS)
    await p.evaluate("(()=>{const p=__sky.G.P[0]; p.gnd=false; p.y+=300; p.spd=80;})()"); await asyncio.sleep(0.7)
    res['flight'] = await p.evaluate(VIS)
    await p.evaluate("(()=>{const p=__sky.G.P[0]; p.gnd=true; p.spd=0; p.thr=0;})()"); await asyncio.sleep(0.3)
    await p.evaluate("(()=>{const p=__sky.G.P[0]; try{ exitCraft(p); }catch(e){ p.foot=true; }})()"); await asyncio.sleep(0.7)
    res['foot'] = await p.evaluate(VIS)
    for st, o in res.items():
        w = [o[n] for n in ['fire', 'mis', 'flare', 'nuke']]
        if gm == 0:
            ok(f'{tag} Passenger {mode} {st} (foot={o["foot"]}): fire/mis/flare/nuke hidden, ammo HUD hidden, wave badge hidden, PvP HUD hidden', not any(w) and not o['am'] and not o['wave'] and not o['pvp'] and o['gm'] == 0, o)
        else:
            ok(f'{tag} gm{gm} {mode} {st}: weapon buttons visible', o['fire'] and (o['foot'] or o['nuke']), o)
    if gm == 0:
        # firing attempts blocked
        b0 = await p.evaluate("[BL.length, MS.length, NKF.length]")
        await p.keyboard.down('Space'); await p.keyboard.press('KeyE'); await p.keyboard.press('KeyX'); await p.keyboard.press('KeyZ'); await asyncio.sleep(0.6); await p.keyboard.up('Space')
        await p.evaluate("(()=>{const p=__sky.G.P[0]; fireMissile(p); dropNuke(p); p.in.fire=1;})()"); await asyncio.sleep(0.6)
        b1 = await p.evaluate("[BL.length, MS.length, NKF.length]")
        ok(f'{tag} Passenger {mode}: keyboard/touch fire, missile, nuke blocked (no bullets/missiles/nukes spawned)', b1[0] <= b0[0] and b1[1] == b0[1] and b1[2] == b0[2], (b0, b1))
        await p.evaluate("APT.openUpg(0)"); await asyncio.sleep(0.3)
        u = await p.evaluate(UPG); ok(f'{tag} Passenger {mode}: upgrade panel has no 🔫 weapon upgrade', 'uWpn' not in u, u)
        await p.evaluate("document.getElementById('upgX').click()")
    else:
        await p.evaluate("APT.openUpg(0)"); await asyncio.sleep(0.3)
        u = await p.evaluate(UPG); ok(f'{tag} gm{gm} {mode}: upgrade panel still offers weapon upgrade', 'uWpn' in u, u)
        await p.evaluate("document.getElementById('upgX').click()")
async def main():
    urls = sys.argv[1:] or [FILE]
    async with async_playwright() as pw:
        br = await launch(pw)
        for url in urls:
            tag = 'hub' if 'submarine' in url else 'sky'
            for (w, h, ori) in [(844, 390, 'land'), (390, 844, 'port')]:
                c = await ctx(br, w, h); p = await page(c, url, tag); await asyncio.sleep(1.5)
                for gm in [0, 1, 2]:
                    for mode in (['1p', '2p'] if ori == 'land' else ['1p']):
                        await states(p, gm, mode, f'{tag}/{ori}')
                if gm == 0: pass
                # switch pause war on then off: weapons return in combat, hidden again in peace
                await p.evaluate("goMenu()"); await asyncio.sleep(0.3)
                await p.evaluate("document.querySelector('#modes button[data-m=\"0\"]').click()"); await p.click('#b1p'); await asyncio.sleep(1.2)
                await p.evaluate("setGm(2)"); await asyncio.sleep(0.5); o = await p.evaluate(VIS)
                ok(f'{tag}/{ori} Passenger -> pause war ON: weapons visible again', o['fire'] and (o['foot'] or o['nuke']), o)
                await p.evaluate("setGm(0)"); await asyncio.sleep(0.5); o = await p.evaluate(VIS)
                ok(f'{tag}/{ori} war OFF back to peace: weapons hidden again', not (o['fire'] or o['mis'] or o['flare'] or o['nuke']) and not o['am'], o)
                await p.screenshot(path=f'/workspace/sky-explorer-combat-2p/test/paxweapons_{tag}_{ori}.png')
                await c.close()
        await br.close()
    errs = [e for e in ERR if e[1] in ('error', 'page')]
    ok('0 console/page errors', not errs, errs[:5])
    print('RESULT', 'ALL PASS' if not bad else f'{bad} FAIL')
asyncio.run(main())
