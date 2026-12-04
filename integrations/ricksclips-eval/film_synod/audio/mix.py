"""Final mix for the full Short (Tashi v7 sound spec): voice EQ (less boom, more presence) + levelling, synthesised effects fired from
the shot list and story events (no third-party samples, no music), ducked under the voice, -11.6 LUFS, true-peak limited.
Usage: python audio/mix.py review/gate_report.json  -> out/mix.wav"""
import json, sys, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, sosfilt, sosfiltfilt, lfilter, resample_poly
from scipy.ndimage import minimum_filter1d
SR = 48000
rng = np.random.default_rng(897)
info = json.load(open(sys.argv[1])); shots = info['shots']
wj = json.load(open('voice/words.json')); words = wj['words']
DUR = words[-1]['e'] + 2.25; N = int(SR * DUR)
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
def cluck():   # a hen: two or three short pitched pulses through a formant
    n = int(0.32 * SR); t = np.arange(n) / SR; o = np.zeros(n)
    for k in range(rng.integers(2, 4)):
        i = int(k * 0.09 * SR); tt = t[: n - i]; f = 520 + rng.uniform(-60, 80) + 120 * np.exp(-tt * 30)
        o[i:] += np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.exp(-tt * 38) * 0.6
    return sosfilt(sos('bandpass', [500, 2200]), o)
def murmur(dur):
    n = int(dur * SR); x = sosfilt(sos('bandpass', [250, 1600]), noise(n)); x *= 1 + 0.4 * np.sin(np.arange(n) / SR * 3.1) * np.sin(np.arange(n) / SR * 1.7)
    e = np.minimum(1, np.minimum(np.arange(n) / SR / 0.4, (dur - np.arange(n) / SR) / 0.4)); return x * e / (np.abs(x).max() + 1e-9)
def cheer(dur):
    n = int(dur * SR); t = np.arange(n) / SR; x = sosfilt(sos('bandpass', [400, 4000]), noise(n)); e = np.minimum(1, t / 0.5) * np.minimum(1, (dur - t) / 0.8); return x * e / (np.abs(x).max() + 1e-9)
def crickets(dur):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 26 * t) > 0.6) * (np.sin(2 * np.pi * 0.9 * t) > -0.2); e = np.minimum(1, np.minimum(t / 0.5, (dur - t) / 0.5)); return x * e
def tick():
    n = int(0.03 * SR); t = np.arange(n) / SR; return sosfilt(sos('highpass', 2500), noise(n)) * np.exp(-t * 200)
def drone(dur):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.sin(2 * np.pi * 55 * t) + 0.5 * np.sin(2 * np.pi * 82.5 * t); e = np.minimum(1, np.minimum(t / 0.6, (dur - t) / 0.6)); return x * e * 0.5
def hiss(dur):
    n = int(dur * SR); t = np.arange(n) / SR; x = sosfilt(sos('highpass', 2500), noise(n)) * (0.6 + 0.4 * np.sin(t * 5)); e = np.minimum(1, np.minimum(t / 0.3, (dur - t) / 0.5)); return x * e / (np.abs(x).max() + 1e-9)
def whistle(dur=1.2):
    n = int(dur * SR); t = np.arange(n) / SR; f = 520; x = sum(np.sin(2 * np.pi * f * k * t) / k for k in (1, 1.26, 1.5)); e = np.minimum(1, np.minimum(t / 0.08, (dur - t) / 0.3)); return x * e / 3
def boom():
    n = int(1.6 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * (38 + 30 * np.exp(-t * 6)) * t) * np.exp(-t * 2.2) + sosfilt(sos('lowpass', 400), noise(n)) * np.exp(-t * 3) * 0.6) / 1.4
def thud():
    n = int(0.3 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * 85 * t) * np.exp(-t * 22) + sosfilt(sos('lowpass', 1200), noise(n)) * np.exp(-t * 35) * 0.5)
def key():
    n = int(0.05 * SR); t = np.arange(n) / SR; return sosfilt(sos('bandpass', [1800, 6000]), noise(n)) * np.exp(-t * 120) + np.sin(2 * np.pi * 1200 * t) * np.exp(-t * 200) * 0.3
def laugh(dur):
    n = int(dur * SR); t = np.arange(n) / SR; x = sosfilt(sos('bandpass', [300, 1800]), noise(n)) * (np.sin(2 * np.pi * 5.5 * t) > 0.2); e = np.minimum(1, np.minimum(t / 0.2, (dur - t) / 0.3)); return x * e / (np.abs(x).max() + 1e-9)
def chirp():
    n = int(0.18 * SR); t = np.arange(n) / SR; f = 3200 + 1400 * np.sin(np.pi * t / 0.18); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.18)
def murmur(dur):
    n = int(dur * SR); x = sosfilt(sos('bandpass', [250, 1600]), noise(n)); x *= 1 + 0.4 * np.sin(np.arange(n) / SR * 3.1) * np.sin(np.arange(n) / SR * 1.7)
    e = np.minimum(1, np.minimum(np.arange(n) / SR / 0.4, (dur - np.arange(n) / SR) / 0.4)); return x * e / (np.abs(x).max() + 1e-9)
# ---------- original music bed: pizzicato (Karplus-Strong) over a soft bass and shaker, 112 bpm, minor-key "sneaky" groove ----------
def pluck(f, dur=0.45, bright=0.5):
    n = int(dur * SR); p = max(2, int(SR / f)); buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n): out[i] = buf[i % p]; buf[i % p] = bright * buf[i % p] + (1 - bright) * 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.996 / 1.0 if False else 0.996 * 0.5 * (buf[i % p] + buf[(i + 1) % p])
    return out * np.exp(-np.arange(n) / SR * 4)
def bass(f, dur):
    n = int(dur * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 3.5)
def shaker():
    n = int(0.06 * SR); t = np.arange(n) / SR; return sosfilt(sos('highpass', 6000), noise(n)) * np.exp(-t * 70)
NOTE = lambda m: 440 * 2 ** ((m - 69) / 12)
music = np.zeros(N); beat = 60 / 112
prog = [(57, [57, 60, 64]), (53, [53, 57, 60]), (55, [55, 59, 62]), (52, [52, 56, 59])]   # Am F G E
mel = [0, 2, 1, 2, 0, 1, 2, 1]
cache = {}
def pl(m, dur=0.45):
    if (m, dur) not in cache: cache[(m, dur)] = pluck(NOTE(m), dur)
    return cache[(m, dur)]
# five sections so three minutes never loop the same four bars: sneaky (A minor), crisis (D minor, lower), building (C major, brighter),
# cholera returns (sparse), resolved (C major, fuller)
def lstart(line): return next(w['s'] for w in words if w['line'] == line)
SECT = [(0, 'A'), (lstart('l06'), 'B'), (lstart('l11'), 'D'), (lstart('l14'), 'C'), (lstart('l17'), 'E')]
PROG = {'A': [(57, [57, 60, 64]), (53, [53, 57, 60]), (55, [55, 59, 62]), (52, [52, 56, 59])], 'B': [(50, [50, 53, 57]), (46, [46, 50, 53]), (48, [48, 52, 55]), (45, [45, 49, 52])],
        'C': [(48, [48, 52, 55]), (55, [55, 59, 62]), (57, [57, 60, 64]), (53, [53, 57, 60])], 'D': [(57, [57, 60, 64]), (57, [57, 60, 64]), (53, [53, 57, 60]), (52, [52, 56, 59])], 'E': [(48, [48, 52, 55]), (53, [53, 57, 60]), (55, [55, 59, 62]), (48, [48, 52, 55])]}
MEL = {'A': [0, 2, 1, 2, 0, 1, 2, 1], 'B': [0, 1, 2, 1, 0, 0, 2, 1], 'C': [0, 1, 2, 1, 2, 1, 0, 2], 'D': [0, None, 2, None, 1, None, 2, None], 'E': [0, 2, 1, 2, 2, 1, 0, 1]}
b = 0; t = 0.0
while t < DUR:
    sec = [s for ts, s in SECT if t >= ts - 1e-6][-1]; root, ch = PROG[sec][(b // 8) % 4]; k = MEL[sec][b % 8]
    if b % 2 == 0: place(music, bass(NOTE(root - 12), beat * 1.8), t, 0.55 if sec != 'D' else 0.4)
    if k is not None: place(music, pl(ch[k] + (0 if sec == 'B' else 12)), t, 0.32 if b % 2 == 0 else 0.22)
    if b % 4 == 3 and sec != 'D': place(music, pl(ch[2] + 24, 0.3), t + beat / 2, 0.12)
    if sec in ('C', 'E'): place(music, pl(ch[(b + 1) % 3] + 24, 0.3), t + beat / 2, 0.10)
    if sec != 'D': place(music, shaker(), t, 0.08); place(music, shaker(), t + beat / 2, 0.05)
    b += 1; t += beat / 1
music = sosfilt(sos('lowpass', 7000), music)
# ---------- effects from the plan ----------
def waves(dur):
    n = int(dur * SR); t = np.arange(n) / SR; x = sosfilt(sos('lowpass', 900), noise(n)) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.18 * t) ** 2); e = np.minimum(1, np.minimum(t / 0.4, (dur - t) / 0.4)); return x * e / (np.abs(x).max() + 1e-9)
def horn(dur=1.6):
    n = int(dur * SR); t = np.arange(n) / SR; x = sum(np.sin(2 * np.pi * f * t) / k for k, f in enumerate([98, 147, 196, 294], 1)); e = np.minimum(1, np.minimum(t / 0.1, (dur - t) / 0.4)); return sosfilt(sos('lowpass', 1200), x * e) / 2
def ping():
    n = int(1.4 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * 1180 * t) * np.exp(-t * 3.2) * (1 + 0.3 * np.sin(2 * np.pi * 6 * t))
def creak():
    n = int(0.8 * SR); t = np.arange(n) / SR; f = 90 + 40 * np.sin(t * 3); return sosfilt(sos('bandpass', [200, 1400]), np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (rng.uniform(0, 1, n) > 0.6)) * np.exp(-((t - 0.4) * 4) ** 2)
def launch():
    n = int(1.2 * SR); t = np.arange(n) / SR; thump = np.sin(2 * np.pi * (55 + 60 * np.exp(-t * 8)) * t) * np.exp(-t * 5); bub = sosfilt(sos('bandpass', [300, 2500]), noise(n)) * np.exp(-t * 2.5) * 0.4; return (thump + bub) / 1.3
def brush():
    n = int(0.35 * SR); t = np.arange(n) / SR; return sosfilt(sos('bandpass', [1500, 6000]), noise(n)) * np.sin(np.pi * t / 0.35) ** 2
def splash():
    n = int(1.0 * SR); t = np.arange(n) / SR; return sosfilt(sos('bandpass', [400, 5000]), noise(n)) * np.exp(-t * 3)
def bell(f=98, dur=3.0):
    n = int(dur * SR); t = np.arange(n) / SR; return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (0.9 + 0.5 * i)) / (1 + i) for i, k in enumerate((1, 2.0, 2.4, 3.0, 4.2))) / 2.2
def flush():
    n = int(2.2 * SR); t = np.arange(n) / SR; fc = 600 + 2400 * np.exp(-t * 1.2); x = noise(n); out = np.zeros(n)
    for s in range(0, n, 512): c = fc[s]; out[s:s + 512] = sosfilt(sos('bandpass', [c * 0.6, c * 1.6]), x[s:s + 512])
    return out * np.minimum(1, t / 0.08) * np.exp(-t * 1.3) / (np.abs(out).max() + 1e-9)
def pour(dur):
    n = int(dur * SR); t = np.arange(n) / SR; x = sosfilt(sos('bandpass', [500, 3500]), noise(n)) * (0.7 + 0.3 * np.sin(t * 31) * np.sin(t * 17)); e = np.minimum(1, np.minimum(t / 0.25, (dur - t) / 0.3)); return x * e / (np.abs(x).max() + 1e-9)
def chuff():
    n = int(0.5 * SR); t = np.arange(n) / SR; return sosfilt(sos('bandpass', [150, 1800]), noise(n)) * np.exp(-t * 7) * np.minimum(1, t / 0.03) + np.sin(2 * np.pi * 48 * t) * np.exp(-t * 9) * 0.8
def scratch(dur=0.5):
    n = int(dur * SR); t = np.arange(n) / SR; return sosfilt(sos('bandpass', [2500, 7000]), noise(n)) * (np.sin(2 * np.pi * 9 * t) > -0.2) * np.sin(np.pi * t / dur)
def drip():
    n = int(0.12 * SR); t = np.arange(n) / SR; f = 1500 + 900 * t / 0.12; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 35)
fx = np.zeros(N)
for s in shots[1:]: place(fx, whoosh(0.4), s["t0"] - 0.2, 0.09)
for s in shots:
    d = s['t1'] - s['t0'] + 0.3; p = s['place']
    if p == 'BASILICA': place(fx, murmur(d), s['t0'] - 0.15, 0.018)
    if p in ('CRYPT', 'CELL'):
        for k in range(int(d / 0.9)): place(fx, drip(), s['t0'] + 0.3 + k * 0.9, 0.07)
    if p == 'RIVER': place(fx, waves(d), s['t0'] - 0.15, 0.07); place(fx, hiss(min(d, 2.0)), s['t0'], 0.02)
place(fx, scratch(1.2), 0.1, 0.16); place(fx, thud(), cue('trial', 0, 'l01') + 0.1, 0.25)
place(fx, impact(1.0, 50), cue('dead', 0, 'l03'), 0.22)
place(fx, scratch(1.4), cue('So', 0, 'l04'), 0.16); place(fx, thud(), cue('throne', 0, 'l04'), 0.25)
for k in range(5): place(fx, chirp(), cue("He's", 0, 'l04b') + k * 0.18, 0.02)
place(fx, ping(), cue('next', 0, 'l05'), 0.1)
place(fx, impact(0.8, 55), cue('screams', 0, 'l06'), 0.22); place(fx, stamp(), cue('You', 0, 'l07'), 0.2)
place(fx, crickets(1.6), cue('answer', 0, 'l08'), 0.06)
place(fx, stamp(), cue('Guilty', 0, 'l10'), 0.45); place(fx, bell(73, 3.0), cue('Guilty', 0, 'l10') + 0.05, 0.18)
place(fx, crack(), cue('three', 0, 'l11') + 0.3, 0.16)
place(fx, splash(), cue('river', 0, 'l12') + 0.1, 0.35)
place(fx, scratch(0.8), cue('Cancelled', 0, 'l13'), 0.14); place(fx, stamp(), cue('Cancelled', 0, 'l13') + 0.4, 0.3)
place(fx, murmur(2.2), cue('Rome', 0, 'l14'), 0.08); place(fx, splash(), cue('washes', 0, 'l15'), 0.18)
place(fx, bell(147, 2.5), cue('miracles', 0, 'l15'), 0.12)
place(fx, impact(1.0, 45), cue('Synod', 0, 'l13w'), 0.22); place(fx, bell(73, 2.5), cue('Synod', 0, 'l13w') + 0.05, 0.12)
for k in range(6): place(fx, footfall(), cue('every', 0, 'l13w') + k * 0.2, 0.14)
for k in range(10): place(fx, footfall(), cue('Within', 0, 'l16') + k * 0.16, 0.2)
place(fx, murmur(2.0), cue('Within', 0, 'l16'), 0.1); place(fx, clank(), cue('prison', 0, 'l16') + 0.1, 0.3); place(fx, thud(), cue('strangled', 0, 'l16') + 0.2, 0.2)
place(fx, bell(98, 3.5), cue('rebury', 0, 'l17'), 0.16); place(fx, impact(1.2, 45), cue('Forever', 0, 'l17'), 0.3)
place(fx, scratch(1.0), cue('write', 0, 'l18'), 0.14); place(fx, ping(), cue('down', 0, 'l18') + 0.2, 0.14)
air = sosfilt(sos('bandpass', [120, 900]), noise(N)) * 0.012 * (1 + 0.3 * np.sin(np.arange(N) / SR * 0.7))

venv = np.convolve(np.abs(vbus), np.ones(4800) / 4800, 'same'); duck = 1 - 0.5 * np.clip(venv / (venv.max() * 0.25), 0, 1)
mix = vbus + (fx + air) * duck + music * 10 ** (-9.0 / 20) * np.max(np.abs(vbus)) / (np.max(np.abs(music)) + 1e-9) * 0.1
fade = np.ones(N); fade[-int(0.4 * SR):] = np.linspace(1, 0, int(0.4 * SR)); mix *= fade

# ---------- loudness + true-peak limiter ----------
meter = pyln.Meter(SR)
def limit(x, ceil_db=-1.3, look=0.004, rel=0.06):
    ceil = 10 ** (ceil_db / 20); up = np.abs(resample_poly(x, 4, 1)).reshape(-1, 4).max(1)[: len(x)]
    g = minimum_filter1d(np.minimum(1, ceil / np.maximum(up, 1e-9)), 2 * int(look * SR) + 1)
    a = np.exp(-1 / (rel * SR)); out = np.empty_like(g); c = 1.0
    for i, v in enumerate(g): c = v if v < c else a * c + (1 - a) * v; out[i] = c
    return x * out
pre, target = mix.copy(), -14.0
for _ in range(8):
    mix = limit(pyln.normalize.loudness(pre, meter.integrated_loudness(pre), target)); lu = meter.integrated_loudness(mix); target += -14.0 - lu
    if abs(lu + 14.0) < 0.1: break
sf.write('out/mix.wav', mix.astype(np.float32), SR, subtype='PCM_24')
print('duration', round(DUR, 2), 'LUFS', round(meter.integrated_loudness(mix), 2), 'peak dBFS', round(20 * np.log10(np.abs(mix).max()), 2))
