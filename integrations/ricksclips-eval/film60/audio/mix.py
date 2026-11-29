"""Final mix for the full Short (Tashi v7 sound spec): voice EQ (less boom, more presence) + levelling, synthesised effects fired from
the shot list and story events (no third-party samples, no music), ducked under the voice, -11.6 LUFS, true-peak limited.
Usage: python audio/mix.py review/gate_report.json  -> out/mix.wav"""
import json, sys, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, sosfiltfilt, lfilter, resample_poly
from scipy.ndimage import minimum_filter1d
SR = 48000
rng = np.random.default_rng(1932)
info = json.load(open(sys.argv[1])); shots = info['shots']
wj = json.load(open('voice/words.json')); words = wj['words']
DUR = words[-1]['e'] + 1.3; N = int(SR * DUR)
def cue(w, n=0, line=None, off=0.0):
    hits = [x for x in words if x['w'].lower() == w.lower() and (line is None or x['line'] == line)]; return hits[n]['s'] + off
def sos(kind, f, order=2): return butter(order, f, kind, fs=SR, output='sos')
def peq(x, f0, g, q=1.0):
    A, w = 10 ** (g / 40), 2 * np.pi * f0 / SR; al = np.sin(w) / (2 * q)
    b = np.array([1 + al * A, -2 * np.cos(w), 1 - al * A]); a = np.array([1 + al / A, -2 * np.cos(w), 1 - al / A]); return lfilter(b / a[0], a / a[0], x)
def place(bus, sig, t, gain=1.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if 0 <= i < N: bus[i:j] += sig[: j - i] * gain
def noise(n): return rng.standard_normal(n)
def whoosh(dur=0.42, big=False):
    n = int(dur * SR); x = noise(n); t = np.linspace(0, 1, n); out = np.zeros(n)
    for f0, f1 in ([(400, 2600), (700, 3800)] if not big else [(250, 2200), (500, 3400), (900, 5000)]):
        fc = f0 + (f1 - f0) * np.sin(np.pi * t) ** 2
        for s in range(0, n, 256): c = fc[min(n - 1, s + 128)]; out[s:s + 256] += sosfilt(sos('bandpass', [c * 0.7, min(c * 1.4, SR / 2 - 100)]), x[s:s + 256])
    return out * np.sin(np.pi * t) ** 1.5 / (np.abs(out).max() + 1e-9)
def impact(dur=0.6, f=55):
    n = int(dur * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * (f + 40 * np.exp(-t * 18)) * t) * np.exp(-t * 7) + sosfilt(sos('highpass', 1800), noise(n)) * np.exp(-t * 45) * 0.5) / 1.2
def shot_sfx():   # one Lewis-gun round: crack + body thump + mechanism tick
    n = int(0.09 * SR); t = np.arange(n) / SR
    return sosfilt(sos('bandpass', [300, 5000]), noise(n)) * np.exp(-t * 70) * 0.8 + np.sin(2 * np.pi * 95 * t) * np.exp(-t * 40) * 0.7
def clank():
    n = int(0.5 * SR); t = np.arange(n) / SR; o = np.zeros(n)
    for dt, f in [(0, 1900), (0.07, 1350), (0.16, 2400)]:
        i = int(dt * SR); tt = t[: n - i]; o[i:] += (np.sin(2 * np.pi * f * tt) + 0.6 * np.sin(2 * np.pi * f * 2.76 * tt)) * np.exp(-tt * 28)
    return o / np.abs(o).max()
def stamp():
    n = int(0.35 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 120 * t) * np.exp(-t * 30) + sosfilt(sos('lowpass', 2500), noise(n)) * np.exp(-t * 60) * 0.7) / 1.3
def crack():
    n = int(0.45 * SR); t = np.arange(n) / SR
    return sosfilt(sos('bandpass', [200, 3500]), noise(n)) * (np.exp(-t * 25) + 0.3 * np.exp(-((t - 0.25) * 40) ** 2))
def footfall():
    n = int(0.12 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * 90 * t) * np.exp(-t * 40) + sosfilt(sos('lowpass', 900), noise(n)) * np.exp(-t * 50) * 0.5
def engine(dur):
    n = int(dur * SR); t = np.arange(n) / SR; f = 42 + 4 * np.sin(t * 2.1)
    saw = 2 * ((np.cumsum(f) / SR) % 1) - 1; x = sosfilt(sos('lowpass', 380), saw + 0.3 * noise(n)); x *= 1 + 0.35 * np.sin(t * 23)   # bumps
    e = np.minimum(1, np.minimum(t / 0.3, (dur - t) / 0.3)); return x * e / (np.abs(x).max() + 1e-9)
def clink():
    n = int(0.35 * SR); t = np.arange(n) / SR; f = 3100 + rng.uniform(-300, 300)
    return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.41 * t)) * np.exp(-t * 22)

# ---------- voice ----------
voice, vsr = sf.read('voice/voice.wav', dtype='float64'); assert vsr == SR
voice = sosfiltfilt(sos('highpass', 85), voice); voice = peq(voice, 220, -3.0, 0.9); voice = peq(voice, 4200, 3.0, 0.8)
rms = np.sqrt(np.convolve(voice ** 2, np.ones(480) / 480, 'same') + 1e-12); db = 20 * np.log10(rms)
gain = np.where(db > -26, -(db + 26) * (1 - 1 / 3), 0.0); voice *= 10 ** (np.convolve(gain, np.ones(240) / 240, 'same') / 20)
vbus = np.zeros(N); vbus[: min(N, len(voice))] = voice[:N]

# ---------- effects from the plan ----------
fx = np.zeros(N)
for s in shots[1:]:
    if s['whip']: place(fx, whoosh(0.5, big=True), s['t0'] - 0.25, 0.34)
    else: place(fx, whoosh(), s['t0'] - 0.22, 0.20)
for c in [('won', 0, 'l02'), ('fire', 0, 'l10')]: place(fx, impact(), cue(*c), 0.55)
place(fx, crack(), cue('smashing', 0, 'l05', 0.25), 0.5)
for c, off in [(('yes', 0, 'l07'), 0.12), (('Every', 0, 'l18'), 0.15), (('answer', 0, 'l18'), 0.05), (('no', 0, 'l18'), 0.0)]: place(fx, stamp(), cue(*c) + off, 0.7)
f0, f1 = cue('fire', 0, 'l10', 0.12), cue('jammed', 0, 'l11')
t = f0
while t < f1: place(fx, shot_sfx(), t, 0.5); t += 0.105 + rng.uniform(-0.01, 0.01)   # about 570 rounds a minute
place(fx, clank(), f1, 0.45)
for k in range(6): place(fx, clink(), cue('Ten', 0, 'l08') + 0.1 + k * 0.11 + rng.uniform(0, 0.04), 0.1)
road = [s for s in shots if s['place'] == 'ROAD']; r0, r1 = road[0]['t0'], road[-1]['t1']; place(fx, engine(r1 - r0), r0, 0.22)
def feet(t0, t1, rate=0.085, g=0.16):
    t = t0
    while t < t1: place(fx, footfall(), t + rng.uniform(-0.02, 0.02), g); t += rate
for s in shots:
    if s['id'] in ('s07',): feet(s['t0'], s['t1'], 0.16, 0.08)
    if s['id'] in ('s09', 's21', 's22b', 's25', 's25b', 's27'): feet(s['t0'], s['t1'], 0.075, 0.16)
air = sosfilt(sos('bandpass', [120, 900]), noise(N)) * 0.012 * (1 + 0.3 * np.sin(np.arange(N) / SR * 0.7))

venv = np.convolve(np.abs(vbus), np.ones(4800) / 4800, 'same'); duck = 1 - 0.5 * np.clip(venv / (venv.max() * 0.25), 0, 1)
mix = vbus + (fx + air) * duck
fade = np.ones(N); fade[-int(0.4 * SR):] = np.linspace(1, 0, int(0.4 * SR)); mix *= fade

# ---------- loudness + true-peak limiter ----------
meter = pyln.Meter(SR)
def limit(x, ceil_db=-1.3, look=0.004, rel=0.06):
    ceil = 10 ** (ceil_db / 20); up = np.abs(resample_poly(x, 4, 1)).reshape(-1, 4).max(1)[: len(x)]
    g = minimum_filter1d(np.minimum(1, ceil / np.maximum(up, 1e-9)), 2 * int(look * SR) + 1)
    a = np.exp(-1 / (rel * SR)); out = np.empty_like(g); c = 1.0
    for i, v in enumerate(g): c = v if v < c else a * c + (1 - a) * v; out[i] = c
    return x * out
pre, target = mix.copy(), -11.6
for _ in range(8):
    mix = limit(pyln.normalize.loudness(pre, meter.integrated_loudness(pre), target)); lu = meter.integrated_loudness(mix); target += -11.6 - lu
    if abs(lu + 11.6) < 0.1: break
sf.write('out/mix.wav', mix.astype(np.float32), SR, subtype='PCM_24')
print('duration', round(DUR, 2), 'LUFS', round(meter.integrated_loudness(mix), 2), 'peak dBFS', round(20 * np.log10(np.abs(mix).max()), 2))
