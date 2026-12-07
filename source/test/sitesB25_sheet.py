import sys, os
from PIL import Image, ImageDraw, ImageFont
# sitesB comparison sheet: per site V24 max | V25 fresh | V25 max | V25 under attack, then Blackwater's heaps before/after
#   python3 sitesB25_sheet.py   (run from test/, after the gallery/attack/heap shots exist)
SH = 'shots'; V24 = '../../work/test/shots'
NAMES = {'sm': 'Saltmarsh Cut', 'q3': 'Old Quarry 3', 'dh': 'Deephollow'}
CW, CH = 600, 492
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
except Exception: F = ImageFont.load_default()
def cell(path):
    if not os.path.exists(path): im = Image.new('RGB', (CW, CH), (30, 30, 28)); ImageDraw.Draw(im).text((20, 20), 'missing ' + os.path.basename(path), fill=(200, 80, 70), font=F); return im
    im = Image.open(path).convert('RGB'); w, h = im.size; s = max(CW / w, CH / h); im = im.resize((round(w * s), round(h * s)), Image.LANCZOS)
    w, h = im.size; return im.crop(((w - CW) // 2, (h - CH) // 2, (w - CW) // 2 + CW, (h - CH) // 2 + CH))
rows = []
for sid in ['sm', 'q3', 'dh']:
    rows.append([(f'{V24}/v24_site_{sid}.png', f'{NAMES[sid]} · V24 (max)'), (f'{SH}/v25_site_fresh_{sid}.png', 'V25 fresh claim'), (f'{SH}/v25_site_max_{sid}.png', 'V25 max'), (f'{SH}/v25_sitesB_att_{sid}_0.png', 'V25 under attack')])
rows.append([(f'{SH}/v25_sitesB_heapbb_before_0.png', 'Blackwater heaps · before'), (f'{SH}/v25_sitesB_heapbb_0.png', 'Blackwater heaps · after'), (f'{SH}/v25_sitesB_heapq3_0.png', 'Quarry 3 tailings'), (f'{SH}/v25_sitesB_heapq3_1.png', 'Quarry 3 ore pile')])
LH = 34
out = Image.new('RGB', (CW * 4, (CH + LH) * len(rows)), (20, 20, 19)); d = ImageDraw.Draw(out)
for r, row in enumerate(rows):
    for c, (p, lab) in enumerate(row):
        out.paste(cell(p), (c * CW, r * (CH + LH)))
        d.text((c * CW + 10, r * (CH + LH) + CH + 6), lab, fill=(230, 223, 203), font=F)
out.save(f'{SH}/v25_sitesB_sheet.png'); print('wrote', f'{SH}/v25_sitesB_sheet.png', out.size)
