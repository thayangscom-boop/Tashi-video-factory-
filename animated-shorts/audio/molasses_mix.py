# Sound for "The Wave That Drowned Boston in Molasses" (68.33 s), built from the free skill's synth modules.
# Voice: 15 Piper narration lines placed from voice/molasses/timeline.json. Music: a light 1919 rag (plucks, tuba,
# brushes) for the set-up, a snare roll under the rivets, silence for the wave, a soft minor pad for the losses and
# the explanation, the rag again (lighter) for the ending. SFX: running feet + roar (hook), drips, brush strokes,
# thermometer whistle, rivet shots, the burst, the roar, firehouse crack, El groan, slosh, effort, stamp, birds,
# whooshes on cuts. Music ducks under the voice. usage: python molasses_mix.py <voice_dir> out.wav
import sys, os, json, numpy as np
from scipy.io import wavfile
from scipy import signal
from dsp import SR, ns, rng, lp
import sfx_gen as G
import instruments as I

VD = sys.argv[1]
TL = json.load(open(os.path.join(VD, "timeline.json")))
DUR = 2050 / 30
N = ns(DUR); r = rng(19)
vox = np.zeros((2, N)); sfx = np.zeros((2, N)); mus = np.zeros((2, N))

def put(buf, x, t, g=1.0, pan=0.0):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1: x = np.vstack([x * (1 - max(0, pan)), x * (1 + min(0, pan))])
    if x.shape[0] != 2: x = x.T
    k = ns(t); a = max(0, -k); m = min(x.shape[1], N - k)
    if m > a: buf[:, k + a:k + m] += g * x[:, a:m]

def load(path):
    sr, v = wavfile.read(path); v = v.astype(np.float64) / 32768.0
    return signal.resample_poly(v if v.ndim == 1 else v.mean(1), SR, sr)

for l in TL["lines"]:
    put(vox, load(os.path.join(VD, f"l{l['id']}.wav")), l["start"])

def env(n, a, b):  # fade in/out envelope (s)
    e = np.ones(n); ka, kb = ns(a), ns(b)
    if ka: e[:ka] = np.linspace(0, 1, ka)
    if kb: e[-kb:] = np.linspace(1, 0, kb)
    return e

# ---------------- SFX ----------------
roar = lambda d, g: (G.water_bed(d, r, close=1.0, slosh_rate=1.4) + 0.8 * np.vstack([lp(r.standard_normal(ns(d)), 180)] * 2)) * env(ns(d), 0.25, 0.6) * g
put(sfx, roar(5.4, 1.0), 0.0)                                       # hook: the wave
for k in range(16): put(sfx, G.stroll_step(r, 0.2), 0.15 + k * 0.3, 0.6, pan=0.2 * (-1) ** k)  # running feet
put(sfx, G.whoosh(0.8, r, peak=0.6), 5.1, 0.9)                     # into the flash
put(sfx, G.breeze(8, r, level=0.5), 5.4, 0.5)                       # harbor air, establishing
put(sfx, G.creak(1.4, r), 9.0, 0.35)                                # tank groans a little
for k, t0 in enumerate([13.0, 13.5, 13.95]): put(sfx, G.bubbles(0.4, r, 6), t0, 0.5)          # drips
for k in range(5): put(sfx, I.brush(0.6, r, swish=True), 16.6 + k * 0.45, 0.8)                # paint strokes
for t0 in [19.4, 20.2, 21.0, 21.5]: put(sfx, G.clink(r, f0=900, dur=0.2), t0, 0.35)          # drips in buckets
tt = np.arange(ns(1.3)) / SR; f = 600 + 900 * (tt / 1.3) ** 1.5
put(sfx, 0.25 * np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(tt), 0.05, 0.2), 28.4)        # thermometer rising
for t0 in [31.93, 32.09, 32.31, 32.53, 32.8, 33.0]: put(sfx, G.bolt_snap(r), t0, 0.7, pan=0.3 * np.sin(t0 * 9))  # rivets like gunfire
put(sfx, G.timber_tear(r, 0.9), 33.75, 0.9); put(sfx, G.chain_whip(r), 33.8, 0.8)              # the burst
tt = np.arange(ns(2.5)) / SR
bong = sum(a * np.exp(-tt / d) * np.sin(2 * np.pi * f0 * tt) for f0, a, d in [(62, 1.0, 1.0), (131, 0.6, 0.7), (247, 0.3, 0.4)])
put(sfx, bong, 33.8, 0.9)
put(sfx, G.splash_big(r), 34.1, 0.8)
put(sfx, roar(11.6, 1.1), 33.9)                                     # the wave rolls
for t0 in [35.7, 38.4, 40.9, 42.9]: put(sfx, G.whoosh(0.6, r, peak=0.3), t0 - 0.3, 0.5)
put(sfx, G.wood_crack(r), 41.4, 1.0); put(sfx, G.timber_tear(r, 1.0), 41.5, 0.7)            # firehouse shoved
put(sfx, G.chain_groan(1.6, r, 0.4, 1.0), 43.0, 0.9); put(sfx, G.bolt_snap(r), 43.2, 0.6)   # the El bends
put(sfx, G.water_bed(4.0, r, close=0.4, slosh_rate=0.4) * env(ns(4.0), 0.6, 1.0), 45.5, 0.35)  # quiet aftermath
put(sfx, G.water_bed(8.5, r, close=0.5, slosh_rate=0.3) * env(ns(8.5), 0.8, 1.0), 49.5, 0.3)
put(sfx, G.breeze(8.5, r, level=0.6), 49.5, 0.35)
for t0 in [55.6, 56.9]: put(sfx, G.oof(r, "oof"), t0, 0.55)                                   # rescuers strain
put(sfx, G.push_thump(r), 61.08, 1.0); put(sfx, G.clink(r, f0=300, dur=0.15), 61.1, 0.4)     # APPROVED stamp
put(sfx, G.bird_chirps(5.2, r, density=0.6), 63.1, 0.35)
put(sfx, G.breeze(5.2, r, level=0.4), 63.1, 0.3)
for t0 in [8.0, 10.98, 12.95, 14.1, 16.2, 19.0, 22.0, 23.9, 25.7, 27.55, 30.4, 31.5, 45.5, 49.5, 51.0, 52.65, 54.6, 58.0, 60.0, 63.1, 65.4]:
    put(sfx, G.whoosh(0.45, r, peak=0.22), t0 - 0.22, 0.25)

# ---------------- music ----------------
def rag(t0, t1, g, key=0):
    mel = [65, 69, 72, 69, 70, 74, 77, 74, 72, 69, 65, 67, 69, 72, 70, 67]
    bass = [41, 48, 46, 41, 43, 48, 41, 36]
    k, t = 0, t0
    while t < t1 - 0.01:
        put(mus, I.pluck(I.m2f(mel[k % 16] + key), 0.55, r, 0.45, 0.55), t, g * 0.45, pan=0.25)
        if k % 2 == 0: put(mus, I.brass(I.m2f(bass[(k // 2) % 8] + key), 0.22, 0.6, r, kind="tuba"), t, g * 0.5, pan=-0.15)
        if k % 2 == 1: put(mus, I.brush(0.35, r), t, g * 0.25)
        t += 0.3; k += 1
put(mus, I.timpani(I.m2f(38), 0.8, r), 0.05, 0.5); put(mus, I.timpani(I.m2f(38), 0.9, r), 2.45, 0.5)  # hook: low drums
rag(5.6, 30.3, 1.0)
for (tr, v) in I.snare_roll(30.4, 33.75, 0.15, 0.9, r): put(mus, I.snare(v, r, buzz=True), tr, 0.35)  # roll under the rivets
put(mus, I.cymbal(0.8, r), 33.78, 0.5)
pad = lambda notes, d: I.pad([I.m2f(n) for n in notes], d, 0.5, r, att=1.2, rel=1.5)
put(mus, pad([50, 53, 57], 4.2), 45.4, 0.9)                         # D minor, the losses
put(mus, pad([46, 50, 53], 4.4), 49.6, 0.8); put(mus, pad([45, 48, 52], 4.0), 53.8, 0.8)
rag(58.1, DUR - 0.4, 0.75)
put(mus, I.glock(I.m2f(89), 0.6, r), 66.45, 0.6)                    # sparkle on "sweet"

# ---------------- mix ----------------
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
vr = rms(vox[:, ns(0.3):ns(67)])
mus *= vr / rms(mus[:, ns(5.6):ns(30)]) * 10 ** (-13 / 20)
sfx *= vr / rms(sfx) * 10 ** (-7 / 20)
e = np.convolve(np.abs(vox.mean(0)), np.ones(ns(0.1)) / ns(0.1), "same")
mus *= 1 - 0.5 * np.clip(e / (np.percentile(e, 95) * 0.4), 0, 1)
mix = vox + mus + sfx
mix[:, -ns(0.5):] *= np.linspace(1, 0, ns(0.5))
mix *= 0.89 / np.max(np.abs(mix))
wavfile.write(sys.argv[2], SR, (mix.T * 32767).astype(np.int16))
print("wrote", sys.argv[2], round(N / SR, 3), "s")
