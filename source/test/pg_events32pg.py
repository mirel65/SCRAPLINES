import asyncio, sys
from playwright.async_api import async_playwright
# The three crew events (V28's labour-camp events, rewritten) forced one morning each, every choice taken once; the
# morning report and its outcome screenshotted. Plus the Hollowtusk card on the board.
#   python3 pg_events32pg.py $PWD/page32pg.html
PAGE = 'file://' + sys.argv[1]
CHOICES = {'escape': ['track', 'let'], 'sitdown': ['feed', 'break', 'wait'], 'penfever': ['medic', 'close']}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(PAGE); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(500)
        await pg.evaluate("""() => { const S = window.__S(), s = S.SAVE; s.credits = 900000; s.stage = 2; s.day = 9; s.unlimited = false;
          for (const id of ['bb', 'r9', 'gf']) { s.sites[id].status = 'owned'; s.sites[id].drill = 2; } S.refreshViews(true); }""")
        for ev, opts in CHOICES.items():
            for o in opts:
                await pg.evaluate(f"() => {{ const s = window.__S().SAVE; s.flags.forceEv = '{ev}'; s.credits = 900000; }}")
                await pg.click('[data-tab=contracts]'); await pg.click('[data-wait]'); await pg.wait_for_timeout(100)
                if await pg.locator('[data-wait].armed').count(): await pg.click('[data-wait]')
                await pg.wait_for_selector('#overlay [data-act=hq]', state='attached'); await pg.wait_for_timeout(400)
                rep = (await pg.locator('#overlay').inner_text()).replace('\n', ' | ')
                i = rep.find(' | ', max(0, rep.find('Crew walked off') if ev == 'escape' else rep.find('Strike at the site') if ev == 'sitdown' else rep.find('Fever in the crew village')) - 3)
                print(f'[{ev}] REPORT:', rep[max(0, rep.find('Crew walked off' if ev == 'escape' else 'Strike at the site' if ev == 'sitdown' else 'Fever in the crew village')):][:330])
                if o == opts[0]: await pg.screenshot(path=f'shots/v32pg_event_{ev}.png', full_page=True)
                btn = pg.locator(f'#overlay [data-ev="{o}"]')
                if await btn.count():
                    await btn.first.click(); await pg.wait_for_timeout(400)
                    t2 = (await pg.locator('#overlay').inner_text()).replace('\n', ' | '); j = t2.find('If nobody'); print(f'   choice {o}:', t2[max(0, t2.find(' | ', t2.find('Talk it over tomorrow') if False else 0)):][:0] + t2[t2.find('STRIKE') if False else 0:][:0] + (await pg.evaluate("() => { const e = document.querySelector('#overlay .dev-out, #overlay .dev-r, #overlay .dev p:last-child'); return e ? e.innerText : '' }"))[:240])
                else:
                    labels = await pg.evaluate("() => [...document.querySelectorAll('#overlay button')].map(b => (b.dataset ? JSON.stringify(b.dataset) : '') + ' ' + b.innerText.slice(0, 40))")
                    print('   no button for', o, labels)
                await pg.evaluate("() => document.querySelector('#overlay [data-act=hq]').click()"); await pg.wait_for_timeout(300)
        print('ERRORS', errs or 'none'); await b.close()
asyncio.run(main())
