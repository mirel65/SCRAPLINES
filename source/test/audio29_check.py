import asyncio, sys, json, base64, os
from playwright.async_api import async_playwright
# V29 audio: the context survives suspend / hidden / close / a stuck clock, the music theme and ambience follow the
# screen, a burst of 200 effects is capped, the settings switch it all off and back on, and every theme and ambience
# is rendered offline to test/audio/v29_*.wav with its peak and RMS.   python3 audio29_check.py $PWD/page29.html [norender]
EV = "src => window.__S().ev(src)"
async def st(pg, tag):
    s = await pg.evaluate(EV, "JSON.stringify({ state: AC && AC.state, t: AC && +AC.currentTime.toFixed(2), master: master && +master.gain.value.toFixed(3), mus: AU.ch && +AU.ch.mus.gain.value.toFixed(3), amb: AU.ch && +AU.ch.amb.gain.value.toFixed(3), cur: AU.cur, want: AU.want, bar: AU.cur && AU.themes[AU.cur] && AU.themes[AU.cur].st ? AU.themes[AU.cur].st.bar : null, mix: AU.mix, tension: +AU.tension.toFixed(2), beds: !!AU.beds, voices: VOICES, sound })")
    print(tag.ljust(22), s); return json.loads(s)
async def main():
    url = sys.argv[1]
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); errs = []
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.goto('file://' + url); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(600)
        await pg.click('[data-skip]'); await pg.wait_for_selector('[data-act=hq]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(2500)
        a = await st(pg, 'HQ'); ok = {'hq': a['state'] == 'running' and a['cur'] == 'hq' and (a['bar'] or 0) > 0 and a['mus'] > 0 and a['beds']}
        await pg.evaluate("() => window.__S().startTour(null)"); await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000); await pg.wait_for_timeout(3000)
        a = await st(pg, 'BASE WALK'); ok['walk'] = a['cur'] == 'walk'   # (the walk starts in the hangar: the cave mix)
        await pg.evaluate(EV, "(cam.x = 1500 + BOFF.x, cam.y = 1300 + BOFF.y, 0)"); await pg.wait_for_timeout(1200)
        a = await st(pg, 'BASE WALK, CAVES'); ok['cave'] = a['mix']['cave'] == 1
        # leave the walk, start a site defence
        await pg.evaluate(EV, "(G = null, M = null, CTX = null, 0)"); await pg.wait_for_timeout(300)
        await pg.evaluate("() => { const S = window.__S(); const c = { id: 991, kind: 'defend', site: 's7', deadline: 99 }; S.SAVE.contracts.push(c); S.startMission(c, [{key:'ALPHA',type:'rifle'}], 'mule'); }")
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000); await pg.wait_for_timeout(2500)
        a = await st(pg, 'DEFEND, START'); ok['jungle'] = a['cur'] == 'jungle' and a['mix']['jungle'] == 1
        await pg.evaluate(EV, "(G.t = 11.5, 0)"); await pg.wait_for_timeout(9000)
        a = await st(pg, 'DEFEND, WAVE 1')
        await pg.evaluate(EV, "(G.ents.filter(e => e.team === 'n').forEach(e => { e.seen = true; e.x = cam.x + (Math.random() - 0.5) * 300; e.y = cam.y + (Math.random() - 0.5) * 300; }), 0)")
        n = await pg.evaluate(EV, "G.ents.filter(e => e.team === 'n' && !e.dead).length"); print('   foes on the map', n)
        if n < 14: await pg.evaluate(EV, "(AU.want = 'assault', 0)")
        await pg.wait_for_timeout(2500); a = await st(pg, 'DEFEND, BIG FIGHT')
        # the dropout cases
        await pg.evaluate(EV, "(AC.suspend(), 0)"); await pg.wait_for_timeout(400); a = await st(pg, 'SUSPENDED')
        await pg.mouse.click(200, 300); await pg.wait_for_timeout(600); a = await st(pg, '  after a tap'); ok['suspend'] = a['state'] == 'running'
        await pg.evaluate("() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); }"); await pg.wait_for_timeout(1200)
        a = await st(pg, 'HIDDEN'); hid = a['mus']
        await pg.evaluate("() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); }"); await pg.wait_for_timeout(1500)
        a = await st(pg, '  visible again'); ok['hidden'] = hid < 0.01 and a['mus'] > 0.05
        await pg.evaluate(EV, "(AC.close(), 0)"); await pg.wait_for_timeout(500); a = await st(pg, 'CLOSED')
        await pg.mouse.click(200, 300); await pg.wait_for_timeout(1800); a = await st(pg, '  after a tap'); ok['closed'] = a['state'] == 'running' and a['cur'] is not None
        await pg.evaluate(EV, "(AU.stuck = true, window.__ac0 = AC, 0)"); await pg.mouse.click(200, 300); await pg.wait_for_timeout(1500)
        a = await st(pg, 'STUCK CLOCK, a tap'); ok['stuck'] = a['state'] == 'running' and await pg.evaluate(EV, "window.__ac0 !== AC")
        r = await pg.evaluate(EV, "(() => { const names = ['boom', 'mg', 'rifle', 'shotgun', 'rocket', 'thud', 'clank', 'turret', 'acan', 'stab']; let mx = 0; for (let i = 0; i < 200; i++) { lastS[names[i % names.length]] = -9; sfx(names[i % names.length], 1); mx = Math.max(mx, VOICES); } return mx; })()")
        print('BURST of 200: peak voices', r); await pg.wait_for_timeout(1500); a = await st(pg, '  1.5 s later'); ok['burst'] = r <= 64 and a['state'] == 'running' and a['voices'] < 20
        await pg.evaluate(EV, "(SET.mus = 0, SET.amb = 0, applySettings(true), 0)"); await pg.wait_for_timeout(1200); a = await st(pg, 'MUSIC+AMB 0'); off = a['cur'] is None and not a['beds']
        await pg.evaluate(EV, "(SET.mus = 35, SET.amb = 40, applySettings(true), 0)"); await pg.wait_for_timeout(1500); a = await st(pg, '  back to 35/40'); ok['sliders'] = off and a['cur'] is not None and a['beds']
        await pg.evaluate(EV, "(SET.sound = false, applySettings(true), 0)"); await pg.wait_for_timeout(1000); a = await st(pg, 'SOUND OFF'); soff = a['master'] == 0 and a['cur'] is None
        await pg.evaluate(EV, "(SET.sound = true, applySettings(true), 0)"); await pg.wait_for_timeout(1500); a = await st(pg, '  sound on'); ok['sound'] = soff and a['master'] > 0 and a['cur'] is not None
        await pg.evaluate(EV, "(pause(), 0)"); await pg.wait_for_timeout(200); await pg.click('[data-act=sound]'); await pg.wait_for_timeout(900); a = await st(pg, 'PAUSE MENU: sound off'); poff = a['master'] == 0 and a['cur'] is None
        await pg.click('[data-act=sound]'); await pg.wait_for_timeout(1500); a = await st(pg, '  sound on again'); ok['pause'] = poff and a['master'] > 0 and a['cur'] is not None
        await pg.evaluate(EV, "(resume(), 0)")
        # the settings sheet has the two sliders
        await pg.evaluate(EV, "(G = null, M = null, CTX = null, 0)"); await pg.evaluate("() => window.__S().openHQ()"); await pg.wait_for_timeout(400)
        await pg.click('#hq-settings'); await pg.wait_for_timeout(400)
        ok['ui'] = await pg.locator('#set-mus').count() == 1 and await pg.locator('#set-amb').count() == 1
        await pg.locator('#set-mus').scroll_into_view_if_needed(); await pg.screenshot(path='shots/v29_audio_settings.png')
        print('OK', ok)
        if 'norender' not in sys.argv:
            os.makedirs('audio', exist_ok=True)
            for kind, name, secs in [('music', 'hq', 40), ('music', 'walk', 40), ('music', 'jungle', 40), ('music', 'assault', 30), ('amb', 'jungle', 20), ('amb', 'base', 20), ('amb', 'cave', 20)]:
                r = await pg.evaluate("a => window.__S().ev(`auRender('${a[0]}', '${a[1]}', ${a[2]})`)", [kind, name, secs])
                open(f'audio/v29_{kind}_{name}.wav', 'wb').write(base64.b64decode(r['wav']))
                print(f'WAV {kind:5} {name:8} {secs}s  peak {r["peak"]:6.1f} dBFS  rms {r["rms"]:6.1f} dBFS')
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
