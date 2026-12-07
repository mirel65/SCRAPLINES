# missA: screenshots of the five desert missions at their key moments, 390x844, played by the run31 bot.
# Usage: SEED=7 python3 missA31_shots.py $PWD/page31.html [mission ...]   -> shots/v31_missA_*.png
import asyncio, sys, os, time
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'run31.py')).read()
exec(src[:src.index('async def run_contract')])   # FF, BOT, OPT
from playwright.async_api import async_playwright
URL = 'file://' + sys.argv[1]
ONLY = sys.argv[2:] or ['d_survey', 'd_water', 'd_maw', 'd_nests', 'd_oath']
# per mission: [name, condition JS (returns [x, y] to centre on, or null)]
CASES = {
  'd_survey': [['survey_convoy', "G.t > 40 && G.obj === 0 ? (t => t ? [t.x, t.y - 60] : null)(G.ms.trucks.find(t => !t.dead)) : null"],
               ['survey_maw', "(G.ds.maws[0] || {}).st === 'up' ? [G.ds.maws[0].x, G.ds.maws[0].y] : null"],
               ['survey_drill', "G.obj === 2 && G.ms.sv[2] > 0.4 ? [912, 700] : null"]],
  'd_water': [['water_wadi', "G.obj === 0 && G.ms.wadiGo && G.t > 30 ? [G.ms.truck.x, G.ms.truck.y - 40] : null"],
              ['water_storm', "G.obj === 1 && G.storm.k > 0.45 ? [G.ms.truck.x, G.ms.truck.y - 40] : null"],
              ['water_hollow', "G.obj === 2 && G.ms.pump > 0.35 ? [820, 500] : null"]],
  'd_maw': [['maw_sounding', "G.obj === 1 && G.t > 50 ? [1000, 1150] : null"],
            ['maw_blast', "G.obj === 2 && (G.ds.maws[0] || {}).st === 'up' && G.ds.maws[0].t > 1.6 && G.ms.spent.some(Boolean) ? [G.ds.maws[0].x, G.ds.maws[0].y + 40] : null"],
            ['maw_drum', "G.obj === 3 && (G.ds.maws[0] || {}).st === 'up' && G.ds.maws[0].t > 1.2 ? [G.ds.maws[0].x, G.ds.maws[0].y + 40] : null"]],
  'd_nests': [['nests_burn', "(n => n ? [n.x, n.y + 30] : null)(G.ms.nests.find(e => !e.dead && e.burn > 0.35))"],
              ['nests_den', "G.obj === 1 && G.ents.some(e => e.group === 'den' && e.kind === 'spine' && !e.dead && e.alert) ? (m => [m.x, m.y - 60])(G.mech) : null"]],
  'd_oath': [['oath_gathering', "G.obj === 0 && G.t > 14 ? [1000, 1010] : null"],
             ['oath_fight', "G.obj === 1 && G.t - G.ms.t0 > 80 ? [1000, 1000] : null"],
             ['oath_last', "G.obj === 2 && G.ms.lastGo ? [1000, 900] : null"]],
}
async def play(pg, kind):
    await pg.evaluate("c => { const S = window.__S(); c.id = ++S.SAVE.seq; S.SAVE.contracts.push(c); S.renderHQ(); }", {'kind': kind})
    await pg.click('[data-tab=contracts]'); await pg.wait_for_timeout(100)
    cid = await pg.evaluate("() => window.__S().SAVE.seq")
    await pg.click(f'[data-c="{cid}"]'); await pg.wait_for_selector('[data-act=deploy]')
    if kind == 'd_survey': await pg.screenshot(path='shots/v31_missA_brief.png')
    await pg.click('[data-act=deploy]'); await pg.wait_for_selector('#hud-top:not([hidden])', timeout=20000)
    todo = list(CASES[kind]); t0 = time.time()
    for i in range(1300):
        r = await pg.evaluate(BOT)
        for case in list(todo):
            at = await pg.evaluate("src => { const S = window.__S(); return S.ev('(() => { try { return ' + src + '; } catch (e) { return null; } })()'); }", case[1])
            if at:
                await pg.evaluate("p => { const S = window.__S(); S.centerOn({ x: p[0], y: p[1] }); }", at); await pg.wait_for_timeout(120)
                await pg.screenshot(path=f'shots/v31_missA_{case[0]}.png'); todo.remove(case); print('  shot', case[0], 't', r and r.get('t'))
        if await pg.locator('[data-act=home]').count(): break
        if r is None and await pg.locator('#hq:not([hidden])').count(): break
        await pg.wait_for_timeout(250)
    end = (await pg.locator('#overlay').inner_text()).replace('\n', ' | ')[:160] if await pg.locator('[data-act=home]').count() else 'NO END'
    print(f'== {kind}: {end} | missed {[c[0] for c in todo]} | real {round(time.time() - t0)}s')
    if await pg.locator('[data-act=home]').count():
        await pg.click('[data-act=home]'); await pg.wait_for_timeout(400)
        if await pg.locator('[data-act=hq]').count(): await pg.click('[data-act=hq]')
        await pg.wait_for_selector('#hq:not([hidden])')
    await pg.evaluate("() => { const S = window.__S().SAVE; for (const k in S.walkers) S.walkers[k].ready = 0; S.ponies.forEach(p => p.ready = 0); }")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page()
        pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
        await pg.add_init_script(FF)
        import glob
        for bf in sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bot_*.js'))): await pg.add_init_script(open(bf).read())
        if os.environ.get('SEED'): await pg.add_init_script("(() => { let s = %s; Math.random = () => { s = (s * 16807) %% 2147483647; return (s - 1) / 2147483646; }; })();" % os.environ['SEED'])
        await pg.goto(URL); await pg.wait_for_selector('[data-act=intro]', timeout=20000)
        await pg.click('[data-act=intro]'); await pg.wait_for_timeout(600)
        await pg.evaluate("() => { const S = window.__S(), s = S.SAVE; s.credits = 5e6; s.stage = 2; for (const id in S.BLD) s.base[id] = S.BLD[id].lv.length - 1; s.building = []; S.refreshViews(true); }")
        await pg.evaluate("() => { const S = window.__S(); S.ev(\"(() => { const d = dsD(); d.stage = 2; d.base.cmd = 1; d.tesh.rel = 'friends'; d.tesh.aux = 1; ['d_survey','d_landfall','d_water'].forEach(k => d.done[k] = 1); dsResSync(); })()\"); }")
        for k in ONLY: await play(pg, k)
        await b.close(); print('ERRORS:', errs[:8] if errs else 'none')
asyncio.run(main())
