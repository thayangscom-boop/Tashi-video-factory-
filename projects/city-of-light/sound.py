"""Original score, effects and final mix. All synthesised; cues come from the shot list."""
import json, wave, subprocess, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
SR = 48000; Q = json.load(open('build/cues.json')); DUR = Q['DUR']; N = int(DUR * SR); rg = np.random.default_rng(5); TM = json.loads(open('timing.js').read().split('=', 1)[1].rstrip(';\n '))
S = Q['SHOTS']; line = {l['id']: l for l in TM['lines']}
sfx = np.zeros((N + SR * 4, 2)); mus = np.zeros((N + SR * 4, 2))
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
# score: celesta, warm strings, soft bass; tension in the tower, silence before the fade, full bloom at the end
B = 60 / 84; ch = {'Dm': [50, 57, 62, 65], 'Bb': [46, 58, 62, 65], 'F': [53, 57, 60, 65], 'C': [48, 55, 60, 64], 'Gm': [43, 58, 62, 67], 'A': [45, 57, 61, 64], 'D': [50, 57, 62, 66], 'G': [43, 59, 62, 67], 'Bm': [47, 59, 62, 66], 'AA': [45, 57, 61, 64]}; hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def pad(f, d, br=1400):
    t = T(d + .9); x = np.zeros((len(t)))
    for det in (-.0035, 0, .004): p = f * (1 + det) * t + .004 * np.sin(2 * np.pi * 5 * t) + rg.random(); x += 2 * (p % 1) - 1
    return lp(lp(x, br), br * 1.6) * np.minimum(1, t / .5) * np.minimum(1, np.maximum(0, (d + .9 - t) / .9))
def seq(a, b, cs, g, arp=1, bar=4, br=1400):
    t, k = a, 0
    while t < b - .1:
        d = min(bar * B, b - t); c = ch[cs[k % len(cs)]]
        for j, m in enumerate(c): put(mus, pad(hz(m), d, br), t, .05 * g, (j - 1.5) * .4)
        tt = T(d); put(mus, np.sin(2 * np.pi * hz(c[0] - 12) * tt) * np.exp(-tt * .9) * np.minimum(1, tt * 60), t, .16 * g)
        if arp:
            for n in range(int(d / (B / 2))): put(mus, bell(hz(c[1 + [0, 1, 2, 1, 2, 0, 2, 1][n % 8]] + 12 + 12 * (n % 4 == 3)), 1.2), t + n * B / 2, .075 * g * arp, .35 * (-1) ** n)
        t += bar * B; k += 1
bu, go, sh, al, en = Q['burst'], line['gone']['s'], line['share']['s'], line['alone']['s'], line['end']['s']
seq(0, line['baron']['s'], ['Dm', 'Bb', 'F'], .9); seq(line['baron']['s'], line['follow']['s'], ['Gm', 'Dm', 'Bb', 'F'], 1); seq(line['follow']['s'], line['jar']['s'], ['Dm', 'Bb'], 1.15, 1.3, 2); seq(line['jar']['s'], line['truth']['s'], ['Bb', 'F', 'Gm', 'Dm'], 1); seq(line['truth']['s'], Q['hit'], ['Gm', 'Dm', 'A'], 1.1, .4, 4, 900)
seq(bu, go - .1, ['D', 'G'], 1.7, 1.5, 2, 2600); seq(go + .1, sh, ['Bm', 'G'], .6, .5, 4, 700); seq(sh, al - .1, ['G', 'D', 'AA'], 1.2, 1.1, 3, 1800); seq(al, line['give']['s'], ['Bm'], .7, .3, 6, 700); seq(line['give']['s'], en, ['G'], 1, 1, 4, 1500); seq(en, DUR - 1.2, ['D', 'Bm', 'G', 'D'], 1.4, 1.3, 3, 2300)
ir = rg.standard_normal((int(2.2 * SR), 2)) * np.exp(-np.arange(int(2.2 * SR)) / SR * 3.1)[:, None]; ir /= np.sqrt((ir ** 2).sum(0))
rev = lambda x, w: x + w * np.stack([fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in (0, 1)], 1)
mus, sfx = rev(mus, .45)[:N], rev(sfx, .2)[:N]
w = wave.open('build/voice.wav'); vr = w.getframerate(); v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
if w.getnchannels() == 2: v = v.reshape(-1, 2).mean(1)
g = np.gcd(SR, vr); v = resample_poly(v, SR // g, vr // g); v = np.pad(v, (0, max(0, N - len(v))))[:N]; v = sosfilt(butter(2, 75, 'high', fs=SR, output='sos'), v)
env = np.sqrt(np.maximum(0, lp(v ** 2, 3))); act = np.clip(env / .05, 0, 1); rms = lambda x, m=None: np.sqrt((x[m] ** 2).mean() if m is not None else (x ** 2).mean())
v *= .11 / rms(v, env > .03); mus *= .040 / rms(mus); mix = v[:, None] + mus * (1 - .5 * act)[:, None] + sfx * .62 * (1 - .35 * act)[:, None]
f = np.ones(N); k = int(1.2 * SR); f[-k:] = np.linspace(1, 0, k) ** 1.3; mix *= f[:, None]; print('peak', np.abs(mix).max().round(2), 'voice/music dB', round(20 * np.log10(rms(v, env > .03) / rms((mus * (1 - .5 * act)[:, None]).mean(1), env > .03)), 1))
o = wave.open('build/mix_raw.wav', 'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(mix * .5, -1, 1) * 32767).astype(np.int16).tobytes()); o.close()
m = json.loads('{' + subprocess.run('ffmpeg -hide_banner -i build/mix_raw.wav -af loudnorm=print_format=json -f null -'.split(), capture_output=True, text=True).stderr.split('{')[-1].split('}')[0] + '}'); gain = -14 - float(m['input_i'])
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', 'build/mix_raw.wav', '-af', f'volume={gain}dB,aresample=192000,alimiter=limit=0.84:level=false:attack=2:release=60,aresample=48000', 'build/mix.wav'], check=True)
