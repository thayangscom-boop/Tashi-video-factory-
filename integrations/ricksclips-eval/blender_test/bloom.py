"""Soft bloom + gentle warm grade on a rendered frame (stands in for Blender's compositor, which needs a GPU here).
python bloom.py in.png out.png [strength]"""
import sys, numpy as np
from PIL import Image, ImageFilter
im = Image.open(sys.argv[1]).convert('RGB'); k = float(sys.argv[3]) if len(sys.argv) > 3 else 0.2
a = np.asarray(im).astype(np.float32) / 255
lum = a @ [0.2126, 0.7152, 0.0722]; mask = np.clip((lum - 0.78) / 0.22, 0, 1)[..., None]
hi = Image.fromarray((a * mask * 255).astype(np.uint8)); w = im.width
glow = sum(np.asarray(hi.filter(ImageFilter.GaussianBlur(w * r))).astype(np.float32) / 255 * g for r, g in ((0.006, 0.5), (0.02, 0.35), (0.06, 0.25)))
out = 1 - (1 - a) * (1 - np.clip(glow * k * 2, 0, 1))                        # screen blend
out = out * [1.02, 0.99, 0.95]                                                # slight warm grade
yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]; v = ((xx / a.shape[1] - 0.5) ** 2 + (yy / a.shape[0] - 0.5) ** 2 * 0.6); out *= (1 - 0.35 * np.clip(v * 2.2, 0, 1))[..., None]   # soft vignette
Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save(sys.argv[2])
