import asyncio, sys, json, base64, io, os
from PIL import Image, ImageDraw, ImageFont
from playwright.async_api import async_playwright
from yard22_lib import LEVELS, SETUP, COLLECT
# a base-coordinate map of the yard at each level: the painted base, a 50 px grid with labels, roads in red outline,
# prop circles in cyan, decor obstacles in blue, buildings in magenta, plots dashed yellow, the new yard items in green
FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
X0, Y0, X1, Y1 = 0, 220, 2000, 1250
async def main():
    page, levels = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else ','.join(LEVELS)).split(',')
    over = os.environ.get('OVER', '1') == '1'
    async with async_playwright() as p:
        b = await p.chromium.launch(); ctx = await b.new_context(viewport={'width': 800, 'height': 600}); pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + page); await pg.wait_for_selector('[data-act=intro]')
        for L in levels:
            await pg.evaluate(SETUP, json.dumps(LEVELS[L]))
            d = await pg.evaluate(COLLECT, True)
            im = Image.open(io.BytesIO(base64.b64decode(d['img'].split(',')[1]))).convert('RGB').crop((X0, Y0, X1, Y1))
            dr = ImageDraw.Draw(im, 'RGBA'); T = lambda x, y: (x - X0, y - Y0)
            if over:
                for x in range(0, 2001, 50): dr.line([T(x, Y0), T(x, Y1)], fill=(255, 255, 255, 40 if x % 100 else 80))
                for y in range(Y0 - Y0 % 50, Y1, 50): dr.line([T(X0, y), T(X1, y)], fill=(255, 255, 255, 40 if y % 100 else 80))
                for x in range(100, 2000, 100):
                    for y in range(300, 1250, 200): dr.text(T(x + 2, y + 2), f'{x},{y}', fill=(255, 255, 255, 150), font=FONT)
                for r in d['roads']:
                    pts = [T(*q) for q in r['pts']]
                    if len(pts) > 1: dr.line(pts, fill=(255, 60, 60, 110), width=max(1, int(r['w']) + 8))
                for pr in d['props']:
                    for (x, y, rr) in pr['c']: dr.ellipse([T(x - rr, y - rr), T(x + rr, y + rr)], outline=(80, 230, 255, 220), width=2)
                for (x, y, rr) in d['obst']: dr.ellipse([T(x - rr, y - rr), T(x + rr, y + rr)], outline=(90, 120, 255, 200), width=1)
                for q in d['blds']: dr.ellipse([T(q['x'] - q['r'], q['y'] - q['r']), T(q['x'] + q['r'], q['y'] + q['r'])], outline=(255, 80, 255, 230), width=2)
                for q in d['plots']: dr.rectangle([T(q['x'] - q['w'] / 2, q['y'] - q['h'] / 2), T(q['x'] + q['w'] / 2, q['y'] + q['h'] / 2)], outline=(255, 220, 60, 150 if q['built'] else 255), width=1 if q['built'] else 3)
                for (x, y) in d['turrets']: dr.ellipse([T(x - 26, y - 26), T(x + 26, y + 26)], outline=(255, 140, 0, 230), width=2)
                for (x, y) in d['towers']: dr.ellipse([T(x - 20, y - 20), T(x + 20, y + 20)], outline=(255, 140, 0, 230), width=2)
                for it in d['yard']:
                    for (x, y, rr) in it.get('obst') or []: dr.ellipse([T(x - rr, y - rr), T(x + rr, y + rr)], outline=(60, 255, 90, 255), width=2)
                for (x, y) in d['crew']: dr.ellipse([T(x - 5, y - 5), T(x + 5, y + 5)], fill=(255, 255, 0, 255))
                dr.line([T(x, y - 20) for x, y in d['cliff']], fill=(255, 255, 255, 120), width=1)
            dr.text((10, 10), f'{L} {json.dumps(LEVELS[L])[:140]}', fill=(255, 255, 255, 255), font=FONT)
            tag = os.environ.get('TAG', 'map')
            im.save(f'shots/v22_yard_{tag}_{L}.png'); print('saved', L, im.size, 'yard items', len(d['yard']), 'crew', len(d['crew']))
        print('ERRORS', errs or 'none'); await b.close()
asyncio.run(main())
