"""Give a flat 2D character card a soft 'inflated' normal map from its silhouette, so scene lights shade it like a rounded
paper cut-out (edges turn away from the light) while the drawing stays 2D. python card_normal.py cards/<key>.png -> cards/<key>_nrm.png"""
import sys, numpy as np
from PIL import Image, ImageFilter
for p in sys.argv[1:]:
    a = Image.open(p).getchannel('A'); w, h = a.size
    hgt = np.asarray(a.filter(ImageFilter.GaussianBlur(w * 0.022))).astype(np.float32) / 255
    hgt = np.sqrt(np.clip(hgt, 0, 1))                                     # rounder profile: flat in the middle, falls off at the edges
    gy, gx = np.gradient(hgt); k = w * 0.02
    n = np.dstack([-gx * k, gy * k, np.ones_like(hgt)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    Image.fromarray(((n * 0.5 + 0.5) * 255).astype(np.uint8)).save(p[:-4] + '_nrm.png'); print(p)
