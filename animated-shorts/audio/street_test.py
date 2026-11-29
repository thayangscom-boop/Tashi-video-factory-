# Sound for the Tashi street test "The Lamp Post" (9.4 s), built from the skill's synth modules:
# Piper narration (3 lines) + friend laugh, footsteps on every step, a metal BONK + "oof" at 4.95 s, whooshes on the
# cuts, and a light plucked music bed that stops dead on the bonk (comic beat) and returns under the punchline.
# usage: python street_test.py <voice_dir> out.wav      (voice_dir holds l1.wav l2.wav l3.wav laugh.wav)
import sys, os, numpy as np
from scipy.io import wavfile
from scipy import signal
from dsp import SR, ns, rng
import sfx_gen as G
import instruments as I

DUR, BONK = 282 / 30, 4.95
N = ns(DUR); r = rng(11)
vox = np.zeros((2, N)); sfx = np.zeros((2, N)); mus = np.zeros((2, N))

def put(buf, x, t, g=1.0, pan=0.0):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1: x = np.vstack([x * (1 - max(0, pan)), x * (1 + min(0, pan))])
    if x.shape[0] != 2: x = x.T
    k = ns(t); m = min(x.shape[1], N - k)
    if m > 0: buf[:, k:k + m] += g * x[:, :m]

def load(path):
    sr, v = wavfile.read(path); v = v.astype(np.float64) / 32768.0
    return signal.resample_poly(v if v.ndim == 1 else v.mean(1), SR, sr)

vd = sys.argv[1]
for name, t0, g in [("l1", 0.30, 1.0), ("l2", 3.05, 1.0), ("laugh", 5.45, 0.8), ("l3", 6.75, 1.0)]:
    put(vox, load(os.path.join(vd, name + ".wav")), t0, g, pan=0.25 if name == "laugh" else 0)

# footsteps: 2 steps/s until the bonk
t = 0.0
while t < BONK - 0.05:
    put(sfx, G.stroll_step(r, 0.4), t, 0.5, pan=0.15 * (1 if int(t * 2) % 2 else -1)); t += 0.5
# the bonk: metal pole ring + a hammer thump + body "oof"
tt = np.arange(ns(1.6)) / SR
bong = sum(a * np.exp(-tt / d) * np.sin(2 * np.pi * f * tt) for f, a, d in [(410, 1.0, 0.5), (1093, 0.5, 0.28), (2050, 0.25, 0.12), (183, 0.6, 0.35)])
put(sfx, bong * 0.9, BONK)
put(sfx, G.hammer_hit(r, 1.3), BONK - 0.01, 0.9)
put(sfx, G.oof(r, "oof"), BONK + 0.1, 0.8)
# whooshes centred on the cuts
for tc in [84 / 30, 166 / 30, 206 / 30]:
    put(sfx, G.whoosh(0.5, r, peak=0.25), tc - 0.25, 0.45)
# music: bouncy plucked line (C major, 120 bpm), stops on the bonk, comes back softer under the punchline
mel = [72, 76, 79, 76, 74, 77, 81, 77, 72, 76, 79, 84, 83, 79, 74, 79]
bass = [48, 48, 53, 53, 43, 43, 48, 48]
def bar(t0, t1, g):
    k = 0; t = t0
    while t < t1 - 0.01:
        put(mus, I.pluck(I.m2f(mel[k % len(mel)]), 0.6, r, 0.5, 0.6), t, g * 0.5, pan=0.2)
        if k % 2 == 0: put(mus, I.pluck(I.m2f(bass[(k // 2) % len(bass)]), 0.8, r, 0.8, 0.3), t, g * 0.7, pan=-0.2)
        if k % 4 == 2: put(mus, I.snare(0.25, r), t, g * 0.18)
        t += 0.25; k += 1
bar(0.0, BONK - 0.02, 1.0)
bar(6.7, DUR - 0.3, 0.7)
put(mus, I.glock(I.m2f(96), 0.5, r), 8.2, 0.4)  # sparkle on "hello"

def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
vr = rms(vox[:, ns(0.3):ns(4.7)])
mus *= vr / rms(mus[:, :ns(BONK)]) * 10 ** (-15 / 20)
sfx *= vr / rms(sfx) * 10 ** (-8 / 20)
# duck the music under the voice (key = the voice envelope)
env = np.convolve(np.abs(vox.mean(0)), np.ones(ns(0.08)) / ns(0.08), "same")
mus *= 1 - 0.45 * np.clip(env / (env.max() * 0.25), 0, 1)
mix = vox + mus + sfx
mix *= 0.89 / np.max(np.abs(mix))
fo = ns(0.35); mix[:, -fo:] *= np.linspace(1, 0, fo)
wavfile.write(sys.argv[2], SR, (mix.T * 32767).astype(np.int16))
print("wrote", sys.argv[2], round(N / SR, 3), "s")
