"""Original prop artwork for the Blender test scene (PIL)."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import math, random
F = lambda px, f='/usr/share/fonts/opentype/inter/Inter-Bold.otf': ImageFont.truetype(f, px)
def rug():
    W, H = 1024, 1536; im = Image.new('RGB', (W, H), '#7a1f24'); d = ImageDraw.Draw(im)
    for k, (m, c) in enumerate([(0, '#1e2a4a'), (40, '#c9a53a'), (58, '#7a1f24'), (120, '#c9a53a'), (132, '#5e161b')]): d.rectangle([m, m, W - m, H - m], fill=c)
    for i in range(0, W, 64):
        for y in (80, H - 100): d.polygon([(i + 32, y - 18), (i + 52, y + 2), (i + 32, y + 22), (i + 12, y + 2)], fill='#1e2a4a')
    for j in range(0, H, 64):
        for x in (80, W - 100): d.polygon([(x, j + 14), (x + 20, j + 34), (x, j + 54), (x - 20, j + 34)], fill='#1e2a4a')
    cx, cy = W // 2, H // 2
    for r, c in [(300, '#1e2a4a'), (270, '#c9a53a'), (250, '#7a1f24'), (150, '#c9a53a'), (130, '#1e2a4a')]: d.ellipse([cx - r, cy - r * 1.3, cx + r, cy + r * 1.3], fill=c)
    for a in range(12):
        t = a * math.pi / 6; d.ellipse([cx + math.cos(t) * 200 - 22, cy + math.sin(t) * 260 - 22, cx + math.cos(t) * 200 + 22, cy + math.sin(t) * 260 + 22], fill='#c9a53a')
    random.seed(3)
    for _ in range(9000): x, y = random.randrange(W), random.randrange(H); d.point((x, y), fill=(0, 0, 0))
    im.save('tex/rug.png')
def letter():
    W, H = 900, 1200; im = Image.new('RGB', (W, H), '#efe6d0'); d = ImageDraw.Draw(im)
    d.text((W / 2, 90), 'RÉPUBLIQUE FRANÇAISE', font=F(54), fill='#1e2a4a', anchor='mm'); d.rectangle([180, 130, W - 180, 135], fill='#1e2a4a')
    d.text((W / 2, 180), 'Ministère des Postes et Télégraphes', font=F(34, '/usr/share/fonts/opentype/inter/Inter-Medium.otf'), fill='#1e2a4a', anchor='mm')
    d.text((W / 2, 300), 'CONFIDENTIEL', font=F(60), fill='#2a2018', anchor='mm')
    for i in range(10): d.rectangle([100, 400 + i * 58, W - 100 - (i % 3) * 110, 408 + i * 58], fill='#3a3026')
    for r, w in [(92, 9), (70, 6)]: d.ellipse([W - 250 - r, 1010 - r, W - 250 + r, 1010 + r], outline='#b3261e', width=w)
    d.text((W - 250, 1010), 'OFFICIEL', font=F(30), fill='#b3261e', anchor='mm'); im.save('tex/letter.png')
def engraving():
    W, H = 700, 1000; im = Image.new('RGB', (W, H), '#e6dcc2'); d = ImageDraw.Draw(im); cx = W // 2; ink = '#2a2018'
    def hw(t): return 8 + (t ** 2.2) * 210
    pts = [(cx - hw(i / 60), 80 + i * 13.5) for i in range(61)]; pts2 = [(cx + hw(i / 60), 80 + i * 13.5) for i in range(61)]
    d.line(pts, fill=ink, width=7); d.line(pts2, fill=ink, width=7)
    for i in range(0, 60, 3):
        a, b, c, e = pts[i], pts2[i], pts[min(60, i + 3)], pts2[min(60, i + 3)]; d.line([a, e], fill=ink, width=2); d.line([b, c], fill=ink, width=2); d.line([a, b], fill=ink, width=3)
    for t, th in [(0.45, 16), (0.7, 20)]: y = 80 + t * 810; d.rectangle([cx - hw(t) - 14, y, cx + hw(t) + 14, y + th], fill=ink)
    d.pieslice([cx - 150, 700, cx + 150, 1040], 180, 360, fill='#e6dcc2', outline=ink, width=7); d.line([(cx, 30), (cx, 82)], fill=ink, width=5)
    d.rectangle([14, 14, W - 14, H - 14], outline=ink, width=5); im.save('tex/engraving.png')
def notes():
    W, H = 512, 256; im = Image.new('RGB', (W, H), '#b9c9a2'); d = ImageDraw.Draw(im); d.rectangle([12, 12, W - 12, H - 12], outline='#4a6a4a', width=10); d.ellipse([W / 2 - 60, H / 2 - 60, W / 2 + 60, H / 2 + 60], outline='#4a6a4a', width=8)
    d.text((70, 60), '1000', font=F(56), fill='#4a6a4a', anchor='mm'); d.text((W - 90, H - 56), '1000', font=F(56), fill='#4a6a4a', anchor='mm'); im.save('tex/note.png')
def calendar():
    W, H = 400, 520; im = Image.new('RGB', (W, H), '#efe6d0'); d = ImageDraw.Draw(im); d.rectangle([0, 0, W, 120], fill='#8a1e24'); d.text((W / 2, 60), 'MAI 1925', font=F(60), fill='#efe6d0', anchor='mm')
    for i in range(31): d.text((50 + (i % 7) * 50, 170 + (i // 7) * 66), str(i + 1), font=F(30), fill='#2a2018', anchor='mm')
    im.save('tex/calendar.png')
rug(); letter(); engraving(); notes(); calendar(); print('tex ok')
def facade():
    """Haussmann-style facade across the street at dusk: stone, iron balconies, mansard roof; separate mask for lit windows."""
    W, H = 2048, 1536; im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); em = Image.new('RGB', (W, H), 'black'); d = ImageDraw.Draw(im); e = ImageDraw.Draw(em); random.seed(11)
    roof = 330; d.polygon([(0, roof), (60, 120), (W - 60, 120), (W, roof)], fill='#3a4450')
    for x in range(140, W - 100, 260):
        d.rectangle([x, 170, x + 110, 300], fill='#c9bc9e'); d.rectangle([x + 22, 196, x + 88, 296], fill='#1a2028')
        if random.random() < 0.5: e.rectangle([x + 22, 196, x + 88, 296], fill='#ffb060'); d.rectangle([x + 22, 196, x + 88, 296], fill='#e8a050')
    for x in range(200, W, 520): d.rectangle([x, 40, x + 90, 160], fill='#8a6a52'); [d.rectangle([x + 8 + k * 22, 18, x + 22 + k * 22, 40], fill='#b06a3a') for k in range(4)]
    d.rectangle([0, roof, W, H], fill='#d6c9ab')
    for i in range(6000): x, y = random.randrange(W), random.randrange(roof, H); d.point((x, y), fill=(150, 130, 100, 255))
    rows = 5; rh = (H - roof - 260) / rows
    for r in range(rows + 1): d.rectangle([0, roof + r * rh - 6, W, roof + r * rh + 4], fill='#b8aa8a')
    for r in range(rows):
        for c in range(8):
            x = 70 + c * 250; y = roof + r * rh + rh * 0.16; ww, hh = 120, rh * 0.68
            d.rectangle([x - 14, y - 16, x + ww + 14, y + hh + 6], fill='#c4b696'); lit = random.random() < 0.38
            col = '#f0a858' if lit else '#1c242c'; d.rectangle([x, y, x + ww, y + hh], fill=col)
            if lit: e.rectangle([x, y, x + ww, y + hh], fill='#ffa850'); d.rectangle([x + 6, y + 6, x + ww - 6, y + hh * 0.5], fill='#f6c070')
            d.rectangle([x + ww / 2 - 3, y, x + ww / 2 + 3, y + hh], fill='#e8e0cc'); d.rectangle([x, y + hh * 0.45, x + ww, y + hh * 0.45 + 5], fill='#e8e0cc')
            for sx in (x - 46, x + ww + 6): d.rectangle([sx, y, sx + 40, y + hh], fill=['#5e6e66', '#6a6458'][c % 2])
            if r in (1, 4) or random.random() < 0.3:
                by = y + hh; d.rectangle([x - 20, by - 34, x + ww + 20, by], outline='#141816', width=4)
                for k in range(10): bx = x - 20 + k * (ww + 40) / 9; d.line([(bx, by - 34), (bx, by)], fill='#141816', width=3)
    y0 = H - 260; d.rectangle([0, y0, W, H], fill='#b2a486')
    for c in range(0, 8, 2):
        x = 60 + c * 250; kind = c // 2
        if kind in (0, 2): d.rectangle([x, y0 + 40, x + 360, H - 10], fill=['#5a1e22', '#1e3a34'][kind // 2]); d.rectangle([x + 20, y0 + 90, x + 340, H - 40], fill='#f0b060'); e.rectangle([x + 20, y0 + 90, x + 340, H - 40], fill='#ff9a40'); d.text((x + 180, y0 + 64), ['CAFÉ', 'TABAC'][kind // 2], font=F(40), fill='#f2e2b0', anchor='mm')
        else: d.rectangle([x + 120, y0 + 50, x + 240, H], fill='#22303e')
    im.save('tex/facade.png'); em.save('tex/facade_emit.png')
facade(); print('facade ok')
def ceiling_panel():
    """Coffer panel: warm cream plaster, gilt border, raised rosette and corner leaves (with a matching height map for bump)."""
    W = 1024; im = Image.new('RGB', (W, W), '#e9dcc0'); hm = Image.new('L', (W, W), 90); d = ImageDraw.Draw(im); h = ImageDraw.Draw(hm); random.seed(5)
    for i in range(9000): x, y = random.randrange(W), random.randrange(W); d.point((x, y), fill=(214, 200, 172))
    for m, c, hv in [(18, '#b88a3a', 200), (40, '#e9dcc0', 120), (64, '#c99a48', 190), (78, '#efe4cc', 70)]: d.rectangle([m, m, W - m, W - m], outline=c, width=14); h.rectangle([m, m, W - m, W - m], outline=hv, width=14)
    cx = W // 2
    for r, c, hv in [(230, '#c99a48', 170), (210, '#efe4cc', 140), (150, '#d4b070', 200), (120, '#efe4cc', 160), (60, '#c99a48', 230)]: d.ellipse([cx - r, cx - r, cx + r, cx + r], fill=c); h.ellipse([cx - r, cx - r, cx + r, cx + r], fill=hv)
    for k in range(16):
        t = k * math.pi / 8; x, y = cx + math.cos(t) * 180, cx + math.sin(t) * 180
        d.ellipse([x - 26, y - 26, x + 26, y + 26], fill='#c99a48'); h.ellipse([x - 26, y - 26, x + 26, y + 26], fill=220)
    for (x, y) in [(150, 150), (W - 150, 150), (150, W - 150), (W - 150, W - 150)]:
        for k in range(4):
            t = k * math.pi / 2 + math.pi / 4; d.ellipse([x + math.cos(t) * 30 - 22, y + math.sin(t) * 30 - 22, x + math.cos(t) * 30 + 22, y + math.sin(t) * 30 + 22], fill='#c99a48'); h.ellipse([x + math.cos(t) * 30 - 22, y + math.sin(t) * 30 - 22, x + math.cos(t) * 30 + 22, y + math.sin(t) * 30 + 22], fill=210)
    im.save('tex/ceiling_panel.png'); hm.filter(ImageFilter.GaussianBlur(4)).save('tex/ceiling_panel_h.png')
ceiling_panel(); print('ceiling ok')
