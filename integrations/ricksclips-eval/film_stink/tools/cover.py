"""16:9 thumbnail: a full-size frame (rendered with --nocaps), big title bottom-left in the caption type with a serif accent line.
python tools/cover.py <frame.png> <out.png> "<title line>" "<accent>" [year]"""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
src, out, l1, acc = sys.argv[1:5]; year = sys.argv[5] if len(sys.argv) > 5 else None
im = Image.open(src).convert('RGB'); W, H = im.size
band = Image.new('L', (W, H), 0); ImageDraw.Draw(band).rectangle((0, int(H * 0.52), W, H), fill=200); band = band.filter(ImageFilter.GaussianBlur(110))
im = Image.composite(Image.new('RGB', (W, H), (10, 9, 6)), im, band); d = ImageDraw.Draw(im)
F = lambda p, s: ImageFont.truetype(p, s)
def fit(txt, path, size, maxw):
    f = F(path, size)
    while d.textlength(txt, font=f) > maxw and size > 40: size -= 6; f = F(path, size)
    return f
fb = fit(l1, 'scene/fonts/Inter-Black.otf', 190, W * 0.9); fs = fit(acc, 'scene/fonts/instrument-serif-latin-400-italic.woff2', 120, W * 0.9)
def put(txt, font, x, y, fill, stroke):
    d.text((x, y), txt, font=font, fill=fill, stroke_width=stroke, stroke_fill=(12, 12, 14))
x = int(W * 0.05); put(acc, fs, x, int(H * 0.56), (255, 226, 120), 6); put(l1, fb, x, int(H * 0.68), (255, 255, 255), 12)
if year: put(f'True story · {year}', F('scene/fonts/InterDisplay-Bold.otf', 54), x, int(H * 0.06), (255, 255, 255), 6)
im.save(out, quality=95); print(out)
