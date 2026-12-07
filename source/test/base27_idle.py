import asyncio, sys, os, json, math
from playwright.async_api import async_playwright
# base27_idle: does a walker that nobody is controlling stand still? Walk the base (or a base defence) with each walker,
# leave it alone for SECS seconds of game time, then give it a move order and leave it alone again once it arrives.
# Every frame: x, y, face, aim, leg phase, moving, order. Prints how much it moved / turned while idle.
#   python3 base27_idle.py page27.html [secs]      env: BASE (levels JSON), MODELS, MODE=tour|base, DUMP=1
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
L5 = '{"cmd":5,"motor":2,"walls":3,"barracks":4,"hangar":2,"mine":3,"med":2,"comms":2,"defense":4,"refinery":2,"depot":1,"quarters":1,"airship":2,"armory":2,"power":2,"training":2,"garage":1,"pad":2,"wyard":1}'
SAMPLE = "() => { const S = window.__S(), m = S.G.mech; return [S.G.t, m.x, m.y, m.face, m.aim, m.legT || 0, !!m.moving, JSON.stringify(m.order && { t: m.order.type, x: Math.round(m.order.x), y: Math.round(m.order.y) }), m.target ? m.target.kind : null, S.G.mode]; }"
async def watch(pg, secs, tag):
    t0 = (await pg.evaluate(SAMPLE))[0]; rows = []
    while True:
        r = await pg.evaluate(SAMPLE); rows.append(r)
        if r[0] - t0 > secs: break
        await pg.wait_for_timeout(15)
    # summary: total path walked, total |turn| of face and aim, frames moving, leg phase change
    path = sum(math.hypot(b[1] - a[1], b[2] - a[2]) for a, b in zip(rows, rows[1:]))
    dang = lambda p, q: abs((q - p + math.pi) % (2 * math.pi) - math.pi)
    face = sum(dang(a[3], b[3]) for a, b in zip(rows, rows[1:])); aim = sum(dang(a[4], b[4]) for a, b in zip(rows, rows[1:]))
    mov = sum(1 for r in rows if r[6]); leg = rows[-1][5] - rows[0][5]
    flips = sum(1 for a, b, c in zip(rows, rows[1:], rows[2:]) if (b[3] - a[3]) * (c[3] - b[3]) < -1e-6)
    print(f'  {tag}: {len(rows)} frames | walked {path:.1f} px | face turned {math.degrees(face):.0f} deg ({flips} reversals) | aim turned {math.degrees(aim):.0f} deg | moving {mov} frames | legs +{leg:.2f} | orders {sorted(set(r[7] for r in rows))[:4]}')
    if os.environ.get('DUMP'):
        for r in rows[:: max(1, len(rows) // 40)]: print('   ', [round(v, 2) if isinstance(v, float) else v for v in r])
    return rows
async def run(pg, model, secs):
    await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(300)
    await pg.click('[data-skip]'); await pg.wait_for_selector('[data-act=hq]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(300)
    await pg.evaluate("([b, m]) => { const S = window.__S(), s = S.SAVE; Object.assign(s.base, JSON.parse(b)); s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'}]; S.fleetInit && S.fleetInit(); for (const k in s.walkers) s.walkers[k].owned = true; S.ev(`defaultWalker = () => '${m}'`); }", [os.environ.get('BASE') or L5, model])
    if os.environ.get('MODE') == 'base':
        await pg.evaluate("m => { const S = window.__S(); const c = { id: 990, kind: 'base', deadline: 99 }; S.SAVE.contracts.push(c); S.startMission(c, [{key:'ALPHA',type:'rifle'}], m); }", model)
    else:
        await pg.evaluate("m => { const S = window.__S(); S.CTX && (S.CTX.walker = m); S.startTour(null); }", model)
    await pg.wait_for_selector('#hud-top:not([hidden])', timeout=30000); await pg.wait_for_timeout(300)
    await pg.evaluate("() => { const S = window.__S(); S.G.sel.clear && S.G.sel.clear(); }")
    print(model, 'mode', (await pg.evaluate(SAMPLE))[9])
    await watch(pg, secs, 'idle at start')
    p = await pg.evaluate("() => { const m = window.__S().G.mech; return [m.x, m.y]; }")
    await pg.evaluate("p => { const S = window.__S(); S.G.mech.order = { type: 'hold', x: p[0] - 120, y: p[1] + 90 }; }", p)
    await watch(pg, 12, 'walking to an order')
    await watch(pg, secs, 'idle after arriving')
async def main():
    url = sys.argv[1]; secs = float(sys.argv[2]) if len(sys.argv) > 2 else 20
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        for m in (os.environ.get('MODELS') or 'mule,jackrabbit,hussard').split(','):
            ctx = await b.new_context(viewport={'width': 900, 'height': 640}, device_scale_factor=1)
            pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.add_init_script(FF); await pg.goto('file://' + url)
            await run(pg, m, secs); await ctx.close()
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
