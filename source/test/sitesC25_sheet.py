import sys
from PIL import Image, ImageDraw, ImageFont
# sitesC25_sheet.py: Thornback Rise, Glassfall and Kethra. Columns: V24 max | V25 fresh claim | V25 max | V25 under attack.
# run from test/ after sites25_gallery.py (max, fresh) and sitesC25_react.py (shots/v25_sitesC_att_<id>_0.png)
SITES = [('tr', 'Thornback Rise'), ('gf', 'Glassfall'), ('oc', 'Kethra')]
COLS = [('V24 (max)', '../../work/test/shots/v24_site_{}.png'), ('V25 fresh claim', 'shots/v25_site_fresh_{}.png'),
        ('V25 max', 'shots/v25_site_max_{}.png'), ('V25 under attack', 'shots/v25_sitesC_att_{}_0.png')]
TW, TH, LH = 600, 492, 34
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
except Exception: F = ImageFont.load_default()
out = Image.new('RGB', (TW * len(COLS), (TH + LH) * len(SITES)), (22, 22, 19))
d = ImageDraw.Draw(out)
for r, (sid, name) in enumerate(SITES):
    for c, (lab, pat) in enumerate(COLS):
        try: im = Image.open(pat.format(sid)).convert('RGB').resize((TW, TH))
        except Exception as e: print('missing', pat.format(sid), e); continue
        x, y = c * TW, r * (TH + LH)
        out.paste(im, (x, y))
        d.text((x + 10, y + TH + 6), f'{name} · {lab}', fill=(230, 223, 203), font=F)
out.save(sys.argv[1] if len(sys.argv) > 1 else 'shots/v25_sitesC_sheet.png')
print('sheet', out.size)
