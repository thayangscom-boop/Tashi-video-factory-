"""Finish every rendered frame: 0.25 s dissolve at cuts, upscale 720x1280 -> 1080x1920, the locked grade, captions (1-2 words on the spoken word).
python post.py [first last]  -> out/post/f_XXXX.jpg (skips frames already done)"""
import sys, os, json, numpy as np
from PIL import Image, ImageFilter, ImageDraw, ImageFont
FPS, OW, OH = 30, 1080, 1920
SH = json.load(open('review/shots.json')); NF = SH['frames']; CUTS = [round(s['t0'] * FPS) for s in SH['shots'][1:]]
WJ = json.load(open('voice/words.json'))['words']; LINES = {l['id']: l['text'].split() for l in json.load(open('voice/lines.json'))}
# captions: words with their punctuation from the script, 1-2 words per caption, a new caption after punctuation
toks = []; idx = {}
for wd in WJ:
    k = idx.get(wd['line'], 0); idx[wd['line']] = k + 1; toks.append((LINES[wd['line']][k], wd['s'], wd['e'], wd['line']))
CAPS = []; i = 0
while i < len(toks):
    t, s, e, ln = toks[i]; chunk = [t]
    if not t[-1] in ',.!?' and i + 1 < len(toks) and toks[i + 1][3] == ln and len(t) + len(toks[i + 1][0]) <= 14: chunk.append(toks[i + 1][0]); i += 1
    CAPS.append([' '.join(chunk), s, toks[i][2], ln]); i += 1
for k in range(len(CAPS)): CAPS[k][2] = CAPS[k + 1][1] if k + 1 < len(CAPS) and CAPS[k + 1][3] == CAPS[k][3] else CAPS[k][2] + 0.25
FONT = ImageFont.truetype('scene/fonts/Inter-Black.otf', 76)
def caption(im, t):
    c = next((c for c in CAPS if c[1] - 0.02 <= t < c[2]), None)
    if not c: return im
    txt = c[0]; d = ImageDraw.Draw(im); size = 76; f = FONT
    while d.textlength(txt, font=f) > 900 and size > 48: size -= 4; f = FONT.font_variant(size=size)
    x, y = OW / 2, OH * 0.70
    sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).text((x, y + 6), txt, font=f, fill=(0, 0, 0, 150), anchor='ms', stroke_width=10, stroke_fill=(0, 0, 0, 150))
    im = Image.alpha_composite(im.convert('RGBA'), sh.filter(ImageFilter.GaussianBlur(8))); d = ImageDraw.Draw(im)
    d.text((x, y), txt, font=f, fill='white', anchor='ms', stroke_width=10, stroke_fill='#0d0d10'); return im.convert('RGB')
rng = np.random.default_rng(3)
def lum(x): return x @ np.array([0.2126, 0.7152, 0.0722], np.float32)
def grade(im):   # identical to ../blender_test/grade.py (locked look)
    a = np.asarray(im).astype(np.float32) / 255; H, W = a.shape[:2]
    L = lum(a); m = np.clip((L - 0.72) / 0.28, 0, 1)[..., None]; hi = Image.fromarray((a * m * 255).astype(np.uint8))
    glow = sum(np.asarray(hi.filter(ImageFilter.GaussianBlur(W * r))).astype(np.float32) / 255 * g for r, g in ((0.004, 0.45), (0.015, 0.35), (0.05, 0.3)))
    hal = np.asarray(hi.filter(ImageFilter.GaussianBlur(W * 0.008))).astype(np.float32) / 255 * np.array([1.0, 0.45, 0.2]) * 0.18
    a = 1 - (1 - a) * (1 - np.clip(glow * 0.16 + hal * 0.6, 0, 1))
    def s_curve(x, k=1.6): return 0.5 + (x - 0.5) * k / (1 + np.abs(x - 0.5) * (k - 1) * 2)
    a = np.clip(a, 0, 1) ** 1.12; a = s_curve(a); a = 0.008 + a * 0.99
    L = lum(a)[..., None]; sh = np.clip(1 - L / 0.45, 0, 1); hl = np.clip((L - 0.5) / 0.5, 0, 1); a = a + sh * np.array([-0.01, 0.004, 0.016]) + hl * np.array([0.035, 0.012, -0.03])
    L = lum(a)[..., None]; w = 1 - np.abs(L - 0.45) * 1.6; a = L + (a - L) * (1.08 + 0.25 * np.clip(w, 0, 1))
    yy, xx = np.mgrid[0:H, 0:W]; v = ((xx / W - 0.5) ** 2 + (yy / H - 0.5) ** 2 * 0.55); a *= (1 - 0.42 * np.clip(v * 2.4, 0, 1) ** 1.3)[..., None]
    out = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(radius=1.4, percent=55, threshold=2))
    g = np.asarray(out).astype(np.float32) + rng.normal(0, 2.4, (H, W, 1)) * (0.6 + 0.4 * (1 - lum(np.asarray(out) / 255))[..., None])
    return Image.fromarray(np.clip(g, 0, 255).astype(np.uint8))
def frame(f): return Image.open(f'out/frames/f_{f:04d}.jpg').convert('RGB')
DISS = 8
a0, a1 = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (0, NF - 1); NOCAP = os.environ.get('NOCAP') == '1'; POST = 'out/post_nc' if NOCAP else 'out/post'; os.makedirs(POST, exist_ok=True)
for f in range(a0, min(a1, NF - 1) + 1):
    fn = f'{POST}/f_{f:04d}.jpg'
    if os.path.exists(fn) or not os.path.exists(f'out/frames/f_{f:04d}.jpg'): continue
    im = frame(f); c = max([c for c in CUTS if c <= f], default=None)
    if c is not None and f - c < DISS and os.path.exists(f'out/frames/f_{c - 1:04d}.jpg'): u = (f - c + 1) / (DISS + 1); u = u * u * (3 - 2 * u); im = Image.blend(frame(c - 1), im, u)
    im = im.resize((OW, OH), Image.LANCZOS); im = grade(im)
    if not NOCAP: im = caption(im, f / FPS)
    im.save(fn, quality=95 if NOCAP else 92)
print('post done', a0, a1)
