"""Tile review/sheet_cells/*.png into a contact sheet with labels. python tools/tile.py <cols> <out.png> [cell_w]"""
import sys, json, glob
from PIL import Image, ImageDraw, ImageFont
cols, out = int(sys.argv[1]), sys.argv[2]; cw = int(sys.argv[3]) if len(sys.argv) > 3 else 270; ch = cw * 16 // 9
fs = sorted(glob.glob('review/sheet_cells/*.png')); labels = json.load(open('review/sheet_cells/labels.json'))
rows = (len(fs) + cols - 1) // cols; sheet = Image.new('RGB', (cols * (cw + 6) + 6, rows * (ch + 30) + 6), '#111'); d = ImageDraw.Draw(sheet)
font = ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Medium.otf', 14)
for k, f in enumerate(fs):
    x, y = 6 + (k % cols) * (cw + 6), 6 + (k // cols) * (ch + 30)
    sheet.paste(Image.open(f).convert('RGB').resize((cw, ch)), (x, y)); d.text((x, y + ch + 4), labels[k][:42], fill='#ddd', font=font)
sheet.save(out); print(out, sheet.size)
