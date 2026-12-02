"""Original artwork for the Cadaver Synod sets (PIL): apse mosaic, fresco band, banners, river houses, the final scroll."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import math, random, numpy as np
F = lambda px, f='/usr/share/fonts/opentype/inter/Inter-Bold.otf': ImageFont.truetype(f, px)
SERIF = '/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf'
def mosaic():
    W, H = 2048, 1024; random.seed(3); im = Image.new('RGB', (W, H), '#1a2a5a'); d = ImageDraw.Draw(im)
    for y in range(0, H, 9):
        for x in range(0, W, 9):
            t = y / H; gold = t > 0.18
            base = (200 + random.randint(-30, 30), 150 + random.randint(-30, 25), 50 + random.randint(-20, 20)) if gold else (30 + random.randint(-8, 8), 46 + random.randint(-8, 10), 110 + random.randint(-15, 15))
            d.rectangle([x, y, x + 7, y + 7], fill=base)
    for k in range(60):   # stars in the blue band
        x, y = random.randrange(W), random.randrange(int(H * 0.16)); d.regular_polygon((x, y, 10), 4, rotation=45, fill=(240, 220, 150))
    d.rectangle([0, int(H * 0.17), W, int(H * 0.19)], fill=(150, 30, 36))
    cx = W // 2   # a big jewelled cross in a wreath, centred
    for r, c in ((300, (120, 150, 70)), (270, (210, 160, 60))): d.ellipse([cx - r, 560 - r, cx + r, 560 + r], outline=c, width=26)
    for (x0, y0, x1, y1) in ((cx - 34, 330, cx + 34, 800), (cx - 210, 500, cx + 210, 568)): d.rectangle([x0, y0, x1, y1], fill=(236, 220, 180))
    for k in range(14): t = k / 14 * 6.283; d.ellipse([cx + math.cos(t) * 285 - 14, 560 + math.sin(t) * 285 - 14, cx + math.cos(t) * 285 + 14, 560 + math.sin(t) * 285 + 14], fill=[(170, 30, 40), (30, 90, 160), (40, 130, 70)][k % 3])
    for s in (-1, 1):   # palm trees and lambs-free decorative scrolls on both sides
        for k in range(5):
            x = cx + s * (480 + k * 150); d.line([(x, H), (x, 620)], fill=(110, 80, 40), width=14)
            for a in range(7): t = math.pi * (0.15 + a * 0.11); d.line([(x, 620), (x + math.cos(t) * 90 * (1 if a % 2 else -1), 620 - math.sin(t) * 70)], fill=(60, 120, 60), width=10)
    Image.fromarray(np.asarray(im)).save('tex/mosaic.png')
def fresco():
    W, H = 2048, 512; random.seed(4); im = Image.new('RGB', (W, H), '#c8a878'); d = ImageDraw.Draw(im)
    for _ in range(9000): x, y = random.randrange(W), random.randrange(H); d.point((x, y), fill=(170, 140, 100))
    d.rectangle([0, 0, W, 40], fill='#7a2a22'); d.rectangle([0, H - 40, W, H], fill='#7a2a22')
    for x in range(0, W, 256):
        d.rectangle([x + 20, 70, x + 236, H - 70], outline='#5a3a2a', width=8)
        cx = x + 128; d.ellipse([cx - 70, H / 2 - 70, cx + 70, H / 2 + 70], fill='#2a4a6a', outline='#c9a040', width=10)
        for k in range(8): t = k * math.pi / 4; d.ellipse([cx + math.cos(t) * 40 - 10, H / 2 + math.sin(t) * 40 - 10, cx + math.cos(t) * 40 + 10, H / 2 + math.sin(t) * 40 + 10], fill='#c9a040')
        for s in (-1, 1): d.arc([cx + s * 90 - 60, 120, cx + s * 90 + 60, H - 120], 0, 360, fill='#4a6a3a', width=6)
    im = im.filter(ImageFilter.GaussianBlur(1)); im.save('tex/fresco.png')
def banner():
    W, H = 512, 1536; im = Image.new('RGB', (W, H), '#7a1418'); d = ImageDraw.Draw(im)
    d.rectangle([20, 20, W - 20, H - 220], outline='#c9a040', width=16); d.polygon([(0, H - 220), (W, H - 220), (W / 2, H)], fill='#7a1418'); d.line([(0, H - 220), (W / 2, H), (W, H - 220)], fill='#c9a040', width=16)
    cx = W // 2; d.rectangle([cx - 30, 300, cx + 30, 900], fill='#c9a040'); d.rectangle([cx - 150, 450, cx + 150, 510], fill='#c9a040')
    for k in range(12): t = k * math.pi / 6; d.ellipse([cx + math.cos(t) * 190 - 12, 480 + math.sin(t) * 190 - 12, cx + math.cos(t) * 190 + 12, 480 + math.sin(t) * 190 + 12], fill='#c9a040')
    im.save('tex/banner.png')
def houses():
    """Medieval Rome across the river at night: stone and stucco houses, tile roofs, a few warm windows, towers. Alpha above the roofline."""
    W, H = 4096, 1024; random.seed(9); im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); em = Image.new('RGB', (W, H), 'black'); d = ImageDraw.Draw(im); e = ImageDraw.Draw(em)
    x = 0
    while x < W:
        w = random.randint(140, 320); h = random.randint(380, 700); top = H - h; col = random.choice([(118, 104, 92), (130, 112, 96), (104, 96, 90), (140, 120, 98)])
        if random.random() < 0.12: h = random.randint(800, 980); top = H - h; w = random.randint(110, 150)   # a tower
        d.rectangle([x, top, x + w, H], fill=col + (255,)); d.polygon([(x - 12, top + 6), (x + w / 2, top - 70), (x + w + 12, top + 6)], fill=(92, 52, 40, 255))
        for _ in range(int(h / 90)):
            wx, wy = x + random.randint(16, max(17, w - 46)), random.randint(top + 50, H - 80)
            lit = random.random() < 0.35; c = (255, 170, 80) if lit else (24, 26, 34); d.rectangle([wx, wy, wx + 26, wy + 40], fill=c + (255,))
            if lit: e.rectangle([wx, wy, wx + 26, wy + 40], fill=(255, 160, 70))
        x += w + random.randint(-10, 20)
    for _ in range(30000): px, py = random.randrange(W), random.randrange(H); c = im.getpixel((px, py))
    im.save('tex/houses.png'); em.save('tex/houses_emit.png')
def scroll():
    W, H = 900, 1200; random.seed(5); im = Image.new('RGB', (W, H), '#e8d8b0'); d = ImageDraw.Draw(im)
    for _ in range(20000): x, y = random.randrange(W), random.randrange(H); d.point((x, y), fill=(200, 180, 140))
    for y0, y1 in ((0, 70), (H - 70, H)): d.rectangle([0, y0, W, y1], fill='#c8b08a')
    ink = '#2a1a12'; d.text((W / 2, 200), 'DECREE', font=ImageFont.truetype(SERIF, 86), fill='#7a1e18', anchor='mm')
    d.line([(160, 260), (W - 160, 260)], fill='#7a1e18', width=4)
    for i, line in enumerate(['From this day,', 'no one shall', 'put a dead person', 'on trial.']): d.text((W / 2, 400 + i * 95), line, font=ImageFont.truetype(SERIF, 66), fill=ink, anchor='mm')
    d.text((W / 2, 860), 'Ever.', font=ImageFont.truetype(SERIF, 80), fill='#7a1e18', anchor='mm')
    d.ellipse([W / 2 - 70, 950, W / 2 + 70, 1090], fill='#9a1e18'); d.ellipse([W / 2 - 46, 974, W / 2 + 46, 1066], outline='#6a1010', width=6)
    im.filter(ImageFilter.GaussianBlur(0.6)).save('tex/scroll.png')
mosaic(); fresco(); banner(); houses(); scroll(); print('tex ok')
