"""Effects and final mix, no music. All synthesised; cues come from the shot list."""
import json, wave, subprocess, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
SR = 48000; Q = json.load(open('build/cues.json')); DUR = Q['DUR']; N = int(DUR * SR); rg = np.random.default_rng(5); TM = json.loads(open('timing.js').read().split('=', 1)[1].rstrip(';\n '))
S = Q['SHOTS']; line = {l['id']: l for l in TM['lines']}
sfx = np.zeros((N + SR * 4, 2)); 
def put(b, x, t, g=1, pan=0):
    i = int(t * SR)
    if i < 0: x = x[-i:]; i = 0
    x = x[:len(b) - i]; b[i:i + len(x), 0] += x * g * np.sqrt((1 - pan) / 2) * 1.41; b[i:i + len(x), 1] += x * g * np.sqrt((1 + pan) / 2) * 1.41
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f): return sosfilt(butter(2, f, 'low', fs=SR, output='sos'), x)
T = lambda d: np.arange(int(d * SR)) / SR
def bell(f, d=1.6): t = T(d); return sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * k) for m, a, k in [(1, 1, 3.2), (2.01, .35, 5), (3.98, .18, 9), (6.7, .06, 14)]) * np.minimum(1, t * 400)
def whoosh(d=.42, lo=300, hi=3500): t = T(d); return bp(rg.standard_normal(len(t)), lo, hi) * np.sin(np.pi * (t / d) ** .7) ** 2
def shimmer(d, n, up=True):
    o = np.zeros(int((d + 1.2) * SR))
    for k in range(n): f = 1200 * 2 ** (rg.choice([0, 2, 4, 7, 9, 12, 14, 16, 19]) / 12); x = bell(f, .9); i = int((k / n if up else rg.random()) * d * SR); o[i:i + len(x)] += x[:len(o) - i] * rg.uniform(.3, 1)
    return o / max(1, np.abs(o).max())
def boom(d=2.6): t = T(d); return np.sin(2 * np.pi * (34 * t + 60 * (1 - np.exp(-t * 7)) / 7)) * np.exp(-t * 2.1) + lp(rg.standard_normal(len(t)), 500) * np.exp(-t * 3.5) * 1.2
def crack():
    o = np.zeros(int(.6 * SR))
    for k in range(38): i = int((k / 38) ** 1.4 * .45 * SR); m = int(.02 * SR); o[i:i + m] += bp(rg.standard_normal(m), 1800, 9000) * np.exp(-np.arange(m) / 190) * rg.uniform(.3, 1)
    return o
def step(): t = T(.09); return lp(rg.standard_normal(len(t)), 900) * np.exp(-t * 60) + np.sin(2 * np.pi * 95 * t) * np.exp(-t * 55) * .7
for i, t in enumerate(S[1:]): put(sfx, whoosh(.36 + .1 * (i % 3), 260, 2600 + 500 * (i % 4)), t - .2, .15, [-.4, .4][i % 2])
put(sfx, shimmer(.8, 16), Q['vanish'] - .1, .16); put(sfx, bell(2300, .7), Q['vanish'] + .62, .1); put(sfx, step(), Q['vanish'] + .58, .5)
put(sfx, shimmer(1.6, 12, False), S[1], .09); put(sfx, shimmer(2.0, 14, False), S[7], .1); put(sfx, shimmer(1.2, 14), S[8], .12)
for a, b, r in [(S[9], S[10], 13 / np.pi), (S[10], S[12], 12 / np.pi)]:
    for k in range(int((b - a) * r)): put(sfx, step(), a + k / r, .2, .15 * (-1) ** k)
wind = bp(rg.standard_normal(int((S[12] - S[10] + .6) * SR)), 180, 900); wind *= np.hanning(len(wind)); put(sfx, wind, S[10] - .2, .3)
hum = T(Q['burst'] - S[12]); h = (np.sin(2 * np.pi * 55 * hum) + .5 * np.sin(2 * np.pi * 110.4 * hum)) * np.minimum(1, hum) * (.7 + .3 * np.sin(hum * 5)); put(sfx, h, S[12], .045)
t0 = T(Q['hit'] - Q['throw']); put(sfx, whoosh(max(.3, Q['hit'] - Q['throw']), 600, 7000), Q['throw'], .3); put(sfx, bell(1567, 1), Q['hit'], .3); put(sfx, crack(), Q['hit'], .75)
put(sfx, boom(), Q['burst'], .75); t = T(1.4); put(sfx, bp(rg.standard_normal(len(t)), 2500, 12000) * np.exp(-t * 4), Q['burst'], .3)
for k in range(46): put(sfx, bell(rg.uniform(2500, 7000), .5), Q['burst'] + .05 + rg.random() ** 2 * 1.5, .05, rg.uniform(-.8, .8))
put(sfx, shimmer(3.4, 44, False), Q['burst'] + .9, .2)
i = [k for k, s in enumerate(S) if s > line['quiet']['s'] - .3][0]; put(sfx, shimmer(1.4, 16, False)[::-1], S[i] - .3, .1)
for k in range(i + 1, i + 4): put(sfx, shimmer(1.0, 14), S[k] + .4, .13)
put(sfx, shimmer(1.2, 18), S[-3] + .8, .16); put(sfx, shimmer(2.4, 26), S[-1] + 1, .13)
for t in Q['whips']: put(sfx, whoosh(.5, 350, 6500), t - .27, .42)
ir = rg.standard_normal((int(2.2 * SR), 2)) * np.exp(-np.arange(int(2.2 * SR)) / SR * 3.1)[:, None]; ir /= np.sqrt((ir ** 2).sum(0))
rev = lambda x, w: x + w * np.stack([fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in (0, 1)], 1)
sfx = rev(sfx, .2)[:N]
w = wave.open('build/voice.wav'); vr = w.getframerate(); v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
if w.getnchannels() == 2: v = v.reshape(-1, 2).mean(1)
g = np.gcd(SR, vr); v = resample_poly(v, SR // g, vr // g); v = np.pad(v, (0, max(0, N - len(v))))[:N]; v = sosfilt(butter(2, 95, 'high', fs=SR, output='sos'), v); v = v + .35 * bp(v, 2500, 6000)
env = np.sqrt(np.maximum(0, lp(v ** 2, 3))); act = np.clip(env / .05, 0, 1); rms = lambda x, m=None: np.sqrt((x[m] ** 2).mean() if m is not None else (x ** 2).mean())
v *= .11 / rms(v, env > .03); mix = v[:, None] + sfx * .7 * (1 - .45 * act)[:, None]
f = np.ones(N); k = int(.4 * SR); f[-k:] = np.linspace(1, 0, k) ** 1.3; mix *= f[:, None]
o = wave.open('build/mix_raw.wav', 'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(mix * .5, -1, 1) * 32767).astype(np.int16).tobytes()); o.close()
lufs = lambda p: float(json.loads('{' + subprocess.run(['ffmpeg', '-hide_banner', '-i', p, '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr.split('{')[-1].split('}')[0] + '}')['input_i'])
gain = -11.6 - lufs('build/mix_raw.wav')
for _ in range(4): # limiting lowers loudness, so converge on the target
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', 'build/mix_raw.wav', '-af', f'volume={gain}dB,aresample=192000,alimiter=limit=0.84:level=false:attack=2:release=60,aresample=48000', 'build/mix.wav'], check=True)
    gain += -11.6 - lufs('build/mix.wav')
