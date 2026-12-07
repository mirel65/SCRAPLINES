import asyncio, sys, json, math, subprocess
from playwright.async_api import async_playwright
from yard22_lib import LEVELS, SETUP, COLLECT
# V27 base fork: the side gates' dirt tracks and the moved side turrets/towers, checked at every yard22 level (plus a
# level-3 and level-4 base with the garage) against props, decor obstacles, buildings, plots, turrets, towers, the pad,
# the walls and the cliff. Then runs yard22_check.py (every yard piece against everything, the new tracks included).
LV = dict(LEVELS)
LV['L3g'] = dict(LEVELS['L3'], garage=1, defense=3)
LV['L4g'] = dict(LEVELS['L4b'], garage=1, defense=4, airship=1)
LV['L3d'] = dict(LEVELS['L3b'], defense=3)
def segd(px, py, ax, ay, bx, by):
    dx, dy = bx - ax, by - ay; L = dx * dx + dy * dy
    t = 0 if L == 0 else max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / L))
    return math.hypot(px - ax - dx * t, py - ay - dy * t)
def polyd(px, py, pts): return min(segd(px, py, *pts[i], *pts[i + 1]) for i in range(len(pts) - 1))
def rectd(px, py, cx, cy, w, h):
    dx = max(abs(px - cx) - w / 2, 0); dy = max(abs(py - cy) - h / 2, 0); return math.hypot(dx, dy)
async def main():
    page = sys.argv[1]; bad = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await (await b.new_context()).new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + page); await pg.wait_for_selector('[data-act=intro]')
        for L, lv in LV.items():
            if not lv['walls']: continue
            await pg.evaluate(SETUP, json.dumps(lv))
            d = await pg.evaluate(COLLECT, False)
            tracks = await pg.evaluate("() => window.__S().ev('gateTracks()')")
            side = await pg.evaluate("() => { const S = window.__S(), t = S.ev('turretRing()'); return t.slice(4, 6); }")
            cliff = dict((int(x), y) for x, y in d['cliff']); cl = lambda x: cliff[int(round(x / 10)) * 10] if 0 <= x <= 2000 else 0
            W = 9
            for ti, t in enumerate(tracks):
                hits = []
                for pr in d['props']:
                    for (px, py, rr) in pr['c']:
                        m = polyd(px, py, t) - W - rr
                        if m < 6: hits.append(f"prop {pr['pt']}@{pr['x']:.0f},{pr['y']:.0f} {m:.0f}"); break
                for (ox, oy, rr) in d['obst']:
                    m = polyd(ox, oy, t) - W - rr
                    if m < 6: hits.append(f'obst @{ox:.0f},{oy:.0f} {m:.0f}')
                for q in d['blds']:
                    m = polyd(q['x'], q['y'], t) - W - q['r']
                    if m < 8: hits.append(f"bld {q['id']} {m:.0f}")
                for q in d['plots']:
                    if q['id'] in ('defense',): continue
                    m = min(rectd(x, y, q['x'], q['y'], q['w'], q['h']) for (x, y) in t) - W
                    if m < 2: hits.append(f"plot {q['id']}{'' if q['built'] else ' (empty)'} {m:.0f}")
                for (tx, ty) in d['turrets']:
                    m = polyd(tx, ty, t) - W - 26
                    if m < 4: hits.append(f'turret @{tx:.0f},{ty:.0f} {m:.0f}')
                for (tx, ty) in d['towers']:
                    m = polyd(tx, ty, t) - W - 18
                    if m < 4: hits.append(f'tower @{tx:.0f},{ty:.0f} {m:.0f}')
                for (x, y) in t:
                    if y + W > cl(x) - 10: hits.append('cliff'); break
                if hits: bad += 1; print(f"{L:4} track {'WE'[ti]}: " + '; '.join(dict.fromkeys(hits)))
            for si, (tx, ty) in enumerate(side):
                hits = []
                for pr in d['props']:
                    for (px, py, rr) in pr['c']:
                        m = math.hypot(tx - px, ty - py) - 26 - rr
                        if m < 2: hits.append(f"prop {pr['pt']}@{pr['x']:.0f},{pr['y']:.0f} {m:.0f}"); break
                for (ox, oy, rr) in d['obst']:
                    m = math.hypot(tx - ox, ty - oy) - 26 - rr
                    if m < 2: hits.append(f'obst @{ox:.0f},{oy:.0f} {m:.0f}')
                for (wx, wy) in d['towers']:
                    if math.hypot(tx - wx, ty - wy) < 40: hits.append('tower')
                for (ux, uy) in d['turrets']:
                    if (ux, uy) != (tx, ty) and math.hypot(tx - ux, ty - uy) < 70: hits.append(f'turret @{ux:.0f},{uy:.0f}')
                if ty + 26 > cl(tx) - 14: hits.append('cliff')
                if hits and lv['defense'] >= 3: bad += 1; print(f"{L:4} side turret {'WE'[si]} @{tx:.0f},{ty:.0f}: " + '; '.join(dict.fromkeys(hits)))
            print(f"{L}: tracks {len(tracks)} side turrets {side}")
        print('TRACKS CLEAN' if not bad else f'{bad} track/turret clashes', '| ERRORS', errs or 'none'); await b.close()
asyncio.run(main())
print(subprocess.run(['python3', 'yard22_check.py', sys.argv[1]], capture_output=True, text=True).stdout.strip().splitlines()[-1])
