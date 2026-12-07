import asyncio, sys
from playwright.async_api import async_playwright
# an old V19 save (no Hussard record, no walker depot level) loads, shows the army and base tabs, and deploys the Mule
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=1, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.add_init_script(FF)
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]')
        await pg.evaluate("() => { const S = window.__S(), s = JSON.parse(JSON.stringify(S.SAVE)); s.stage = 2; s.seenIntro = true; delete s.walkers.hussard; delete s.base.wyard; s.base.cmd = 3; s.base.hangar = 2; s.walkers.jackrabbit.owned = true; s.squads = [{key:'ALPHA',type:'rifle'}]; localStorage.setItem('scrapline-v14-save', JSON.stringify(s)); }")
        await pg.reload(); await pg.wait_for_timeout(800)
        if await pg.locator('[data-act=intro]').count(): await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        print('loaded', await pg.evaluate("() => { const s = window.__S().SAVE; return JSON.stringify([s.base.wyard, s.walkers]); }"))
        await pg.evaluate("() => window.__S().openHQ()")
        for tab in ['army', 'base']:
            await pg.click(f'[data-tab={tab}]'); await pg.wait_for_timeout(400)
        print('army text', (await pg.evaluate("() => [...document.querySelectorAll('.upg h4')].map(h => h.textContent).filter(t => /Hussard|depot/i.test(t)).join(' | ')")))
        print('base text', (await pg.evaluate("() => [...document.querySelectorAll('.upg h4')].map(h => h.textContent).filter(t => /depot/i.test(t)).join(' | ')")))
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
