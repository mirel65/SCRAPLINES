from PIL import Image, ImageDraw, ImageFont
import os
# sitesA sheet: for Ridge 9, Gallow Wells, Cinder Ridge: V24 max | V25 fresh | V25 max | V25 under attack
#   python3 sitesA25_sheet.py   (run from test/, after sites25_gallery.py max/fresh and the sitesA25_att_<id> shots)
V24 = '../../work/test/shots/v24_site_{}.png'
cols = [('V24 · max', lambda i: V24.format(i)), ('V25 · fresh claim', lambda i: f'shots/v25_site_fresh_{i}.png'), ('V25 · max', lambda i: f'shots/v25_site_max_{i}.png'), ('V25 · under attack', lambda i: f'shots/v25_sitesA_att_{i}_0.png')]
rows = [('r9', 'Ridge 9'), ('gw', 'Gallow Wells'), ('cr', 'Cinder Ridge')]
W, H, LAB = 500, 410, 30
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
except Exception: font = ImageFont.load_default()
sheet = Image.new('RGB', (W * len(cols), (H + LAB) * len(rows)), (22, 22, 20))
d = ImageDraw.Draw(sheet)
for r, (sid, name) in enumerate(rows):
    for c, (lab, f) in enumerate(cols):
        p = f(sid)
        if os.path.exists(p):
            im = Image.open(p).convert('RGB'); im.thumbnail((W, H)); sheet.paste(im, (c * W + (W - im.width) // 2, r * (H + LAB)))
        d.text((c * W + 8, r * (H + LAB) + H + 5), f'{name} · {lab}', fill=(230, 223, 203), font=font)
sheet.save('shots/v25_sitesA_sheet.png'); print('ok', sheet.size)
