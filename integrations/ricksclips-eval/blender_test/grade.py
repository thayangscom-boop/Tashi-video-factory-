"""Final look for a rendered frame: rich cinematic grade (replaces bloom.py as the last step).
- S-curve contrast with lifted, slightly cool blacks; warm golden highlights (split toning)
- richer colour (saturation weighted to mid-tones so skin-white faces and paper do not go orange)
- glow around light sources (bloom) + a faint warm halation on bright edges
- vignette, gentle sharpening, fine film grain
python grade.py in.png out.png"""
import sys, numpy as np
from PIL import Image, ImageFilter
im = Image.open(sys.argv[1]).convert('RGB'); a = np.asarray(im).astype(np.float32) / 255; H, W = a.shape[:2]; rng = np.random.default_rng(3)
def lum(x): return x @ np.array([0.2126, 0.7152, 0.0722], np.float32)
# bloom + halation from the brightest areas
L = lum(a); m = np.clip((L - 0.72) / 0.28, 0, 1)[..., None]; hi = Image.fromarray((a * m * 255).astype(np.uint8))
glow = sum(np.asarray(hi.filter(ImageFilter.GaussianBlur(W * r))).astype(np.float32) / 255 * g for r, g in ((0.004, 0.45), (0.015, 0.35), (0.05, 0.3)))
hal = np.asarray(hi.filter(ImageFilter.GaussianBlur(W * 0.008))).astype(np.float32) / 255 * np.array([1.0, 0.45, 0.2]) * 0.18
a = 1 - (1 - a) * (1 - np.clip(glow * 0.16 + hal * 0.6, 0, 1))
# contrast: smooth S-curve around mid grey, blacks lifted a touch
def s_curve(x, k=1.6): return 0.5 + (x - 0.5) * k / (1 + np.abs(x - 0.5) * (k - 1) * 2)
a = np.clip(a, 0, 1) ** 1.12; a = s_curve(a); a = 0.008 + a * 0.99
# split toning: shadows toward deep teal, highlights toward warm gold
L = lum(a)[..., None]; sh = np.clip(1 - L / 0.45, 0, 1); hl = np.clip((L - 0.5) / 0.5, 0, 1)
a = a + sh * np.array([-0.01, 0.004, 0.016]) + hl * np.array([0.035, 0.012, -0.03])
# richer colour, strongest in the mid-tones
L = lum(a)[..., None]; w = 1 - np.abs(L - 0.45) * 1.6; sat = 1.08 + 0.25 * np.clip(w, 0, 1); a = L + (a - L) * sat
# vignette
yy, xx = np.mgrid[0:H, 0:W]; v = ((xx / W - 0.5) ** 2 * 1.0 + (yy / H - 0.5) ** 2 * 0.55); a *= (1 - 0.42 * np.clip(v * 2.4, 0, 1) ** 1.3)[..., None]
out = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
out = out.filter(ImageFilter.UnsharpMask(radius=1.4, percent=55, threshold=2))
g = np.asarray(out).astype(np.float32) + rng.normal(0, 2.4, (H, W, 1)) * (0.6 + 0.4 * (1 - lum(np.asarray(out) / 255))[..., None])
Image.fromarray(np.clip(g, 0, 255).astype(np.uint8)).save(sys.argv[2]); print(sys.argv[2])
