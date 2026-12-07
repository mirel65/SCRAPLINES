import sys
from PIL import Image, ImageDraw, ImageFont
# python3 sitesA25_mont.py out.png cols W img1 img2 ...
out, cols, W = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); fs = sys.argv[4:]
ims = [Image.open(f).convert('RGB') for f in fs]
for im in ims: im.thumbnail((W, W * 2))
H = max(im.height for im in ims) + 20; rows = (len(ims) + cols - 1) // cols
sh = Image.new('RGB', (W * cols, H * rows), (20, 20, 18)); d = ImageDraw.Draw(sh)
for i, (im, f) in enumerate(zip(ims, fs)):
    x, y = (i % cols) * W, (i // cols) * H; sh.paste(im, (x, y)); d.text((x + 4, y + im.height + 3), f.split('/')[-1], fill=(230, 220, 200))
sh.save(out); print(sh.size)
