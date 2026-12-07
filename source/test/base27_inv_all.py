import asyncio, sys, json
from collections import Counter
from playwright.async_api import async_playwright
from yard22_lib import LEVELS, SETUP, COLLECT
# V27: everything in the north-west yard (x 150..900, y 400..800) at a level, before and after the range/mess swap:
# props, yard pieces, decor, buildings (their insides move with them), footpaths. Prints what is missing or new.
BOX = (-100, -100, 2100, 1800)   # V27: the whole base
inb = lambda x, y: BOX[0] <= x <= BOX[2] and BOX[1] <= y <= BOX[3]
EX = "() => { const S = window.__S(); return { yd: S.ev('ydItems()').map(d => [d.k, d.x, d.y]), yp: S.ev('yardProps()').map(d => [d.k, d.x, d.y]), dec: S.ev('baseDecor()').map(d => [d.k, d.x, d.y]) }; }"
async def grab(pg, lv):
    await pg.evaluate(SETUP, json.dumps(lv)); d = await pg.evaluate(COLLECT, False); x = await pg.evaluate(EX)
    out = []
    for pr in d['props']:
        if inb(pr['x'], pr['y']): out.append(('prop ' + pr['pt'], pr['x'], pr['y']))
    for k, xx, yy in x['yd']:
        if inb(xx, yy): out.append(('yard ' + k, xx, yy))
    for k, xx, yy in x['yp']:
        if inb(xx, yy): out.append(('yardprop ' + k, xx, yy))
    for k, xx, yy in x['dec']:
        if inb(xx, yy): out.append(('decor ' + k, xx, yy))
    for q in d['blds']:
        if q['id'] in ('training', 'quarters') or inb(q['x'], q['y']): out.append(('building ' + q['id'], q['x'], q['y']))
    return out
async def main():
    before, after, lvls = sys.argv[1], sys.argv[2], sys.argv[3].split(',')
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for L in lvls:
            res = []
            for url in (before, after):
                pg = await (await b.new_context()).new_page(); await pg.goto('file://' + url); await pg.wait_for_selector('[data-act=intro]')
                res.append(await grab(pg, LEVELS[L])); await pg.close()
            cb, ca = Counter(k for k, _, _ in res[0]), Counter(k for k, _, _ in res[1])
            print(f'== {L}: before {sum(cb.values())} things, after {sum(ca.values())}')
            for k in sorted(set(cb) | set(ca)):
                pb = [(round(x), round(y)) for kk, x, y in res[0] if kk == k]; pa = [(round(x), round(y)) for kk, x, y in res[1] if kk == k]
                tag = 'SAME' if pb == pa else 'MOVED' if cb[k] == ca[k] else 'COUNT CHANGED'
                print(f'  {k:22} {cb[k]} -> {ca[k]}  {tag}' + ('' if tag == 'SAME' else f'  {pb} -> {pa}'))
        await b.close()
asyncio.run(main())
