"""Mix for "The spear and the shield": the user's voiceover (audio/voiceover.mp3) + synthesized effects placed on the
animation's own times (timeline.json) + a period-flavoured music bed (oom-pah march, tense minor in the middle, circus waltz for Barnum,
triumphant major at the end), ducked under the voice. No samples. Usage: python3 make_audio.py -> audio/mix.wav (48 kHz stereo, -14 LUFS)
"""
import json, os, subprocess, sys, wave
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '../../.claude/skills/claude-3d-animated-shorts/upstream-2d/templates/audio'))
sys.path.insert(0, os.path.join(HERE, '../chicago-hotel-lift/tools'))
import sfx_gen as G
import sfxlib as S

TL = json.load(open(os.path.join(HERE, 'timeline.json'))); EV = TL['ev']; CUT = TL['cuts'] + [TL['dur']]
SR = 48000; DUR = TL['dur']; N = int(DUR * SR); r = np.random.default_rng(77)
vo, sfx, amb, mus = (np.zeros(N) for _ in range(4))
def rs(x, sr): return np.interp(np.arange(int(len(x) * SR / sr)) * sr / SR, np.arange(len(x)), x) if sr != SR else x
def S48(x): return rs(np.asarray(x, float), S.SR)
def mono(x): x = np.asarray(x, float); return x.mean(0) if x.ndim == 2 else x
def tt(d): return np.arange(int(d * SR)) / SR
def al(*a):
    n = min(len(x) for x in a); return [x[:n] for x in a]
def hump(x, p=1): x = np.asarray(x); return x * np.sin(np.linspace(0, np.pi, len(x))) ** p
def put(buf, t, x, g=1.0):
    i = int(t * SR); x = mono(x); j = min(len(buf), i + len(x))
    if j > i and i >= 0: buf[i:j] += g * x[:j - i]
def bed(a, b, x, g, fi=0.3, fo=0.4):
    x = mono(x)[:int((b - a) * SR)]; n = np.arange(len(x)); put(amb, a, x * np.minimum(1, np.minimum(n / (fi * SR), (len(x) - n) / (fo * SR))), g)

raw = os.path.join(HERE, 'audio/_vo.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(HERE, 'audio/voiceover.mp3'), '-ar', str(SR), '-ac', '1', raw], check=True)
with wave.open(raw) as w: x = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768
os.remove(raw); put(vo, 0, x); vo /= max(np.abs(vo).max(), 1e-6); vo *= 0.9

# ---- one-shots ----
def trumpet(d=1.1, f0=330):   # elephant trumpet: rising/falling buzzy glide with a rasp
    x = tt(d); f = f0 * (1 + 0.55 * np.sin(np.pi * np.minimum(1, x / d) ** 0.7) + 0.02 * np.sin(2 * np.pi * 24 * x)); ph = 2 * np.pi * np.cumsum(f) / SR
    s = (np.sign(np.sin(ph)) * 0.4 + np.sin(ph) * 0.5 + np.sin(2 * ph) * 0.3) * (0.7 + 0.3 * np.sign(np.sin(2 * np.pi * 38 * x))); e = np.minimum(1, x / 0.05) * np.minimum(1, (d - x) / 0.25)
    return S48(S.lp(np.interp(np.arange(int(d * S.SR)) * SR / S.SR, np.arange(len(s)), s * e), 3200)) * 0.8
def stomp(f=55, d=0.5):
    x = tt(d); a = np.sin(2 * np.pi * (f + 40 * np.exp(-x * 14)) * x) * np.exp(-x * 7); b = 0.3 * S48(S.lp(S.noise(d), 200)); a, b, x = al(a, b, x); return a + b * np.exp(-x * 14)
def whistle_up(d=0.6): x = tt(d); f = 500 + 2500 * (x / d) ** 1.5; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, x / 0.05) * 0.5 * (1 - 0.6 * x / d)
def boom(d=1.4):
    x = tt(d); a = np.sin(2 * np.pi * (70 - 30 * x) * x) * np.exp(-x * 3); b = S48(S.lp(S.noise(d), 600)); a, b, x = al(a, b, x); return a + b * np.exp(-x * 4) * 0.6
def crackle(d=1.2):
    x = tt(d); n = r.standard_normal(len(x)) * (r.random(len(x)) > 0.995); y = S48(S.hp(S.lp(np.interp(np.arange(int(d * S.SR)) * SR / S.SR, np.arange(len(n)), n * 30), 6000), 1500)); y, x = al(y, x); return y * np.exp(-x * 2.2)
def tick_stamp(): return stomp(95, 0.35) * 1.2
def womp(d=1.0):
    x = tt(d); f = np.where(x < 0.35, 233, np.where(x < 0.7, 220, 196 * (1 - 0.15 * (x - 0.7) / 0.3))); ph = 2 * np.pi * np.cumsum(f * (1 + 0.012 * np.sin(2 * np.pi * 6 * x))) / SR
    return (np.sign(np.sin(ph)) * 0.35 + np.sin(ph) * 0.5) * np.minimum(1, x / 0.03) * np.minimum(1, (d - x) / 0.15) * 0.7
def jingle(d=0.5): x = tt(d); return sum(np.sin(2 * np.pi * f * x) * np.exp(-x * 14) for f in (2800, 3700, 4900)) * 0.15
def fanfare(t0, notes, g=0.12):   # brass-ish: saw + pulse
    for k, (n, dd) in enumerate(notes):
        x = tt(dd); f = S.hz(n); s = (2 * ((f * x) % 1) - 1) * 0.5 + np.sin(2 * np.pi * f * x) * 0.5; put(mus, t0 + sum(a[1] for a in notes[:k]), S48(S.lp(np.interp(np.arange(int(dd * S.SR)) * SR / S.SR, np.arange(len(s)), s * np.minimum(1, x / 0.02) * np.minimum(1, (dd - x) / 0.06)), 2600)), g)
def thuds(a, b, period, g=0.3, f=55, off=0.0, jit=0.02):
    for t in np.arange(a + off, b, period): put(sfx, t + r.uniform(-jit, jit), stomp(f + r.uniform(-6, 6), 0.45), g * r.uniform(0.85, 1.1))


def anvil(f=1900): x = tt(0.9); return sum(a * np.sin(2 * np.pi * f * m * x) * np.exp(-x * k) for a, m, k in ((1, 1, 5), (0.6, 2.4, 8), (0.4, 3.9, 11))) * 0.6
def shing(d=0.8): x = tt(d); return (np.sin(2 * np.pi * (2600 + 900 * x) * x) * 0.4 + np.sin(2 * np.pi * 5200 * x) * 0.2) * np.exp(-x * 4) * np.minimum(1, x / 0.01)
def clang(): x = tt(1.4); return sum(a * np.sin(2 * np.pi * f * x) * np.exp(-x * k) for a, f, k in ((1, 520, 3), (0.7, 1310, 4), (0.5, 2090, 6), (0.3, 3200, 9))) * 0.7
def tick(): x = tt(0.03); return np.sin(2 * np.pi * 2400 * x) * np.exp(-x * 220)
def drum(f=80): x = tt(0.4); return np.sin(2 * np.pi * (f + 40 * np.exp(-x * 20)) * x) * np.exp(-x * 9)

# ---- ambience: forge crackle indoors, wind + birds outside, crickets at night ----
FORGE = [(0, 6.2), (39.35, 42.1)]; FIELD = [(6.2, 23.95), (34.25, 39.35)]; NIGHT = [(23.95, 34.25)]
for a, b in FORGE: bed(a, b, S48(S.lp(S.noise(b - a + 0.5), 900)), 0.05)
for a, b in FIELD: bed(a, b, S48(S.wind(b - a + 0.5)), 0.06)
for a, b in FIELD:
    for t in np.arange(a + 0.3, b, 1.3): put(amb, t + r.uniform(0, .4), S48(S.chirp()), 0.04)
for a, b in NIGHT: put(amb, a, mono(G.crickets(b - a, r, 3)) * 0.05, 1.0)
bed(44.8, DUR, S48(S.wind(DUR - 44.8 + 0.5)), 0.05)
# ---- 1-3 the smithy ----
for t in EV['hits']: put(sfx, t, anvil(), 0.3); put(sfx, t, stomp(140, 0.2), 0.15)
put(sfx, EV['show'] + 0.25, shing(), 0.22); put(sfx, EV['handR'], S48(S.wood_knock(220)), 0.1); put(sfx, EV['handB'], clang() * 0.5, 0.12); put(sfx, 5.3, G.whoosh(0.3, r, peak=0.1, f_lo=900, f_hi=3000), 0.06)
# ---- 4 a hundred years of war: boulders, impacts, distant war drums ----
for t in (6.4, 7.0, 7.7, 8.3): put(sfx, t, G.whoosh(0.6, r, peak=0.4, f_lo=200, f_hi=1200, width=0.9), 0.14); put(sfx, t + 0.55, stomp(45, 0.8), 0.25)
put(sfx, 7.35, G.whoosh(0.4, r, peak=0.2, f_lo=500, f_hi=3000), 0.14)
# ---- 5 the weapons are raised ----
put(sfx, EV['raiseR'] + 0.3, shing(), 0.2); put(sfx, EV['raiseB'] + 0.3, clang() * 0.6, 0.16)
# ---- 6-7 the armies march ----
for t in np.arange(11.9, 14.3, 0.32): put(sfx, t, drum(70), 0.18); put(sfx, t + 0.02, mono(G.rattle(0.25, r, density=40)) * 0.3, 0.6)
put(sfx, 14.3, S48(S.swell(1.0)), 0.06)
# ---- 8 nobody moved: near-silence, one gust ----
put(sfx, 17.6, mono(G.breeze(1.6, r, 1.0)) * 0.5, 0.5)
# ---- 9 a week: time-lapse ticks, yawns, then a pin-drop on the metal ----
for t in np.arange(19.3, 21.5, 0.32): put(sfx, t, tick(), 0.08); put(sfx, t + 0.16, G.whoosh(0.15, r, peak=0.05, f_lo=1500, f_hi=4000), 0.03)
put(sfx, 22.1, shing(0.5), 0.08)
# ---- 10-12 night: footsteps of the messengers, the knock, whispers, the answer ----
for t in np.arange(25.35, 27.2, 0.19): put(sfx, t + r.uniform(0, .03), S48(S.footstep(False)), 0.1)
for i in range(2): put(sfx, 27.5 + 0.9 * i, hump(S48(S.hp(S.noise(0.5), 2500))), 0.06)
put(sfx, EV['answer'], G.whoosh(0.25, r, peak=0.08, f_lo=900, f_hi=2500), 0.05); put(sfx, 33.7, G.whoosh(0.2, r, peak=0.08, f_lo=1500, f_hi=4000), 0.05)
# ---- 13 the paradox: slow-motion rumble, the impact ----
L = EV['impact'] - 34.3; x = tt(L); put(sfx, 34.3, np.sin(2 * np.pi * np.cumsum(50 + 60 * (x / L) ** 2) / SR) * (x / L) * 0.5, 0.2)
put(sfx, EV['impact'], clang(), 0.4); put(sfx, EV['impact'], stomp(60, 0.6), 0.3)
# ---- 14 plain old iron: dull hammering; the kings sweat ----
for t in (39.7, 40.15, 40.6): put(sfx, t, anvil(900) * 0.7, 0.24)
put(sfx, 42.2, S48(S.thud(0.4, 70)), 0.06); put(sfx, 43.5, S48(S.thud(0.4, 70)), 0.06)
# ---- 15 the end: a coin toss ----
for t in (44.9, 45.8): put(sfx, t, mono(G.clink(r, f0=3800)), 0.12)

# ---- music: a little lute-and-drone tune in D dorian; tense during the stand-off; bright again at the end ----
bpm = 96; beat = 60 / bpm
TUNE = [62, 64, 65, 67, 69, 67, 65, 64, 62, 60, 62, 64, 65, 64, 62, 57]
t0, i = 0.0, 0
while t0 < DUR:
    tense = 17.3 <= t0 < 23.95 or 34.25 <= t0 < 39.35; night = 23.95 <= t0 < 34.25
    if not tense: put(mus, t0, S48(S.note(S.hz(TUNE[i % 16] + (12 if not night else 0)), beat * 0.9, 'pluck')), 0.045 if not night else 0.03)
    if i % 4 == 0: put(mus, t0, S48(S.note(S.hz(38 if not tense else 37), beat * 4.2, 'pad')), 0.05 if not tense else 0.07)
    if tense and i % 2 == 0: put(mus, t0, drum(55), 0.05)
    t0 += beat; i += 1
fo = int(1.4 * SR); mus[-fo:] *= np.linspace(1, 0, fo); amb[-fo:] *= np.linspace(1, 0.3, fo)

envv = np.convolve(np.abs(vo), np.ones(int(0.25 * SR)) / int(0.25 * SR), 'same'); duck = 1 - 0.6 * np.clip(envv / 0.05, 0, 1)
BG_SFX, BG_AMB, BG_MUS = 0.42, 0.36, 0.3     # background kept low under the voice (owner, 2026-11-28)
mix = vo + BG_SFX * sfx * (0.6 + 0.4 * duck) + BG_AMB * amb * (0.7 + 0.3 * duck) + BG_MUS * mus * duck
rms = lambda x: float(np.sqrt(np.mean(x ** 2)) + 1e-12); print('voice vs background (dB):', round(20 * np.log10(rms(vo) / rms(mix - vo)), 1))
mix /= max(np.abs(mix).max() / 0.95, 1)
tmp = os.path.join(HERE, 'audio/_mix.wav')
with wave.open(tmp, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), '-ac', '2', os.path.join(HERE, 'audio/mix.wav')], check=True)
os.remove(tmp); print('audio/mix.wav', DUR)
