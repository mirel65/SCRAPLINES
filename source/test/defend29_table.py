import asyncio, sys, json
from playwright.async_api import async_playwright
# V29: strength / threat for a few detachments (no luck), to check the anchors.   python3 defend29_table.py $PWD/page29.html
JS = """() => { const S = window.__S(), s = S.SAVE; s.unlimited = false; s.stage = 2; S.fleetInit(); s.walkers.jackrabbit = { owned: true, ready: 0 };
  s.squads = [{ key: 'ALPHA', type: 'rifle' }, { key: 'DELTA', type: 'marks' }, { key: 'ECHO', type: 'rifle' }, { key: 'FOXTROT', type: 'breach' }]; s.garrison = [{ key: 'BRAVO', type: 'rifle' }, { key: 'CHARLIE', type: 'breach' }];
  const out = [], row = (label, c, sel) => { const st = S.ev('dispStrength')(c, sel), T = S.ev('dispThreat')(c); out.push([label, +st.total.toFixed(1), +T.toFixed(1), +(st.total / T).toFixed(2), S.ev('dispBand')(st.total / T)]); };
  const sel = (w, sq) => ({ walker: w, squads: sq, ponies: [], veh: null });
  for (const day of [8, 25]) {
    s.day = day; Object.assign(s.base, { cmd: 3, walls: 1, defense: 2, barracks: 3, hangar: 2, med: 1 });
    s.sites.s7 = { status: 'owned', drill: 1, turrets: 0, sandbags: 0, floods: 0, fence: 0 }; s.sites.oc = { status: 'owned', drill: 2, turrets: 2, sandbags: 1, floods: 1, fence: 1 };
    for (const foe of [null, 'jackals']) {
      const c = { kind: 'defend', site: 's7', foe }, o = { kind: 'defend', site: 'oc', foe }, f = foe ? 'Jackals' : 'Oskai';
      row(`day ${day} · Site 7 bare · ${f} · Mule + 1 squad`, c, sel('mule', ['ALPHA']));
      row(`day ${day} · Site 7 bare · ${f} · 2 squads`, c, sel(null, ['ALPHA', 'ECHO']));
      row(`day ${day} · Site 7 bare · ${f} · 1 squad`, c, sel(null, ['ALPHA']));
      row(`day ${day} · Kethra full upgrades · ${f} · Mule + 1 squad`, o, sel('mule', ['ALPHA']));
      row(`day ${day} · Kethra full upgrades · ${f} · 2 squads`, o, sel(null, ['ALPHA', 'ECHO']));
    }
    row(`day ${day} · base (walls 1, turrets 2) · Oskai · Mule + 1 squad`, { kind: 'base' }, sel('mule', ['ALPHA']));
    row(`day ${day} · base (walls 1, turrets 2) · Oskai · 2 squads`, { kind: 'base' }, sel(null, ['ALPHA', 'ECHO']));
    Object.assign(s.base, { cmd: 5, walls: 3, defense: 4 });
    row(`day ${day} · base (max) · Oskai · Mule + 1 squad`, { kind: 'base' }, sel('mule', ['ALPHA']));
    row(`day ${day} · base (max) · Oskai · Mule + 3 squads`, { kind: 'base' }, sel('mule', ['ALPHA', 'DELTA', 'ECHO']));
    row(`day ${day} · base (max) · Jackals · Mule + 1 squad`, { kind: 'base', foe: 'jackals' }, sel('mule', ['ALPHA']));
  }
  return out; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + sys.argv[1]); await pg.wait_for_selector('[data-act=intro]'); await pg.click('[data-act=intro]'); await pg.wait_for_timeout(300)
        await pg.click('[data-skip]'); await pg.wait_for_selector('[data-act=hq]'); await pg.click('[data-act=hq]'); await pg.wait_for_timeout(300)
        for r in await pg.evaluate(JS): print(f'{r[0]:<58} S {r[1]:>5}  T {r[2]:>5}  r {r[3]:>4}  {r[4]}')
        await b.close(); print('ERRORS', errs or 'none')
asyncio.run(main())
