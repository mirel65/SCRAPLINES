import asyncio, sys, json
from playwright.async_api import async_playwright
# V25 region map: phone and desktop. Default view, drag, pinch, wheel, buttons, a tap on a site, a drag that ends on a site
# (must not select it), and the Base tab picture afterwards. Shots: shots/v25_map_<dev>_<n>.png
FF = "(() => { let now = 0; window.requestAnimationFrame = cb => setTimeout(() => { now += 50; cb(now); }, 0); performance.now = () => now; })();"
SETUP = """() => { const S = window.__S(), s = S.SAVE; s.stage = 2; s.garrison = [{key:'BRAVO',type:'rifle'}]; s.squads = [{key:'ALPHA',type:'rifle'},{key:'DELTA',type:'marks'}]; s.day = 9; S.fleetInit();
  for (const id of ['s7','r9','gw','cr','bb']) s.sites[id] = { status: 'owned', drill: 2, turrets: 1, sandbags: 0, floods: 0, fence: 0 };
  s.sites.sm.status = 'overrun'; s.sites.q3.status = 'damaged'; s.base.cmd = 3; S.refreshOffers();
  s.contracts.push({ id: 991, kind: 'defend', site: 'r9', deadline: 12, pay: 50000 }); S.openHQ(); }"""
async def site_xy(pg, sid):
    return await pg.evaluate("id => { const S = window.__S(), r = document.getElementById('hq-view').getBoundingClientRect(), v = S.ev('RV'), s = S.ev('siteDef')(id); return [r.left + (s.mx - v.cx) * v.s + v.fw / 2, r.top + (s.my - v.cy) * v.s + v.fh / 2]; }", sid)
async def shot(pg, path):
    fig = await pg.query_selector('#hq-view')
    await (await fig.evaluate_handle("e => e.closest('figure')")).as_element().screenshot(path=path)
async def run(p, dev, errs, out):
    b = await p.chromium.launch()
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=3, has_touch=True, is_mobile=True) if dev == 'phone' else await b.new_context(viewport={'width': 1280, 'height': 900}, device_scale_factor=1)
    pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(f'{dev}: {e}')); pg.on('console', lambda m: errs.append(f'{dev}: {m.text}') if m.type == 'error' else None)
    await pg.add_init_script(FF)
    await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(400)
    await pg.evaluate(SETUP); await pg.wait_for_timeout(300)
    await pg.click('[data-tab=sites]'); await pg.wait_for_timeout(500)
    n = 0
    async def snap(note):
        nonlocal n; path = f'shots/v25_map_{dev}_{n}.png'; await pg.wait_for_timeout(450); await shot(pg, path); out.append((path, f'{dev}: {note}')); n += 1
    await snap('default view')
    # a drag that ends on a site must not select it
    r = await pg.evaluate("() => { const r = document.getElementById('hq-view').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }")
    cx, cy = r[0] + r[2] / 2, r[1] + r[3] / 2
    sx, sy = await site_xy(pg, 'cr')
    await pg.mouse.move(sx - 90, sy + 60); await pg.mouse.down(); await pg.mouse.move(sx - 40, sy + 30, steps=4); await pg.mouse.move(sx, sy, steps=4); await pg.mouse.up()
    sel = await pg.evaluate("() => window.__S().ev('RV').sel"); flashed = await pg.evaluate("() => !!document.querySelector('.site.flash')")
    out.append((None, f'{dev}: drag ending on Cinder Ridge -> selected={sel} flashed={flashed}'))
    await snap('after a drag (map moved, nothing selected)')
    # drag far west to the coast
    await pg.mouse.move(cx - 100, cy); await pg.mouse.down(); await pg.mouse.move(cx + 120, cy - 40, steps=8); await pg.mouse.up()
    await snap('dragged west: the coast, the marsh, Saltmarsh Cut')
    # pinch out (touch) or wheel (desktop) on the cluster round Main
    if dev == 'phone':
        cdp = await ctx.new_cdp_session(pg)
        await pg.click('[data-rg=home]'); await pg.wait_for_timeout(600)
        mx, my = await site_xy(pg, 'cr')
        async def touch(t, pts): await cdp.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': [{'x': x, 'y': y, 'id': i} for i, (x, y) in enumerate(pts)]})
        await touch('touchStart', [(mx - 30, my), (mx + 30, my)])
        for k in range(1, 9): await touch('touchMove', [(mx - 30 - k * 14, my), (mx + 30 + k * 14, my)]); await pg.wait_for_timeout(30)
        await touch('touchEnd', [])
    else:
        await pg.click('[data-rg=home]'); await pg.wait_for_timeout(600)
        mx, my = await site_xy(pg, 'cr')
        await pg.mouse.move(mx, my)
        for k in range(6): await pg.mouse.wheel(0, -120); await pg.wait_for_timeout(40)
    v = await pg.evaluate("() => { const v = window.__S().ev('RV'); return [v.s, v.cx, v.cy]; }")
    await snap(f'zoomed in on Cinder Ridge and Blackwater Bend (scale {v[0]:.1f} px/km)')
    await pg.click('[data-rg=all]'); await snap('ALL: every site in view')
    await pg.click('[data-rg=out]'); await pg.click('[data-rg=out]'); await snap('zoomed right out: the whole survey sheet')
    await pg.click('[data-rg=home]'); await snap('MAIN: back home')
    # a tap on a site opens its card (scrolls to it and flashes it)
    sx, sy = await site_xy(pg, 'r9')
    await pg.mouse.click(sx, sy) if dev == 'desktop' else await pg.touchscreen.tap(sx, sy)
    await pg.wait_for_timeout(600)
    sel = await pg.evaluate("() => window.__S().ev('RV').sel"); flashed = await pg.evaluate("() => { const e = document.querySelector('.site.flash'); return e ? e.id : null; }")
    out.append((None, f'{dev}: tap on Ridge 9 -> selected={sel} flashed card={flashed}'))
    path = f'shots/v25_map_{dev}_{n}_tap.png'; await pg.screenshot(path=path); out.append((path, f'{dev}: tap on Ridge 9 opens its card')); n += 1
    # an off-screen pointer: tap it to fly there
    await pg.wait_for_timeout(900); await pg.evaluate("() => document.getElementById('hq-view').scrollIntoView({ block: 'start' })"); await pg.wait_for_timeout(600)
    e = await pg.evaluate("() => { const v = window.__S().ev('RV'); const r = document.getElementById('hq-view').getBoundingClientRect(); const q = v.edge.find(q => q.id === 'oc') || v.edge[0]; return q ? [r.left + q.x, r.top + q.y, q.id] : null; }")
    if e:
        await pg.mouse.click(e[0], e[1]) if dev == 'desktop' else await pg.touchscreen.tap(e[0], e[1])
        dbg = await pg.evaluate("() => { const v = window.__S().ev('RV'); return [v.cx, v.cy, v.sel, window.scrollY, document.getElementById('hq-view').getBoundingClientRect().top]; }")
        out.append((None, f'{dev}: edge tap at {e[:2]} -> view {dbg}'))
        await snap(f'tapped the edge pointer for {e[2]}: flown there')
    # the base tab picture still works
    await pg.click('[data-tab=base]'); await snap('Base tab picture')
    await pg.click('[data-tab=sites]'); await snap('back to Sites: view remembered')
    await b.close()
async def main():
    errs, out = [], []
    async with async_playwright() as p:
        for dev in (sys.argv[2] if len(sys.argv) > 2 else 'phone,desktop').split(','): await run(p, dev, errs, out)
    json.dump(out, open('shots/v25_map_list.json', 'w'))
    for pth, note in out: print(pth or '-', note)
    print('ERRORS', errs or 'none')
if __name__ == "__main__": asyncio.run(main())
