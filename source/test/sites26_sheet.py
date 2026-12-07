from PIL import Image, ImageDraw, ImageFont
# V26 fixes sheet: before (V25) | after (V26) crops for the sites the user named, plus wall-turret close-ups
V25 = '../../work/test/shots/v25_site_max_{}.png'
V26 = 'shots/v26_site_max_{}.png'
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
rows = [  # caption, v25 file+box, v26 file+box
    ('Old Quarry 3: the wall along the cliff foot, an open gate for the adit rails', ('q3', (360, 20, 760, 320)), ('q3', (380, 20, 780, 320))),
    ('Blackwater Bend: the stilt houses in off the wire', ('bb', (170, 260, 570, 560)), ('bb', (170, 260, 570, 560))),
    ('Glassfall: the west deposit inside, the west door on the trail, the river under a water gate', ('gf', (60, 40, 500, 640)), ('gf', (60, 40, 500, 640))),
    ('Site 7 south: the nests off the wire and the mess tent', ('s7', (180, 520, 620, 820)), ('s7', (180, 520, 620, 820))),
]
W = 900; out_rows = []
for cap, (a, ba), (b, bb_) in rows:
    A = Image.open(V25.format(a)).convert('RGB').crop(ba); B = Image.open(V26.format(b)).convert('RGB').crop(bb_)
    h = max(A.height, B.height); sc = 440 / max(A.width, B.width)
    A = A.resize((int(A.width * sc), int(A.height * sc))); B = B.resize((int(B.width * sc), int(B.height * sc)))
    im = Image.new('RGB', (W, max(A.height, B.height) + 34), (20, 22, 18)); d = ImageDraw.Draw(im)
    im.paste(A, (0, 34)); im.paste(B, (460, 34)); d.text((6, 6), cap, fill=(230, 223, 203), font=font)
    d.text((8, 40), 'V25', fill=(230, 160, 120), font=font); d.text((468, 40), 'V26', fill=(150, 220, 140), font=font)
    out_rows.append(im)
# turret platforms: wire (Site 7), palisade (Thornback Rise before its scrap wall), scrap (Glassfall); a fresh claim with its turret inside
pl = [Image.open('shots/' + f).convert('RGB').crop((300, 210, 700, 610)).resize((290, 290)) for f in ['v26_sites_z_s7_1.png', 'v26_sites_z_tr_0.png', 'v26_sites_z_gf_1.png']]
im = Image.new('RGB', (W, 290 + 34), (20, 22, 18)); d = ImageDraw.Draw(im); d.text((6, 6), 'Turrets on the wall: wire, palisade, scrap', fill=(230, 223, 203), font=font)
for i, p in enumerate(pl): im.paste(p, (i * 300, 34))
out_rows.append(im)
f = Image.open('shots/v26_sites_z_s7f_0.png').convert('RGB'); sc = W / f.width; f = f.resize((W, int(f.height * sc)))
im = Image.new('RGB', (W, f.height + 34), (20, 22, 18)); d = ImageDraw.Draw(im); d.text((6, 6), 'A fresh claim (no fence yet): the turret stands inside, clear of the buildings', fill=(230, 223, 203), font=font); im.paste(f, (0, 34)); out_rows.append(im)
H = sum(r.height for r in out_rows) + 8 * len(out_rows)
sheet = Image.new('RGB', (W, H), (12, 13, 11)); y = 0
for r in out_rows: sheet.paste(r, (0, y)); y += r.height + 8
sheet.save('shots/v26_sites_fixes.png'); print(sheet.size)
