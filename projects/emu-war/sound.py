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
def tone(f, d, k=6): t = T(d); return np.sin(2 * np.pi * f * t) * np.exp(-t * k) * np.minimum(1, t * 300)
def sweep(f0, f1, d): t = T(d); return np.sin(2 * np.pi * (f0 * t + (f1 - f0) * t * t / (2 * d))) * np.sin(np.pi * t / d) ** .5
def shotg(): t = T(.16); return bp(rg.standard_normal(len(t)), 250, 5200) * np.exp(-t * 38) + np.sin(2 * np.pi * (90 * t - 120 * t * t)) * np.exp(-t * 26) * .9
def clank(f=900): return sum(a * tone(f * m, .3, k) for m, a, k in [(1, .7, 22), (1.51, .6, 28), (2.76, .4, 34), (4.1, .25, 40)]) + np.pad(bp(rg.standard_normal(int(.03 * SR)), 1500, 8000), (0, int(.3 * SR) - int(.03 * SR))) * .6
def boom_emu(): t = T(.34); return np.sin(2 * np.pi * (74 * t - 22 * t * t)) * np.sin(np.pi * t / .34) ** 1.2  # emus really do make a low drumming call
def boing(): t = T(.45); return np.sin(2 * np.pi * (190 * t + 9 * np.sin(2 * np.pi * 13 * t) + 170 * t * t)) * np.exp(-t * 6)
def blip(f): return tone(f, .1, 34)
def at(i, w, n=0):
    k = [x for x in line[i]['words'] if x[0].lower().strip(".,?!'") == w][n]; return k[1]
def stampede(a, b, g):
    for k in range(int((b - a) * 26)): put(sfx, step(), a + k / 26 + rg.uniform(-.015, .015), g * rg.uniform(.4, 1) * min(1, (k + 3) / 10), rg.uniform(-.7, .7))
def bed(a, b, lo, hi, g):
    n = int((b - a) * SR); x = bp(rg.standard_normal(n), lo, hi); f = int(.12 * SR); w = np.ones(n); w[:f] = np.linspace(0, 1, f); w[-f:] = np.linspace(1, 0, f); put(sfx, x * w, a, g)
def engine(a, b, f, g):
    t = T(b - a); r = 1 + .06 * np.sin(2 * np.pi * 1.1 * t); p = 2 * np.pi * np.cumsum(f * r) / SR; x = np.sign(np.sin(p)) * .4 + np.sin(p * 2) * .5 + .3 * np.sin(p * .5); w = np.minimum(1, np.minimum(t, (b - a) - t) * 7); put(sfx, lp(x, 420) * w * (.75 + .25 * np.sin(p * .5)), a, g)
for i, t in enumerate(S[1:]): put(sfx, whoosh(.36 + .1 * (i % 3), 260, 2600 + 500 * (i % 4)), t - .2, .14, [-.4, .4][i % 2])
bed(0, S[32], 160, 620, .03)                                   # outback wind
for t in (.75, 1.35): put(sfx, boom_emu(), t, .34)
put(sfx, blip(520), S[1] + .42, .18); put(sfx, blip(700), S[1] + .55, .18)
stampede(S[2], S[3], .3); stampede(S[3], S[4], .34); bed(S[3], S[4], 60, 200, .1); stampede(S[4], S[5], .2)
for k in range(5): put(sfx, bp(rg.standard_normal(int(.05 * SR)), 1500, 7000) * np.exp(-T(.05) * 60), S[5] + .55 + k * .11, .3)   # munching
put(sfx, tone(1320, .5, 7), S[7] + .75, .12); engine(S[8] - .1, S[8] + .95, 46, .16); put(sfx, clank(500), S[8] + .9, .16)
put(sfx, clank(700), S[9] + .1, .3, -.3); put(sfx, clank(620), S[9] + .42, .3, .3)
for k in range(26): put(sfx, tone(rg.uniform(2600, 5200), .22, 26), S[10] + .1 + k * .055, .075, rg.uniform(-.6, .6))
put(sfx, clank(1100), S[12] + .15, .25, -.3); put(sfx, clank(1000), S[12] + .27, .22, .3); put(sfx, blip(880), S[12] + .42, .16)
for k in range(5): put(sfx, blip([420, 560, 470, 610, 500][k]), S[13] + .08 + k * .12, .15, [-.4, .4][k % 2])  # emu gossip
put(sfx, boom(1.2), Q['split'], .16); stampede(Q['split'], S[16], .42); 
for k in range(6): put(sfx, whoosh(.22, 500, 4000), S[15] + k * .3, .13, [-.8, .8][k % 2])
for k in range(9): put(sfx, lp(rg.standard_normal(int(.08 * SR)), 2600) * np.exp(-T(.08) * 40), S[16] + .3 + k * .17, .07)
for k in range(4): put(sfx, boom_emu(), S[17] + .1 + k * .33, .26, [-.3, .3][k % 2])
stampede(S[17], S[18], .16); put(sfx, blip(640), S[18] + .75, .13)
k = 0; t = Q['fire']
while t < Q['jam'] - .12: put(sfx, shotg(), t, .5, rg.uniform(-.15, .15)); put(sfx, tone(rg.uniform(3000, 4800), .2, 28), t + .05, .05, .4); t += .085
put(sfx, clank(420), Q['jam'] - .08, .5); put(sfx, clank(760), Q['jam'] + .22, .28); put(sfx, clank(760), Q['jam'] + .42, .28); put(sfx, boing(), S[21] + .02, .3)
put(sfx, blip(330), S[21] + .72, .15); put(sfx, blip(300), S[21] + .84, .14)
engine(S[22], S[23], 62, .17); engine(S[23], S[24], 68, .17); engine(S[24], S[26], 58, .17); stampede(S[23], S[24], .28); put(sfx, whoosh(.9, 300, 3000), S[23] + .3, .3, .6); put(sfx, sweep(500, 1050, .22), S[23] + .75, .06, .5)
t = S[24] + .1; n = 0
while t < S[26] - .1: put(sfx, boing(), t, .16 if n % 2 else .1, [-.3, .3][n % 2]); put(sfx, clank(rg.uniform(260, 420)), t + .02, .2); put(sfx, lp(rg.standard_normal(int(.12 * SR)), 260) * np.exp(-T(.12) * 24), t, 1.0); t += .42 if n < 4 else .35; n += 1
engine(S[27], S[28], 34, .22)
for k in range(13): put(sfx, sweep(rg.uniform(2600, 3600), rg.uniform(900, 1500), .16), S[27] + .1 + k * .16, .06, rg.uniform(-.7, .7)); put(sfx, clank(rg.uniform(1500, 2400)), S[27] + .1 + k * .16, .12, rg.uniform(-.6, .6))
for k in range(6): put(sfx, step(), S[28] + .15 + k * .42, .3)
put(sfx, boom_emu(), S[28] + 1.5, .3); 
for k in range(3): put(sfx, sweep(260, 620, .16), S[29] + .1 + k * .12, .09, [-.4, 0, .4][k])
for k in range(7): put(sfx, blip(900 if k % 2 else 760), S[30] + k * (S[31] - S[30]) / 7, .13)
stampede(S[31], S[32], .2); 
for k in range(3): put(sfx, boom_emu(), S[31] + .2 + k * .4, .28)
bed(S[32], S[34] + .2, 220, 900, .05); put(sfx, clank(240), S[32] + .22, .4); put(sfx, clank(240), S[32] + .5, .4)
put(sfx, bell(1760, 1.2), S[33] + (S[34] - S[33]) * .4, .2); put(sfx, shimmer(.6, 10), S[34] + .45, .09)
put(sfx, shimmer(1.3, 22), S[35], .2); put(sfx, boom(1.0), S[35], .14)
for k in range(60): put(sfx, bp(rg.standard_normal(int(.018 * SR)), 900, 5000) * np.hanning(int(.018 * SR)), S[35] + rg.random() * 1.45, .28, rg.uniform(-.8, .8))   # applause
bed(S[36], DUR - .3, 200, 700, .02); put(sfx, shimmer(1.5, 18), S[37] + .5, .13)
put(sfx, blip(520), Q['wink'] - .05, .2); put(sfx, bell(2093, 1.4), Q['wink'] + .38, .34); put(sfx, blip(392), Q['wink'] + 1.02, .2); put(sfx, boom_emu(), Q['wink'] + 1.45, .5)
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
