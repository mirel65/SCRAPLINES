import sys
from playwright.sync_api import sync_playwright
S = sys.argv[1]; errs = []
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('http://localhost:8765/'); pg.evaluate("navigator.serviceWorker.ready.then(() => 1)"); pg.wait_for_timeout(2000)
    ctx.set_offline(True); pg.reload(); pg.wait_for_timeout(2000)
    pg.locator('button', has_text='Drop in').first.click(); pg.wait_for_timeout(1500)
    btns = pg.evaluate("[...document.querySelectorAll('button')].filter(b => b.offsetParent).map(b => b.textContent.trim()).slice(0, 14)")
    print('brief buttons', btns)
    for label in ['Deploy', 'Launch', 'Go', 'Start']:
        loc = pg.locator('button:visible', has_text=label)
        if loc.count(): loc.first.click(); print('clicked', label); break
    pg.wait_for_timeout(6000)
    pg.screenshot(path=S + '/pwa/offline_mission.png')
    print('canvas', pg.evaluate("[...document.querySelectorAll('canvas')].filter(c => c.offsetParent).length"))
    print('ERRORS', errs or 'none'); b.close()
