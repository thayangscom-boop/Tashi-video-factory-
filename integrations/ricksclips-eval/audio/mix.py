"""Final mix for the 8 s test (Tashi v7 sound spec): voice EQ (less boom, more presence) + gentle levelling,
synthesised effects fired from the shot list (whoosh on every cut, impact on the kick, prop sounds), ducked under the voice,
no music, -11.6 LUFS with a peak limiter. Effects are generated here from noise and sines: no third-party samples.
Usage: python audio/mix.py <shots.json from render> -> out/mix.wav"""
import json, sys, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, sosfiltfilt
SR, DUR = 48000, 8.0
rng = np.random.default_rng(1932)
N = int(SR * DUR)
def sos(kind, f, order=2): return butter(order, f, kind, fs=SR, output='sos')
def peq(x, f0, gain_db, q=1.0):   # RBJ peaking EQ
    A, w = 10 ** (gain_db / 40), 2 * np.pi * f0 / SR; al = np.sin(w) / (2 * q)
    b = np.array([1 + al * A, -2 * np.cos(w), 1 - al * A]); a = np.array([1 + al / A, -2 * np.cos(w), 1 - al / A])
    from scipy.signal import lfilter; return lfilter(b / a[0], a / a[0], x)
def place(bus, sig, t, gain=1.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if i < N: bus[i:j] += sig[: j - i] * gain
def env(n, a, d, shape=2.0):
    t = np.arange(n) / SR; e = np.minimum(t / max(a, 1e-4), 1) * np.exp(-np.maximum(t - a, 0) / d); return e ** (1 / shape) if shape != 1 else e
def whoosh(dur=0.42, big=False):
    n = int(dur * SR); x = rng.standard_normal(n); t = np.linspace(0, 1, n)
    out = np.zeros(n)
    for k, (f0, f1) in enumerate([(400, 2600), (700, 3800)] if not big else [(250, 2200), (500, 3400), (900, 5000)]):   # swept band-pass
        fc = f0 + (f1 - f0) * np.sin(np.pi * t) ** 2; seg = 256
        for s in range(0, n, seg):
            c = fc[min(n - 1, s + seg // 2)]; b = sos('bandpass', [c * 0.7, min(c * 1.4, SR / 2 - 100)])
            out[s:s + seg] += sosfilt(b, x[s:s + seg])
    return out * np.sin(np.pi * t) ** 1.5 / (np.abs(out).max() + 1e-9)
def impact():
    n = int(0.6 * SR); t = np.arange(n) / SR
    thump = np.sin(2 * np.pi * (55 + 40 * np.exp(-t * 18)) * t) * np.exp(-t * 7)
    crack = sosfilt(sos('highpass', 1800), rng.standard_normal(n)) * np.exp(-t * 45) * 0.5
    return (thump + crack) / 1.2
def clack():   # bolt / mechanism: two short metallic hits
    n = int(0.25 * SR); t = np.arange(n) / SR; o = np.zeros(n)
    for dt, f in [(0, 2300), (0.09, 1700)]:
        i = int(dt * SR); tt = t[: n - i]; o[i:] += (np.sin(2 * np.pi * f * tt) + 0.6 * np.sin(2 * np.pi * f * 2.76 * tt)) * np.exp(-tt * 60) + sosfilt(sos('highpass', 3000), rng.standard_normal(n - i)) * np.exp(-tt * 120) * 0.4
    return o / np.abs(o).max()
def clink():   # brass rounds
    n = int(0.35 * SR); t = np.arange(n) / SR; f = 3100 + rng.uniform(-300, 300)
    return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.41 * t)) * np.exp(-t * 22)
def footfall():
    n = int(0.12 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 90 * t) * np.exp(-t * 40) + sosfilt(sos('lowpass', 900), rng.standard_normal(n)) * np.exp(-t * 50) * 0.5)

plan = json.load(open(sys.argv[1])); words = json.load(open('voice/words.json'))['words']
W = {(w['w'].lower(), w['line']): w for w in words}
voice, vsr = sf.read('voice/voice.wav', dtype='float64'); assert vsr == SR
voice = sosfiltfilt(sos('highpass', 85), voice); voice = peq(voice, 220, -3.0, 0.9); voice = peq(voice, 4200, 3.0, 0.8)   # less boom, more presence
# levelling: RMS compressor, 10 ms detector, 3:1 above -26 dBFS, 5 ms smoothing, +make-up later in the loudness pass
rms = np.sqrt(np.convolve(voice ** 2, np.ones(480) / 480, 'same') + 1e-12); db = 20 * np.log10(rms)
gain = np.where(db > -26, -(db + 26) * (1 - 1 / 3), 0.0); voice *= 10 ** (np.convolve(gain, np.ones(240) / 240, 'same') / 20)
vbus = np.zeros(N); vbus[: min(N, len(voice))] = voice[:N]

fx = np.zeros(N)
for s in plan['shots'][1:]: place(fx, whoosh(), s['t0'] - 0.22, 0.30)             # a whoosh on every cut, peaking on the cut
place(fx, whoosh(0.7, big=True), W[('the', 'p4')]['s'] - 0.35, 0.28)
place(fx, impact(), W[('won', 'p4')]['s'], 0.6)                                    # the kick
place(fx, clack(), W[('guns', 'p2')]['s'] - 0.05, 0.35)
for k in range(6): place(fx, clink(), W[('thousand', 'p3')]['s'] + k * 0.11 + rng.uniform(0, 0.04), 0.12)
t_ch = W[('the', 'p4')]['s'] - 1.0
for k in range(int((DUR - t_ch) / 0.085)): place(fx, footfall(), t_ch + 0.25 + k * 0.085 + rng.uniform(-0.02, 0.02), 0.22)   # the herd's feet
wind = sosfilt(sos('bandpass', [120, 900]), rng.standard_normal(N)); wind *= 0.012 * (1 + 0.3 * np.sin(np.arange(N) / SR * 0.7))   # very low air bed

# duck effects + air under the voice (6 dB), smooth
venv = np.convolve(np.abs(vbus), np.ones(4800) / 4800, 'same'); duck = 1 - 0.5 * np.clip(venv / (venv.max() * 0.25), 0, 1)
mix = vbus + (fx + wind) * duck
fade = np.ones(N); fade[-int(0.25 * SR):] = np.linspace(1, 0, int(0.25 * SR)); mix *= fade
meter = pyln.Meter(SR)
from scipy.signal import resample_poly
def limit(x, ceil_db=-1.3, look=0.004, rel=0.06):   # true-peak limiter: 4x oversampled detector, look-ahead min, smooth release
    ceil = 10 ** (ceil_db / 20); up = np.abs(resample_poly(x, 4, 1)).reshape(-1, 4).max(1)[: len(x)]
    g = np.minimum(1, ceil / np.maximum(up, 1e-9)); L = int(look * SR)
    from scipy.ndimage import minimum_filter1d; g = minimum_filter1d(g, 2 * L + 1)
    a = np.exp(-1 / (rel * SR)); out = np.empty_like(g); c = 1.0
    for i, v in enumerate(g): c = v if v < c else a * c + (1 - a) * v; out[i] = c
    return x * out
pre, target = mix.copy(), -11.6
for _ in range(12):                                  # each pass starts from the premix: gain to target, limit, measure, correct the target
    mix = limit(pyln.normalize.loudness(pre, meter.integrated_loudness(pre), target)); lu = meter.integrated_loudness(mix); print("  pass target", round(target, 2), "->", round(lu, 2)); target += -11.6 - lu
sf.write('out/mix.wav', mix.astype(np.float32), SR, subtype='PCM_24')
print('LUFS', round(meter.integrated_loudness(mix), 2), 'peak dBFS', round(20 * np.log10(np.abs(mix).max()), 2))
