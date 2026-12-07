import asyncio, sys, json
from playwright.async_api import async_playwright
# V27: the contract board at a few stages of growth (unlimited off), many mornings each: how many jobs, which kinds.
#   python3 game27_board.py $PWD/page27.html [mornings]
URL = 'file://' + sys.argv[1]; N = int(sys.argv[2]) if len(sys.argv) > 2 else 40
STAGES = [  # name, cmd, sites held (besides s7), day
  ('day 1, fresh base', 1, [], 1), ('day 4, cmd 2, 1 claim', 2, ['r9'], 4), ('day 7, cmd 3, 3 claims', 3, ['r9', 'bb', 'gw'], 7),
  ('day 10, cmd 4, 5 claims', 4, ['r9', 'bb', 'gw', 'sm', 'cr'], 10), ('day 14, cmd 5, 8 claims', 5, ['r9', 'bb', 'gw', 'sm', 'cr', 'q3', 'tr', 'dh'], 14)]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        pg = await (await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)).new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(300)
        for i, (name, cmd, held, day) in enumerate(STAGES):
            r = await pg.evaluate("""([cmd, held, day, N]) => { const S = window.__S(), s = S.SAVE; s.unlimited = false; s.stage = 2; s.day = day; s.base.cmd = cmd;
                for (const id in s.sites) if (id !== 's7') s.sites[id] = held.includes(id) ? { status: 'owned', drill: 1, turrets: 0, sandbags: 0, floods: 0, fence: 0 } : { status: 'unclaimed' };
                const kinds = {}, sizes = []; for (let k = 0; k < N; k++) { S.ev('refreshOffers()'); sizes.push(s.contracts.length); for (const c of s.contracts) kinds[c.kind + (c.site ? ':' + c.site : '')] = (kinds[c.kind + (c.site ? ':' + c.site : '')] || 0) + 1; }
                if (day === 1) S.seedContracts();
                S.renderHQ(); return { cap: S.ev('boardCap()'), sizes: [Math.min(...sizes), Math.max(...sizes)], kinds }; }""", [cmd, held, day, N])
            print(f"{name}: cap {r['cap']}, board {r['sizes'][0]}-{r['sizes'][1]}, kinds seen over {N} mornings:", ', '.join(f'{k} {v}' for k, v in sorted(r['kinds'].items(), key=lambda x: -x[1])))
            if i in (0, 2, 4):
                await pg.click('[data-tab=contracts]'); await pg.wait_for_timeout(300)
                await pg.evaluate("() => document.querySelector('#hq-tabs').scrollIntoView()"); await pg.wait_for_timeout(200)
                await pg.screenshot(path=f'shots/v27_game_board_{i}.png', full_page=True)
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
