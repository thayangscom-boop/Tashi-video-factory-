"""60 fps finish: captions drawn on the motion-interpolated frames (out/p60/f_XXXXX.jpg, made from the graded no-caption
frames) so word changes stay crisp instead of being smeared by interpolation. python3 cap60.py -> out/post60/"""
import os, sys
exec(open('post.py').read().split('\na0, a1 =')[0])
from PIL import Image
os.makedirs('out/post60', exist_ok=True); fs = sorted(os.listdir('out/p60'))
a0, a1 = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (0, len(fs) - 1)
for k in range(a0, min(a1, len(fs) - 1) + 1):
    fn = f'out/post60/{fs[k]}'
    if os.path.exists(fn): continue
    im = Image.open(f'out/p60/{fs[k]}').convert('RGB'); caption(im, k / 60.0).save(fn, quality=93)
print('cap60 done', a0, a1)
