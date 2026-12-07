import asyncio, sys, json, math
from playwright.async_api import async_playwright
from yard22_lib import LEVELS, SETUP, COLLECT
# V27: every base turret and tower against everything else in the yard, at every level and also without walls:
# on the wall, its platform (a 50 x 34 / 58 x 44 deck along the wall); inside the yard, its sandbag nest (r 30).
LV = dict(LEVELS)
for k in ['L3', 'L3b', 'L4', 'L5']: LV[k + 'nw'] = dict(LEVELS[k], walls=0)
LV['L4d4nw'] = dict(LEVELS['L4'], walls=0, defense=4)
def segd(px, py, ax, ay, bx, by):
    dx, dy = bx - ax, by - ay; L = dx * dx + dy * dy
    t = 0 if L == 0 else max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / L))
    return math.hypot(px - ax - dx * t, py - ay - dy * t)
def polyd(px, py, pts): return min(segd(px, py, *pts[i], *pts[i + 1]) for i in range(len(pts) - 1))
EXTRA = """() => { const S = window.__S(); return { plats: S.ev('[...turretPlats(), ...towerPlats()]'), on: S.ev('onWall()'), decor: S.ev('baseDecor()').map(d => ({ k: d.k, obst: d.obst })), yp: S.ev('yardProps()').map(d => ({ k: d.k, x: d.x, y: d.y, obst: d.obst })) }; }"""
async def main():
    page = sys.argv[1]; bad = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await (await b.new_context()).new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + page); await pg.wait_for_selector('[data-act=intro]')
        for L, lv in LV.items():
            await pg.evaluate(SETUP, json.dumps(lv))
            d = await pg.evaluate(COLLECT, False); x = await pg.evaluate(EXTRA)
            items = []   # (name, x, y, radius-ish)
            for pr in d['props']:
                for (px, py, rr) in pr['c']: items.append((f"prop {pr['pt']}", px, py, rr))
            for (ox, oy, rr) in d['obst']: items.append(('obst', ox, oy, rr))
            for q in d['blds']: items.append((f"bld {q['id']}", q['x'], q['y'], q['r']))
            for it in d['yard']:
                for (px, py, rr) in it.get('obst') or []: items.append((f"yard {it['k']}", px, py, rr))
            guns = []
            if x['on']:
                for t in x['plats']: guns.append(('tower' if t.get('tower') else 'turret', t['x'], t['y'], 30 if t.get('tower') else 26))
            else:
                for (tx, ty) in d['turrets']: guns.append(('turret+nest', tx, ty, 30))
            for (nm, gx, gy, gr) in guns:
                hits = []
                for (inm, ix, iy, ir) in items:
                    if math.hypot(ix - gx, iy - gy) < 2: continue   # itself
                    m = math.hypot(ix - gx, iy - gy) - gr - ir
                    if m < 2: hits.append(f'{inm}@{ix:.0f},{iy:.0f} {m:.0f}')
                for r in d['roads']:
                    if len(r['pts']) < 2: continue
                    m = polyd(gx, gy, r['pts']) - gr - r['w'] / 2
                    if m < 0: hits.append(f"road w{r['w']:.0f} {m:.0f}")
                for (n2, hx, hy, hr) in guns:
                    if (hx, hy) != (gx, gy) and math.hypot(hx - gx, hy - gy) - gr - hr < -8: hits.append(f'{n2}@{hx:.0f},{hy:.0f}')
                pr_ = d['pad']
                if pr_ and gx > pr_['x'] - gr and gx < pr_['x'] + pr_['w'] + gr and gy > pr_['y'] - gr and gy < pr_['y'] + pr_['h'] + gr: hits.append('pad')
                if hits: bad += 1; print(f'{L:7} {nm:12} {gx:.0f},{gy:.0f}: ' + '; '.join(hits[:6]))
            print(f"{L}: {len(guns)} guns, on wall {x['on']}")
        print(f'{bad} clashes | ERRORS', errs or 'none'); await b.close()
asyncio.run(main())
