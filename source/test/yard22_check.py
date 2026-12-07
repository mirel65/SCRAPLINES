import asyncio, sys, json, math
from playwright.async_api import async_playwright
from yard22_lib import LEVELS, SETUP, COLLECT
# checks every yard piece's footprint at every level against what is already in the yard (the pieces themselves are
# switched off while the yard is collected): roads and paths, props, obstacles, buildings, plots, turrets, towers,
# squad posts, the pad, the perimeter and the cliff. Prints one line per clash; "CLEAN" when there are none.
OFF = "() => window.__S().ev('window.__ydE = yardExtra; window.__ydP = paintYardExtra; yardExtra = () => []; paintYardExtra = () => {}')"
ON = "() => window.__S().ev('yardExtra = window.__ydE; paintYardExtra = window.__ydP')"
ITEMS = "() => window.__S().ev('ydItems()').map(d => ({ k: d.k, x: d.x, y: d.y, foot: d.foot, soft: !!d.soft }))"
POSTS = [[940, 930], [1050, 832], [940, 1000], [1180, 832], [952, 1066], [1050, 1074]]
def segd(px, py, ax, ay, bx, by):
    dx, dy = bx - ax, by - ay; L = dx * dx + dy * dy
    t = 0 if L == 0 else max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / L))
    return math.hypot(px - ax - dx * t, py - ay - dy * t)
def rectd(px, py, cx, cy, w, h):
    dx = max(abs(px - cx) - w / 2, 0); dy = max(abs(py - cy) - h / 2, 0); return math.hypot(dx, dy)
async def main():
    page = sys.argv[1]; levels = (sys.argv[2] if len(sys.argv) > 2 else ','.join(LEVELS)).split(','); bad = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await (await b.new_context()).new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + page); await pg.wait_for_selector('[data-act=intro]')
        for L in levels:
            await pg.evaluate(SETUP, json.dumps(LEVELS[L]))
            items = await pg.evaluate(ITEMS)
            import os
            if os.environ.get('PLANT'): items.append({'k': 'PLANT', 'x': 1000, 'y': 820, 'foot': [[1000, 820, 10], [870, 840, 10], [1120, 712, 10]], 'soft': False})
            await pg.evaluate(OFF); d = await pg.evaluate(COLLECT, False); await pg.evaluate(ON)
            pb = d['wb'] if (d['wb'] and LEVELS[L]['walls']) else d['cb']; cliff = dict((int(x), y) for x, y in d['cliff'])
            cl = lambda x: cliff[int(round(x / 10)) * 10] if 0 <= x <= 2000 else 0
            for it in items:
                for (x, y, r) in it['foot']:
                    out = []
                    if x - r < pb['x0'] + 16 or x + r > pb['x1'] - 16 or y - r < pb['y0'] + 16: out.append('outside perimeter')
                    if y + r > cl(x) - 14: out.append(f'cliff ({cl(x):.0f})')
                    for rd in d['roads']:
                        pts = rd['pts']
                        for i in range(len(pts) - 1):
                            m = segd(x, y, *pts[i], *pts[i + 1]) - r - rd['w'] / 2
                            if m < 6: out.append(f"road w{rd['w']} {m:.0f}"); break
                    for pr in d['props']:
                        for (px, py, rr) in pr['c']:
                            m = math.hypot(x - px, y - py) - r - rr
                            if m < 4: out.append(f"prop {pr['pt']}@{pr['x']:.0f},{pr['y']:.0f} {m:.0f}"); break
                    for (ox, oy, rr) in d['obst']:
                        m = math.hypot(x - ox, y - oy) - r - rr
                        if m < 4: out.append(f'obst @{ox:.0f},{oy:.0f} {m:.0f}')
                    for q in d['blds']:
                        m = math.hypot(x - q['x'], y - q['y']) - r - q['r']
                        if m < 10: out.append(f"bld {q['id']} {m:.0f}")
                    for q in d['plots']:
                        m = rectd(x, y, q['x'], q['y'], q['w'], q['h']) - r
                        if m < 4: out.append(f"plot {q['id']} {m:.0f}")
                    for (tx, ty) in d['turrets']:
                        m = math.hypot(x - tx, y - ty) - r - 26
                        if m < 4: out.append(f'turret {m:.0f}')
                    for (tx, ty) in d['towers']:
                        m = math.hypot(x - tx, y - ty) - r - 20
                        if m < 4: out.append(f'tower {m:.0f}')
                    for (sx, sy) in POSTS:
                        if math.hypot(x - sx, y - sy) < r + 14: out.append('squad post')
                    pr_ = d['pad']; m = rectd(x, y, pr_['x'] + pr_['w'] / 2, pr_['y'] + pr_['h'] / 2, pr_['w'], pr_['h']) - r
                    if m < 6: out.append(f'pad {m:.0f}')
                    if d['wall']:
                        W = d['wall']
                        for i in range(len(W) - 1):
                            m = segd(x, y, *W[i], *W[i + 1]) - r
                            if m < 20: out.append(f'wall {m:.0f}'); break
                    if out: bad += 1; print(f"{L:4} {it['k']:10} {it['x']:.0f},{it['y']:.0f} foot {x:.0f},{y:.0f},{r}: " + '; '.join(dict.fromkeys(out)))
            print(f"{L}: {len(items)} pieces checked; roads {len(d['roads'])} props {len(d['props'])} obst {len(d['obst'])} blds {len(d['blds'])} turrets {len(d['turrets'])} towers {len(d['towers'])}")
        print('CLEAN' if not bad else f'{bad} clashes', '| ERRORS', errs or 'none'); await b.close()
asyncio.run(main())
