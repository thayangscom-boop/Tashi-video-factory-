"""Original prop artwork for the Blender test scene (PIL)."""
from PIL import Image, ImageDraw, ImageFont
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
