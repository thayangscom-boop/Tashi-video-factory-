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
def painting():
    """Original oil painting: the iron tower at sunset over Paris rooftops and the Seine. Real proportions
    (platforms at 19 %, 38 % and 92 % of the height), open lattice, the big arch; painted strokes on canvas (+ height map)."""
    import numpy as np
    W, H = 900, 1200; random.seed(21); hz = int(H * 0.72)
    sky = np.zeros((H, W, 3), np.float32); stops = [(0, (40, 56, 104)), (0.3, (98, 92, 146)), (0.52, (214, 130, 104)), (0.7, (248, 186, 118)), (1.0, (252, 214, 150))]
    for y in range(hz):
        t = y / hz
        for i in range(len(stops) - 1):
            if t <= stops[i + 1][0]: u = (t - stops[i][0]) / (stops[i + 1][0] - stops[i][0]); sky[y] = [stops[i][1][k] + (stops[i + 1][1][k] - stops[i][1][k]) * u for k in range(3)]; break
    base = Image.fromarray(sky.astype(np.uint8))
    gl = Image.new('L', (W, H), 0); ImageDraw.Draw(gl).ellipse([W * 0.7 - 200, hz - 240, W * 0.7 + 200, hz + 120], fill=255); gl = gl.filter(ImageFilter.GaussianBlur(100))
    base = Image.composite(Image.new('RGB', (W, H), (255, 222, 160)), base, gl.point(lambda v: v * 0.85))
    cl = Image.new('L', (W, H), 0); c2 = ImageDraw.Draw(cl)
    for _ in range(30): x, y = random.randrange(-150, W), random.randrange(40, int(H * 0.5)); c2.ellipse([x, y, x + random.randint(140, 360), y + random.randint(20, 50)], fill=random.randint(120, 230))
    base = Image.composite(Image.new('RGB', (W, H), (230, 150, 140)), base, cl.filter(ImageFilter.GaussianBlur(16)).point(lambda v: v * 0.5)); d = ImageDraw.Draw(base)
    for x in range(0, W, 5): h_ = 34 + 22 * math.sin(x * 0.04) + random.randint(0, 18); d.rectangle([x, hz - h_, x + 5, hz], fill=(104, 86, 112))
    for x in range(0, W, 3): h_ = 14 + random.randint(0, 16) + (26 if (x // 60) % 3 == 0 else 0); d.rectangle([x, hz - h_, x + 3, hz + 6], fill=(66, 52, 70))
    for _ in range(50): x = random.randrange(W); y = hz - random.randint(6, 40); d.rectangle([x, y, x + 3, y + 4], fill=(255, 196, 110))
    # --- the tower: line work, so the sky shows through the lattice ---
    T = Image.new('RGBA', (W, H), (0, 0, 0, 0)); td = ImageDraw.Draw(T); ink = (46, 32, 36, 255); lit = (236, 160, 104, 255)
    cx, foot, Ht = int(W * 0.42), hz + 2, 860
    def hw(h): return Ht * 0.215 * math.exp(-h * 3.25) + Ht * 0.004
    Y = lambda h: foot - h * Ht
    def legw(h): return hw(h) * (0.36 - 0.22 * h / 0.38)
    for s_ in (-1, 1):
        hs = [i / 200 * 0.38 for i in range(201)]; outer = [(cx + s_ * hw(h), Y(h)) for h in hs]; inner = [(cx + s_ * (hw(h) - legw(h)), Y(h)) for h in hs]
        td.line(outer, fill=ink, width=5); td.line(inner, fill=ink, width=3)
        for i in range(0, 200, 4): td.line([outer[i], inner[min(200, i + 4)]], fill=ink, width=1); td.line([inner[i], outer[min(200, i + 4)]], fill=ink, width=1); td.line([outer[i], inner[i]], fill=ink, width=1)
        for i in range(0, 200, 3): td.line([outer[i], (outer[i][0] - s_ * 2, outer[i][1])], fill=lit if s_ > 0 else ink, width=2)
    # the big arch between the legs, under the first platform
    ax = hw(0.0) - legw(0.0); td.arc([cx - ax, Y(0.15), cx + ax, Y(-0.12)], 180, 360, fill=ink, width=4); td.arc([cx - ax + 8, Y(0.14), cx + ax - 8, Y(-0.11)], 180, 360, fill=ink, width=2)
    # between the legs above the first platform: braced panels
    for (h0, h1) in ((0.19, 0.38),):
        for i in range(12):
            ha, hb = h0 + (h1 - h0) * i / 12, h0 + (h1 - h0) * (i + 1) / 12
            for s_ in (-1, 1): td.line([(cx + s_ * (hw(ha) - legw(ha)), Y(ha)), (cx - s_ * (hw(hb) - legw(hb)), Y(hb))], fill=ink, width=1)
    # upper shaft: two edges + X bracing, narrowing to the top
    hs = [0.38 + i / 300 * 0.54 for i in range(301)]; Lx = [(cx - hw(h), Y(h)) for h in hs]; Rx = [(cx + hw(h), Y(h)) for h in hs]
    td.line(Lx, fill=ink, width=4); td.line(Rx, fill=ink, width=4)
    for i in range(0, 300, 6): td.line([Lx[i], Rx[min(300, i + 6)]], fill=ink, width=1); td.line([Rx[i], Lx[min(300, i + 6)]], fill=ink, width=1)
    for i in range(0, 300, 4): td.line([Rx[i], (Rx[i][0] - 2, Rx[i][1])], fill=lit, width=2)
    # platforms with railings, the top cupola and antenna
    for h, th in ((0.19, 14), (0.38, 11), (0.92, 7)):
        w_ = hw(h) + 14; td.rectangle([cx - w_, Y(h) - th, cx + w_, Y(h)], fill=ink); td.line([(cx - w_, Y(h) - th - 7), (cx + w_, Y(h) - th - 7)], fill=ink, width=1)
        for x in range(int(cx - w_), int(cx + w_), 5): td.line([(x, Y(h) - th - 7), (x, Y(h) - th)], fill=ink, width=1)
        td.line([(cx - w_, Y(h)), (cx + w_, Y(h))], fill=lit, width=1)
    td.rectangle([cx - 6, Y(0.92) - 30, cx + 6, Y(0.92) - 7], fill=ink); td.line([(cx, Y(0.92) - 30), (cx, Y(1.0))], fill=ink, width=3)
    for _ in range(14): x = cx + random.randint(-int(hw(0.19)), int(hw(0.19))); td.ellipse([x - 2, Y(0.19) - 9, x + 2, Y(0.19) - 5], fill=(255, 210, 130, 255))   # lamps on the first deck
    T = T.filter(ImageFilter.GaussianBlur(0.6)); base.alpha_composite(T) if base.mode == 'RGBA' else None
    base = base.convert('RGBA'); base.alpha_composite(T); base = base.convert('RGB'); d = ImageDraw.Draw(base)
    # the Seine: darker, bluer reflection of everything above the horizon, rippled
    arr = np.asarray(base).astype(np.float32)
    for y in range(hz, H):
        t = (y - hz) / (H - hz); sy = max(0, hz - 1 - int((y - hz) * 1.3)); sh = int(5 * math.sin(y * 0.9))
        row = np.roll(arr[sy], sh, axis=0); arr[y] = row * (0.5 - 0.22 * t) + np.array([20, 26, 46]) * (0.5 + 0.22 * t)
    for y in range(hz, H, 7):
        for _ in range(6): x = random.randrange(int(W * 0.5), W); arr[y:y + 2, x:x + random.randint(14, 40)] = [250, 200, 140]   # sun glints
    arr[hz - 3:hz + 6] = [60, 46, 56]; base = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    # paint it: short strokes picking the colour underneath (skip the tower lines so they stay readable)
    tm = T.getchannel('A').point(lambda v: 255 if v > 20 else 0).filter(ImageFilter.MaxFilter(3)); ref = base.filter(ImageFilter.GaussianBlur(1.2)); out = base.copy(); od = ImageDraw.Draw(out); hgt = Image.new('L', (W, H), 128); hd = ImageDraw.Draw(hgt)
    for _ in range(60000):
        x, y = random.randrange(W), random.randrange(H)
        if tm.getpixel((x, y)): continue
        c = tuple(max(0, min(255, v + random.randint(-8, 8))) for v in ref.getpixel((x, y))); L_ = random.randint(6, 16) if y < hz else random.randint(10, 22); a = random.uniform(-0.35, 0.35)
        x2, y2 = x + math.cos(a) * L_, y + math.sin(a) * L_ * 0.4; w_ = random.randint(3, 5); od.line([(x, y), (x2, y2)], fill=c, width=w_); hd.line([(x, y), (x2, y2)], fill=random.randint(150, 225), width=w_)
    out = Image.blend(out, base, 0.3); arr = np.asarray(out).astype(np.float32); yy, xx = np.mgrid[0:H, 0:W]
    arr *= (1 - 0.25 * np.clip(((xx / W - 0.5) ** 2 + (yy / H - 0.5) ** 2) * 2.4, 0, 1))[..., None]; arr = arr * [1.0, 0.97, 0.88] + [8, 6, 0]
    Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).save('tex/painting.png')
    cw = np.asarray(hgt).astype(np.float32) + np.sin(xx * 1.4) * np.sin(yy * 1.4) * 10; Image.fromarray(np.clip(cw, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8)).save('tex/painting_h.png')
painting(); print('painting ok')
