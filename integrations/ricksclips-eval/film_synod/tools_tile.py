import sys, glob, json
from PIL import Image, ImageDraw, ImageFont
fs = sorted(glob.glob('review/sheet_cells/s*.jpg')); cols = int(sys.argv[1]); cw = int(sys.argv[3]) if len(sys.argv) > 3 else 180; ch = cw * 16 // 9
rows = (len(fs) + cols - 1) // cols; sh = Image.new('RGB', (cols * (cw + 4), rows * (ch + 22)), '#111'); d = ImageDraw.Draw(sh); f = ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Medium.otf', 13)
info = {s['id']: s for s in json.load(open('review/shots.json'))['shots']}
for k, p in enumerate(fs):
    x, y = (k % cols) * (cw + 4), (k // cols) * (ch + 22); sid = p.split('/')[-1][:-4]; sh.paste(Image.open(p).resize((cw, ch)), (x, y)); d.text((x + 2, y + ch + 3), f"{sid} {info[sid]['move'][:22]}", fill='#ddd', font=f)
sh.save(sys.argv[2], quality=88); print(sh.size)
