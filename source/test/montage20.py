from PIL import Image, ImageDraw, ImageFont
import sys
# a grid of phone screenshots with a caption under each
tiles = [l.split('|') for l in open(sys.argv[1]).read().strip().split('\n')]
out, cols = sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 5
W, H, CAP = 390, 844, 40
rows = (len(tiles) + cols - 1) // cols
im = Image.new('RGB', (cols * W + (cols + 1) * 10, rows * (H + CAP) + (rows + 1) * 10), (20, 22, 18))
try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
except Exception: font = ImageFont.load_default()
d = ImageDraw.Draw(im)
for i, (path, cap) in enumerate(tiles):
    t = Image.open(path).convert('RGB')
    sc = min(W / t.width, H / t.height); t = t.resize((int(t.width * sc), int(t.height * sc)), Image.LANCZOS)
    x = 10 + (i % cols) * (W + 10); y = 10 + (i // cols) * (H + CAP + 10)
    im.paste(t, (x + (W - t.width) // 2, y + (H - t.height) // 2))
    d.text((x + 6, y + H + 8), cap, fill=(230, 223, 203), font=font)
im.save(out); print(out, im.size)
