"""v7 cover: a full-size frame, title in the caption type (white) over a soft dark band, 'True story <year>' on top (verified stories only).
python tools/cover.py <frame.png> <out.png> "<title line 1>" "<accent>" [year]"""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
src, out, l1, acc = sys.argv[1:5]; year = sys.argv[5] if len(sys.argv) > 5 else None
im = Image.open(src).convert('RGB'); W, H = im.size
band = Image.new('L', (W, H), 0); d = ImageDraw.Draw(band); d.rectangle((0, int(H * 0.60), W, int(H * 0.86)), fill=170); band = band.filter(ImageFilter.GaussianBlur(90))
im = Image.composite(Image.new('RGB', (W, H), (12, 10, 8)), im, band)
top = Image.new('L', (W, H), 0); ImageDraw.Draw(top).rectangle((0, 0, W, int(H * 0.16)), fill=120); top = top.filter(ImageFilter.GaussianBlur(70)); im = Image.composite(Image.new('RGB', (W, H), (12, 10, 8)), im, top)
F = lambda p, s: ImageFont.truetype(p, s)
bold, serif = 'scene/fonts/InterDisplay-Bold.otf', 'scene/fonts/instrument-serif-latin-400-italic.woff2'
try: fs = F(serif, 210)
except Exception: fs = F('/usr/share/fonts/opentype/inter/Inter-BoldItalic.otf', 170)
d = ImageDraw.Draw(im); fb = F(bold, 104)
def centre(txt, font, y, fill=(255, 255, 255)):
    w = d.textlength(txt, font=font); d.text(((W - w) / 2 + 3, y + 4), txt, font=font, fill=(0, 0, 0)); d.text(((W - w) / 2, y), txt, font=font, fill=fill)
def fit(txt, path, size):   # shrink until the line fits 90 % of the width
    f = F(path, size)
    while d.textlength(txt, font=f) > W * 0.9 and size > 40: size -= 6; f = F(path, size)
    return f
fb = fit(l1, bold, 104); fs = fit(acc, serif, 210)
centre(l1, fb, int(H * 0.645)); centre(acc, fs, int(H * 0.695))
if year: ft, fy = F(bold, 54), F('/usr/share/fonts/opentype/inter/Inter-Medium.otf', 54); t = f'True story {year}'; centre(t, ft, 120)
im.save(out, quality=95); print(out)
