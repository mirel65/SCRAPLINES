import asyncio, sys, json
from playwright.async_api import async_playwright
# V23 settings: change every setting, reload, check they stuck; save code export -> wipe -> import; a broken code is
# refused; screenshots of the sheet at each text size, the base screen and a mission HUD at Larger
URL = 'file://' + sys.argv[1]
FAILS = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: FAILS.append(what)
async def intro(pg):
    await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(400)
async def open_set(pg):
    await pg.click('#hq-settings'); await pg.wait_for_selector('.set-sheet'); await pg.wait_for_timeout(300)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=3, has_touch=True, is_mobile=True)
        await ctx.grant_permissions(['clipboard-read', 'clipboard-write'])
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.goto(URL); await intro(pg)
        d0 = await pg.evaluate("() => JSON.stringify({ set: localStorage.getItem('scrapline-settings'), tz: getComputedStyle(document.documentElement).getPropertyValue('--tz'), dpr: window.__S().ev('DPR'), sound: window.__S().ev('sound') })")
        print('defaults', d0)
        await open_set(pg)
        for tz in ['normal', 'large', 'larger']:
            await pg.click(f'[data-set=text][data-v={tz}]'); await pg.wait_for_timeout(250)
            await pg.screenshot(path=f'shots/v23_settings_sheet_{tz}.png', full_page=True)
        # change everything
        await pg.click('[data-set=sound][data-v=false]')
        await pg.evaluate("() => { const r = document.getElementById('set-vol'); r.value = 60; r.dispatchEvent(new Event('input', { bubbles: true })); }")
        await pg.click('[data-set=radio][data-v=fast]'); await pg.click('[data-set=text][data-v=large]'); await pg.click('[data-set=perf][data-v=true]')
        await pg.wait_for_timeout(200)
        live = await pg.evaluate("() => ({ sound: window.__S().ev('sound'), dpr: window.__S().ev('DPR'), radio: window.__S().ev('radioMul()'), tz: getComputedStyle(document.documentElement).getPropertyValue('--tz').trim() })")
        print('live', live)
        check(live['sound'] is False and live['dpr'] == 1.5 and abs(live['radio'] - 0.65) < 1e-9 and live['tz'] == '1.12', 'settings apply at once')
        await pg.click('[data-set=close]'); await pg.wait_for_timeout(200)
        await pg.reload(); await pg.wait_for_timeout(800)
        if await pg.locator('[data-act=intro]').count(): await intro(pg)
        st = await pg.evaluate("() => ({ set: JSON.parse(localStorage.getItem('scrapline-settings')), sound: window.__S().ev('sound'), dpr: window.__S().ev('DPR'), tz: getComputedStyle(document.documentElement).getPropertyValue('--tz').trim() })")
        print('after reload', st)
        s = st['set']
        check(s['sound'] is False and s['vol'] == 60 and s['radio'] == 'fast' and s['text'] == 'large' and s['perf'] is True, 'settings saved')
        check(st['sound'] is False and st['dpr'] == 1.5 and st['tz'] == '1.12', 'settings applied after reload')
        # the pause menu's sound switch stays in step: start a quick mission, toggle it, read the setting
        await pg.evaluate("() => { const S = window.__S(); S.SAVE.stage = 2; S.SAVE.squads = [{key:'ALPHA',type:'rifle'},{key:'BRAVO',type:'rifle'}]; const c = { id: 991, kind: 'hunt' }; S.SAVE.contracts.push(c); S.startMission(c, ['ALPHA', 'BRAVO'], 'mule'); }")
        await pg.wait_for_selector('#hud-top:not([hidden])', timeout=20000); await pg.wait_for_timeout(1500)
        await pg.click('#btn-pause'); await pg.wait_for_timeout(300); await pg.click('[data-act=sound]'); await pg.wait_for_timeout(200)
        snd = await pg.evaluate("() => ({ sound: window.__S().ev('sound'), set: JSON.parse(localStorage.getItem('scrapline-settings')).sound })")
        check(snd['sound'] is True and snd['set'] is True, 'pause-menu sound switch saved')
        await pg.click('[data-act=resume]'); await pg.wait_for_timeout(300)
        # HUD at Larger
        await pg.evaluate("() => { localStorage.setItem('scrapline-settings', JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('scrapline-settings')), { text: 'larger' }))); window.__S().ev('SET.text = \"larger\"; applySettings()'); }")
        await pg.wait_for_timeout(1200); await pg.screenshot(path='shots/v23_settings_hud_larger.png')
        hud = await pg.evaluate("() => { const r = id => document.getElementById(id).getBoundingClientRect(); return { top: r('hud-top').bottom, cmdTop: r('hud-cmd').top, cmdRight: r('hud-cmd').right, w: innerWidth, sw: document.documentElement.scrollWidth }; }")
        print('hud', hud); check(hud['cmdRight'] <= hud['w'] + 0.5 and hud['sw'] <= hud['w'], 'HUD fits the width at Larger')
        await pg.evaluate("() => window.__S().ev('SET.text = \"normal\"; applySettings()')"); await pg.wait_for_timeout(500)
        await pg.screenshot(path='shots/v23_settings_hud_normal.png')
        # leave the mission
        await pg.click('#btn-pause'); await pg.wait_for_timeout(300); await pg.click('[data-act=abort]'); await pg.click('[data-act=abort]'); await pg.wait_for_timeout(1500)
        if await pg.locator('[data-act=home]').count(): await pg.click('[data-act=home]'); await pg.wait_for_timeout(600)
        if await pg.locator('[data-act=hq]').count(): await pg.click('[data-act=hq]'); await pg.wait_for_timeout(600)
        # base screen at each text size
        for tz in ['normal', 'larger']:
            await pg.evaluate(f"() => window.__S().ev('SET.text = \"{tz}\"; applySettings(); refreshViews(true)')"); await pg.wait_for_timeout(400)
            await pg.screenshot(path=f'shots/v23_settings_hq_{tz}.png')
            sw = await pg.evaluate("() => [document.documentElement.scrollWidth, innerWidth]")
            check(sw[0] <= sw[1], f'base screen fits the width at {tz}')
        # ---- save code: export, wipe, import ----
        await pg.evaluate("() => { const S = window.__S(), s = S.SAVE; s.stage = 2; s.credits = 123456; s.day = 17; s.unlimited = false; s.base.cmd = 4; s.base.walls = 2; s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'},{key:'ECHO',type:'rifle'}]; window.__S().ev('writeSave()'); }")
        want = await pg.evaluate("() => { const s = window.__S().SAVE; return JSON.stringify({ credits: s.credits, day: s.day, base: s.base, squads: s.squads, seq: s.seq }); }")
        await open_set(pg); await pg.wait_for_timeout(600)
        await pg.click('[data-set=copy]'); await pg.wait_for_timeout(600)
        code = await pg.evaluate("() => { const t = document.querySelector('.set-code'); return t ? t.value : ''; }")
        clip = await pg.evaluate("() => navigator.clipboard.readText().catch(() => '')")
        msg = await pg.evaluate("() => (document.querySelector('.set-msg') || {}).textContent || ''")
        print('code', len(code), code[:40], '| clipboard same:', clip == code, '|', msg)
        check(code.startswith('SCRAP1') and clip == code, 'save code copied and shown')
        await pg.screenshot(path='shots/v23_settings_copied.png', full_page=True)
        await pg.click('[data-set=close]')
        await pg.evaluate("() => localStorage.clear()"); await pg.reload(); await pg.wait_for_timeout(800)
        if await pg.locator('[data-act=intro]').count(): await intro(pg)
        fresh = await pg.evaluate("() => window.__S().SAVE.day")
        check(fresh == 1, 'wiped: a fresh save')
        await open_set(pg); await pg.click('[data-set=load]'); await pg.wait_for_timeout(200)
        # a broken code first: change one character in the middle
        bad = code[:len(code) // 2] + ('A' if code[len(code) // 2] != 'A' else 'B') + code[len(code) // 2 + 1:]
        await pg.fill('#set-paste', bad); await pg.click('[data-set=check]'); await pg.wait_for_timeout(500)
        bm = await pg.evaluate("() => { const m = document.getElementById('set-load-msg'); return [m.className, m.textContent, !!document.querySelector('[data-set=replace]')]; }")
        print('broken:', bm); check('bad' in bm[0] and not bm[2], 'broken code refused')
        await pg.screenshot(path='shots/v23_settings_broken.png', full_page=True)
        await pg.fill('#set-paste', 'hello'); await pg.click('[data-set=check]'); await pg.wait_for_timeout(300)
        bm2 = await pg.evaluate("() => document.getElementById('set-load-msg').textContent"); print('junk:', bm2)
        await pg.fill('#set-paste', code); await pg.click('[data-set=check]'); await pg.wait_for_timeout(600)
        ok = await pg.evaluate("() => [document.getElementById('set-load-msg').textContent, !!document.querySelector('[data-set=replace]')]")
        print('good:', ok); check(ok[1], 'good code accepted with a confirm step')
        await pg.screenshot(path='shots/v23_settings_import.png', full_page=True)
        await pg.click('[data-set=replace]'); await pg.wait_for_timeout(800)
        got = await pg.evaluate("() => { const s = window.__S().SAVE; return JSON.stringify({ credits: s.credits, day: s.day, base: s.base, squads: s.squads, seq: s.seq }); }")
        check(got == want, 'imported save matches (credits, day, base, squads)')
        await pg.reload(); await pg.wait_for_timeout(800)
        if await pg.locator('[data-act=intro]').count(): await intro(pg)
        got2 = await pg.evaluate("() => window.__S().SAVE.day + ' ' + window.__S().SAVE.credits")
        check(got2 == '17 123456', 'imported save survives a reload')
        await pg.screenshot(path='shots/v23_settings_hq_after_import.png')
        await b.close()
        print('ERRORS:', errs[:8] if errs else 'none'); print('FAILS:', FAILS or 'none')
asyncio.run(main())
