import sys, time
from playwright.sync_api import sync_playwright
S = sys.argv[1]
errs = []
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('http://localhost:8765/'); pg.wait_for_timeout(1500)
    pg.evaluate("navigator.serviceWorker.ready.then(() => 1)")
    for _ in range(40):
        n = pg.evaluate("caches.keys().then(ks => Promise.all(ks.map(k => caches.open(k).then(c => c.keys())))).then(a => a.flat().length)")
        if n >= 7: break
        pg.wait_for_timeout(250)
    print('cached files', n, pg.evaluate("caches.keys()"))
    ctx.set_offline(True)
    pg.reload(); pg.wait_for_timeout(2500)
    print('offline title', pg.title(), '| controlled', pg.evaluate("!!navigator.serviceWorker.controller"))
    print('fonts', pg.evaluate("['Saira Stencil One','Barlow Condensed','IBM Plex Mono','Caveat'].map(f => document.fonts.check('600 16px \"' + f + '\"'))"))
    print('buttons', pg.evaluate("[...document.querySelectorAll('button')].filter(b => b.offsetParent).map(b => b.textContent.trim()).slice(0, 12)"))
    pg.screenshot(path=S + '/pwa/offline_start.png')
    # start a new game and make sure a save is written and survives an offline reload
    for label in ['New game', 'New Game', 'Start', 'Begin', 'Play']:
        btn = pg.locator('button', has_text=label)
        if btn.count(): btn.first.click(); pg.wait_for_timeout(1500); print('clicked', label); break
    print('buttons now', pg.evaluate("[...document.querySelectorAll('button')].filter(b => b.offsetParent).map(b => b.textContent.trim()).slice(0, 12)"))
    print('save keys', pg.evaluate("Object.keys(localStorage)"))
    pg.screenshot(path=S + '/pwa/offline_after.png')
    print('ERRORS', errs or 'none')
    b.close()
