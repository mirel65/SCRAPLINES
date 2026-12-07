import asyncio, sys, json, time
from playwright.async_api import async_playwright
# V30: the save mirrored to the account database. A mock window.claude (db + user) stands in for the viewer; the
# "remote" document is carried between page loads by this script.   python3 cloud30_check.py page30_ship.html
MOCK = """(() => { const R = window.__REMOTE || null; window.__WRITES = [];
  const store = { doc: R };
  const ref = path => ({ path, id: path.split('/').pop(),
    get: () => new Promise(r => setTimeout(() => r(store.doc ? { exists: true, id: 'scrapline', data: () => store.doc, metadata: {} } : { exists: false, id: 'scrapline', data: () => undefined, metadata: {} }), 120)),
    set: d => new Promise(r => setTimeout(() => { store.doc = JSON.parse(JSON.stringify(d)); window.__WRITES.push({ path, day: d.day, savedAt: d.savedAt, n: d.json.length }); r(); }, 60)) });
  const db = { doc: ref, collection: p => ({ doc: id => ref(p + '/' + id) }) };
  const user = { id: async () => 'u_test1', isOwner: async () => true };
  window.claude = { use: name => new Promise(r => setTimeout(() => r(name === 'db' ? db : name === 'user' ? user : null), 250)) };
  window.__store = store; })();"""
async def load(p, url, remote=None, local=None, wait=2500):
    b = await p.chromium.launch(); errs = []
    ctx = await b.new_context(viewport={'width': 390, 'height': 844})
    if local is not None: await ctx.add_init_script("s => { try { if (!sessionStorage.getItem('__seeded')) { localStorage.setItem('scrapline-v14-save', s); sessionStorage.setItem('__seeded', '1'); } } catch (_) {} }".replace('s => ', '(s => ') + ")(" + json.dumps(local) + ")")
    await ctx.add_init_script("window.__REMOTE = " + json.dumps(remote) + ";")
    await ctx.add_init_script(MOCK)
    pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto('file://' + url); await pg.wait_for_timeout(wait)
    return b, pg, errs
def mk(day, savedAt, credits):
    return {'v': 14, 'stage': 2, 'credits': credits, 'day': day, 'seq': 40, 'seenIntro': True, 'unlimited': False, 'savedAt': savedAt,
            'base': {'cmd': 3, 'walls': 1}, 'squads': [{'key': 'ALPHA', 'type': 'rifle'}], 'garrison': [], 'sites': {'s7': {'status': 'owned', 'drill': 2}}, 'contracts': [], 'stock': {'crude': 0, 'ore': 0, 'sand': 0, 'glass': 0}}
async def state(pg):
    return await pg.evaluate("() => ({ day: (JSON.parse(localStorage.getItem('scrapline-v14-save') || '{}')).day, foot: (document.querySelector('.hq-foot span') || {}).innerText, toast: (document.querySelector('.cloud-toast') || {}).innerText || null, writes: window.__WRITES, remoteDay: window.__store.doc && window.__store.doc.day })")
async def main():
    url = sys.argv[1]; now = int(time.time() * 1000); errs_all = []
    async with async_playwright() as p:
        # 1. a cleared browser, nothing on the account: plays fresh, the fresh save goes up
        b, pg, e = await load(p, url); s = await state(pg); print('1 fresh/empty  ', json.dumps(s)); errs_all += e; await b.close()
        # 2. a cleared browser, day 14 on the account: restored, with the toast
        remote = {'v': 14, 'savedAt': now - 60000, 'day': 14, 'json': json.dumps(mk(14, now - 60000, 321000))}
        b, pg, e = await load(p, url, remote=remote); s = await state(pg); print('2 cleared/acct ', json.dumps(s)); errs_all += e
        await pg.screenshot(path='shots/v30_cloud_restored.png')
        # 2b. play: wait a day, the new day goes up within a couple of seconds
        await pg.click('[data-tab=contracts]'); await pg.wait_for_timeout(200); await pg.click('[data-wait]'); await pg.wait_for_timeout(150)
        if await pg.locator('[data-wait].armed').count(): await pg.click('[data-wait]')
        await pg.wait_for_timeout(2600); s = await state(pg); print('2b after a day ', json.dumps({k: s[k] for k in ('day', 'remoteDay')}), 'writes', len(s['writes']))
        if await pg.locator('[data-act=hq]').count(): await pg.click('[data-act=hq]'); await pg.wait_for_timeout(300)
        await pg.click('#hq-settings'); await pg.wait_for_timeout(300); print('   settings note:', (await pg.locator('.set-note').nth(-1).inner_text())[:120]) if await pg.locator('#hq-settings').count() else None
        await b.close()
        # 3. this browser newer (day 20) than the account (day 14): keeps day 20 and sends it up
        b, pg, e = await load(p, url, remote=remote, local=json.dumps(mk(20, now - 1000, 400000))); s = await state(pg); print('3 local newer  ', json.dumps(s)); errs_all += e; await b.close()
        # 4. this browser older (day 9) than the account (day 14): takes the account's
        b, pg, e = await load(p, url, remote=remote, local=json.dumps(mk(9, now - 3600000, 100000))); s = await state(pg); print('4 local older  ', json.dumps(s)); errs_all += e; await b.close()
        # 5. no window.claude at all (another host / signed out): plain browser storage, old footer
        b = await p.chromium.launch(); ctx = await b.new_context(); pg = await ctx.new_page(); pg.on('pageerror', lambda x: errs_all.append(str(x)))
        await pg.goto('file://' + url); await pg.wait_for_timeout(1500); print('5 no claude    ', (await pg.locator('.hq-foot span').first.inner_text()).replace('\n', ' | ')); await b.close()
    print('ERRORS', errs_all or 'none')
asyncio.run(main())
