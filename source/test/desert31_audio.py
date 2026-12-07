# V31 core: render the desert theme and the desert/storm ambience offline and compare levels with the jungle ones
import asyncio, os, json, base64
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + os.path.abspath('page31.html')); await pg.wait_for_selector('[data-act=intro]')
        for kind, name in [('music', 'jungle'), ('music', 'desert'), ('music', 'hq'), ('amb', 'jungle'), ('amb', 'desert'), ('amb', 'storm')]:
            r = await pg.evaluate("a => window.__S().ev(`auRender('${a[0]}', '${a[1]}', 24)`)", [kind, name])
            r = await r if False else r
            os.makedirs('audio', exist_ok=True)
            open(f'audio/v31_{kind}_{name}.wav', 'wb').write(base64.b64decode(r['wav']))
            print(kind, name, 'peak %.1f dB rms %.1f dB' % (r['peak'], r['rms']))
        print('ERRORS', errs or 'none'); await b.close()
asyncio.run(main())
