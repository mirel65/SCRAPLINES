import asyncio, sys
from playwright.async_api import async_playwright
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
P = 'shots/v12_'
async def gt(pg, secs):
    t0 = await pg.evaluate("() => window.__S().G.t")
    while await pg.evaluate("() => window.__S().G.t") < t0 + secs: await pg.wait_for_timeout(20)
async def start(pg, kind, wk, keys="['ALPHA', 'DELTA', 'PONY1', 'PONY2']"):
    await pg.evaluate("() => window.__S().openHQ()"); await pg.wait_for_timeout(300)
    await pg.evaluate(f"() => {{ const S = window.__S(); let c = S.SAVE.contracts.find(c => c.kind === '{kind}'); if (!c) {{ c = {{ id: ++S.SAVE.seq, kind: '{kind}' }}; S.SAVE.contracts.push(c); }} S.startMission(c, {keys}, '{wk}'); }}")
    await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000); await pg.wait_for_timeout(500)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script(FF)
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.click('[data-skip]'); await pg.wait_for_selector('[data-act=hq]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(800)
        await pg.evaluate("() => { const S = window.__S(), s = S.SAVE; s.base.cmd = 4; s.base.hangar = 2; s.base.pad = 2; s.base.barracks = 3; s.day = 9; s.rook = true; s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'},{key:'ECHO',type:'breach'}]; S.refreshOffers(); S.openHQ(); }")
        await pg.click('[data-tab=army]'); await pg.wait_for_timeout(300)
        await pg.click('[data-walker=heron]'); await pg.wait_for_timeout(200); await pg.click('[data-pony]'); await pg.wait_for_timeout(200); await pg.click('[data-pony]'); await pg.wait_for_timeout(400)
        el = pg.locator('.heron-pick'); await el.scroll_into_view_if_needed(); await pg.wait_for_timeout(200)
        await pg.screenshot(path=P + 'army.png')
        # a clean comparison sheet: the Mule for scale, then the three Heron designs, each at 3.2x
        await pg.evaluate("""() => { const S = window.__S(), cv = document.createElement('canvas'); cv.id = 'cmp'; cv.width = 1600; cv.height = 560; Object.assign(cv.style, { position: 'fixed', left: 0, top: 0, width: '1600px', height: '560px', zIndex: 99999, background: '#2b2a22' }); document.body.appendChild(cv);
          const c = cv.getContext('2d'), old = S.setCtx(c); c.fillStyle = '#3a372b'; c.fillRect(0, 0, 1600, 560);
          const items = [['Old Mule (now)', 'mule', 0], ['1 · Wedge', 'heron', 1], ['2 · Shell', 'heron', 2], ['3 · Spine', 'heron', 3]];
          items.forEach(([label, model, d], i) => { c.save(); c.translate(200 + i * 400, 270); c.scale(3.6, 3.6);
            const m = { x: 0, y: 0, face: -Math.PI / 2, aim: -Math.PI / 2, moving: false, legT: 0, heat: 0, spin: 0.4, model, design: d, downed: false, rockets: 2, side: 1 };
            if (model === 'mule') S.drawMech(m, false); else S.drawHeron(m, false); c.restore();
            c.fillStyle = '#e6dfcb'; c.font = '600 30px sans-serif'; c.textAlign = 'center'; c.fillText(label, 200 + i * 400, 520); });
          S.setCtx(old); }""")
        await pg.set_viewport_size({'width': 1600, 'height': 560}); await pg.wait_for_timeout(200)
        await pg.screenshot(path=P + 'heron_designs.png', clip={'x': 0, 'y': 0, 'width': 1600, 'height': 560})
        await pg.evaluate("() => document.getElementById('cmp').remove()")
        await pg.set_viewport_size({'width': 390, 'height': 844}); await pg.wait_for_timeout(300)
        for d in [1, 2, 3]:
            await pg.evaluate(f"() => {{ window.__S().SAVE.heronDesign = {d}; }}")
            await start(pg, 'hunt', 'heron')
            await pg.evaluate("() => { const S = window.__S(), m = S.G.mech; S.G.noFog = true; S.cam.x = m.x; S.cam.y = m.y + 30; S.setZoom(S.defaultZoom() * 2.0); }")
            await gt(pg, 0.4); await pg.screenshot(path=P + f'heron{d}_ingame.png')
        # cannon shot on a Thornback
        await pg.evaluate("() => { const S = window.__S(), G = S.G, m = G.mech, b = G.ms.beasts[0]; m.x = b.x; m.y = b.y + 230; m.aim = -Math.PI / 2; S.fireRockets(b.x, b.y); S.cam.x = b.x; S.cam.y = b.y + 120; S.setZoom(S.defaultZoom() * 1.2); }")
        await gt(pg, 0.42); await pg.screenshot(path=P + 'cannon_fire.png')
        await gt(pg, 0.12); await pg.screenshot(path=P + 'cannon_hit.png')
        print('after shot', await pg.evaluate("() => { const G = window.__S().G, b = G.ms.beasts[0]; return [Math.round(b.hp), b.dead, G.mech.rockets, document.querySelector('#btn-rockets').textContent.trim()]; }"))
        # the Bulwark in Dorn's yard
        await start(pg, 'bulwark', 'mule')
        await pg.evaluate("() => { const S = window.__S(); S.G.noFog = true; S.cam.x = 700; S.cam.y = 600; S.setZoom(S.defaultZoom() * 0.7); }")
        await gt(pg, 0.4); await pg.screenshot(path=P + 'bulwark_yard.png')
        await pg.evaluate("() => { const S = window.__S(), bw = S.G.ms.bw; S.cam.x = bw.x; S.cam.y = bw.y; S.setZoom(S.defaultZoom() * 1.8); }")
        await gt(pg, 0.3); await pg.screenshot(path=P + 'bulwark_close.png')
        await pg.evaluate("""() => { const S = window.__S(), G = S.G, m = G.mech, bw = G.ms.bw; m.x = 700; m.y = 900; m.order = { type: 'hold', x: 700, y: 900 }; G.squads.forEach((sq, i) => { sq.members.forEach(s => { s.x = 620 + i * 50 + Math.random() * 8; s.y = 930 + Math.random() * 8; }); sq.order = { type: 'hold', x: 620 + i * 50, y: 930 }; }); G.obj = 2; }""")
        await gt(pg, 6)
        await pg.evaluate("() => { const S = window.__S(); S.cam.x = 700; S.cam.y = 780; S.setZoom(S.defaultZoom() * 1.0); }")
        await gt(pg, 0.3); await pg.screenshot(path=P + 'bulwark_fight.png')
        print('bulwark', await pg.evaluate("() => { const G = window.__S().G, bw = G.ms.bw; return { hp: Math.round(bw.hp), parked: bw.parked, lost: G.lost, mech: Math.round(G.mech.hp), ponies: G.squads.filter(s => s.pony).map(s => Math.round(s.members[0].hp)) }; }"))
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
