# Builds the offline iPhone app (a PWA) from the shipped game page.
# usage: python3 build_pwa.py <game.html> <fonts inline.css> <out dir> <version> [app name] [cache prefix]
import re, sys, json
src, fonts_css, out, ver = sys.argv[1:5]
APP = sys.argv[5] if len(sys.argv) > 5 else 'Scrapline'
PFX = sys.argv[6] if len(sys.argv) > 6 else 'scrapline-'
html = open(src).read()
# web fonts come from the page itself, not Google: drop the font links, inline the latin faces
html = re.sub(r'<link rel="preconnect"[^>]*>\n?', '', html)
html = re.sub(r'<link rel="stylesheet" href="https://fonts\.googleapis\.com[^>]*>\n?', '', html)
assert 'fonts.googleapis' not in html and 'fonts.gstatic' not in html
html = html.replace('<meta name="claude:viewport-fit-sides" content="cover">\n', '')
head = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="{APP}">
<meta name="apple-mobile-web-app-status-bar-style" content="black">
<meta name="theme-color" content="#0a0e0c">
<meta name="scrapline-build" content="{ver}">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="icon" type="image/png" sizes="192x192" href="icon-192.png">
<style>
{open(fonts_css).read()}
img{{max-width:100%}}[hidden]{{display:none!important}}
</style>
</head>
<body>
'''
tail = '''
<script>
// Offline app: cache everything on first visit, and ask the phone to keep the saves
if ('serviceWorker' in navigator) addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (_) {}
</script>
</body>
</html>
'''
open(f'{out}/index.html', 'w').write(head + html + tail)
json.dump({
  "name": APP, "short_name": APP, "id": "./", "start_url": "./", "scope": "./",
  "display": "standalone", "orientation": "portrait", "background_color": "#0a0e0c", "theme_color": "#0a0e0c",
  "description": "Walkers, squads and contracts on a frontier world. Plays offline.",
  "icons": [
    {"src": "icon-192.png", "sizes": "192x192", "type": "image/png"},
    {"src": "icon-512.png", "sizes": "512x512", "type": "image/png"},
    {"src": "icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]
}, open(f'{out}/manifest.webmanifest', 'w'), indent=2)
open(f'{out}/sw.js', 'w').write(f'''// {APP} offline worker (only ever deletes its own caches: other Scrapline editions share this origin). Bump VERSION with every release so phones pick up the new game.
const VERSION = '{PFX}{ver}';
const FILES = ['./', './index.html', './manifest.webmanifest', './apple-touch-icon.png', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];
self.addEventListener('install', e => {{ e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); }});
self.addEventListener('activate', e => {{ e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('{PFX}') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); }});
self.addEventListener('fetch', e => {{
  const req = e.request;
  if (req.method !== 'GET') return;
  if (req.mode === 'navigate') {{
    // the game page: try the network briefly for a newer build, fall back to the cached copy offline
    e.respondWith(caches.match('./index.html').then(hit => {{
      const net = fetch(req).then(r => {{ if (r.ok) caches.open(VERSION).then(c => c.put('./index.html', r.clone())); return r; }});
      return hit ? Promise.race([net.catch(() => hit), new Promise(res => setTimeout(() => res(hit), 1500))]) : net;
    }}));
    return;
  }}
  e.respondWith(caches.match(req, {{ ignoreSearch: true }}).then(hit => hit || fetch(req)));
}});
''')
open(f'{out}/.nojekyll', 'w').write('')
print('built', out, len(head + html + tail) // 1024, 'KB')
