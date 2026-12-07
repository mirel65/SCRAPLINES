import re, base64, subprocess, sys
S = sys.argv[1]
out = []
for f in ['a.css', 'b.css']:
    css = open(f'{S}/pwa/fonts/{f}').read()
    for sub, block in re.findall(r'/\* ([a-z-]+) \*/\s*(@font-face\s*{[^}]*})', css):
        if sub not in ('latin', 'latin-ext'): continue
        url = re.search(r'url\((https://[^)]+)\)', block).group(1)
        data = subprocess.run(['curl', '-s', url], capture_output=True).stdout
        assert data[:4] == b'wOF2', url
        block = block.replace(url, 'data:font/woff2;base64,' + base64.b64encode(data).decode())
        out.append(block)
open(f'{S}/pwa/fonts/inline.css', 'w').write('\n'.join(out))
print(len(out), 'faces', sum(len(b) for b in out) // 1024, 'KB')
