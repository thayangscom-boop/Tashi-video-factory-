"""Mix for "Why 21 elephants crossed the Brooklyn Bridge": the user's voiceover (audio/voiceover.mp3) + synthesized effects placed on the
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
SR = 48000; DUR = TL['dur']; N = int(DUR * SR); r = np.random.default_rng(1884)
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

# ---- ambience ----
for a, b in [(0, CUT[2]), (CUT[16], CUT[18]), (CUT[4], CUT[5])]: bed(a, b, S48(S.wind(b - a + 0.5)), 0.05)
for a, b in [(CUT[2], CUT[4]), (CUT[5], CUT[11]), (CUT[16], CUT[24])]: bed(a, b, S48(S.murmur(b - a + 0.5)), 0.05)
bed(CUT[4], CUT[5], S48(S.lapping(CUT[5] - CUT[4] + 0.5)), 0.04); bed(CUT[16], DUR, S48(S.lapping(DUR - CUT[16] + 0.5)), 0.05)
for t in np.arange(CUT[10] + 0.4, CUT[11], 0.9): put(amb, t + r.uniform(0, .3), S48(S.chirp()), 0.05)
for t in np.arange(CUT[16] + 0.5, CUT[18], 1.1): put(amb, t + r.uniform(0, .3), S48(S.gull()), 0.035)
put(amb, CUT[24], mono(G.crickets(DUR - CUT[24], r, 3)) * 0.008 * 6, 1.0)

# ---- 1-2 hook: heavy steps, the trumpet, the line of elephants ----
thuds(0.25, 2.0, 0.5, 0.45, 50); put(sfx, 0.0, G.creak(2.0, r, rate0=50, rate1=35), 0.12); put(sfx, 1.15, trumpet(0.9, 300), 0.14)
thuds(2.0, 6.0, 0.55, 0.22, 48); put(sfx, 2.6, S48(S.swell(2.0)), 0.07)
for k, t in enumerate(np.linspace(2.78, 4.3, 8)): put(sfx, t, S48(S.click()), 0.07)
# ---- 3-4 parade / safety test ----
for t in np.arange(6.1, 7.4, 0.2): put(sfx, t + r.uniform(0, .05), S48(S.clap()), 0.04)
put(sfx, 6.2, mono(G.applause(1.4, r, 40)), 0.08); put(sfx, 6.0, G.whoosh(0.3, r, peak=0.1, f_lo=1500, f_hi=4000), 0.06)
for t in np.arange(7.6, 8.8, 0.13): put(sfx, t + r.uniform(0, .04), S48(S.click()), 0.05)           # pencil on the clipboard
put(sfx, 8.9, tick_stamp(), 0.3); put(sfx, 8.4, trumpet(0.5, 360), 0.07)
# ---- 5 fireworks ----
for t in [9.7, 10.3, 10.9, 11.5, 12.2, 12.8, 13.2]: put(sfx, t - 0.55, whistle_up(0.55), 0.12); put(sfx, t, boom(1.2), 0.3); put(sfx, t + 0.05, crackle(1.1), 0.2)
put(sfx, 9.6, mono(G.applause(3.8, r, 50)), 0.05)
# ---- 6-8 distrust, rumor, shout ----
thuds(14.1, 15.2, 0.7, 0.04, 90); put(sfx, 15.2, S48(S.footstep(False)), 0.05)
for i in range(5): put(sfx, 16.9 + 0.85 * i, hump(S48(S.hp(S.noise(0.45), 2500))), 0.07)                    # whispers
put(sfx, EV['shout'] - 0.3, S48(S.swell(1.0)), 0.1)
# ---- 9-10 scream, stampede ----
put(sfx, EV['scream'] - 0.05, G.whoosh(0.2, r, peak=0.06, f_lo=2500, f_hi=6000), 0.06)
for t in np.arange(24.8, 27.5, 0.17): put(sfx, t + r.uniform(0, .04), S48(S.footstep(False)), 0.16 * (1.0 - 0.3 * (t - 24.8) / 2.7))
put(sfx, 24.9, mono(G.babble(2.8, r, 140, 1.0)), 0.12); put(sfx, 25.3, mono(G.babble(2.4, r, 210, 1.15)), 0.1); put(sfx, 26.0, mono(G.babble(1.6, r, 120, 1.0)), 0.1)
put(sfx, 27.55, S48(S.thud(0.4, 60)), 0.2); put(sfx, 27.6, mono(G.breeze(0.9, r, 1.0)) * 0.3, 0.3)
# ---- 11 the bridge never moved: stillness ----
put(sfx, 28.5, G.creak(3.0, r, rate0=30, rate1=22), 0.04)
# ---- 12 fear ----
for t in np.arange(32.0, 34.8, 0.5): put(sfx, t + r.uniform(0, .1), S48(S.footstep(False)), 0.07)
put(sfx, 33.5, S48(S.bell()), 0.03)
# ---- 13-14 Barnum, the offer ----
put(sfx, 35.2, G.whoosh(0.4, r, peak=0.1, f_lo=900, f_hi=3000), 0.1); put(sfx, 36.4, mono(G.applause(1.2, r, 20)), 0.05); put(sfx, EV.get('trumpet', 38.5), trumpet(1.3, 310), 0.22)
# ---- 15-16 NO / YES ----
put(sfx, EV['noStamp'], tick_stamp(), 0.38); put(sfx, EV['noStamp'] + 0.1, womp(1.0), 0.16)
put(sfx, EV['yesStamp'], tick_stamp(), 0.38); put(sfx, EV['yesStamp'] + 0.1, mono(G.applause(1.6, r, 45)), 0.1)
for t in np.linspace(EV['yesStamp'] + 0.1, EV['yesStamp'] + 0.6, 5): put(sfx, t, S48(S.clap()), 0.05)
# ---- 17-18 evening, cheering shore ----
put(sfx, 46.3, mono(G.applause(2.0, r, 50)), 0.11)
for i in range(5): put(sfx, 46.4 + 0.3 * i, mono(G.hurrah(r, r.uniform(110, 230), r.uniform(1.0, 1.18))), 0.07)
# ---- 19-20 procession, camels ----
for i in range(5):
    for t in np.arange(48.2 + 0.08 * i, 54.4, 0.5): put(sfx, t + r.uniform(-0.02, 0.02), stomp(50 + 4 * i, 0.5), 0.2)
for t in np.arange(52.0, 54.4, 0.35): put(sfx, t + r.uniform(0, .05), jingle(0.4), 0.08); put(sfx, t + 0.17, S48(S.footstep(True)), 0.1)
put(sfx, 49.0, S48(S.whistle(0.3)), 0.07); put(sfx, 50.4, mono(G.applause(2.5, r, 40)), 0.07); put(sfx, 51.0, trumpet(0.9, 340), 0.1)
# ---- 21 the bridge held, every step ----
for t in np.arange(54.9, 56.3, 0.5): put(sfx, t, stomp(46, 0.6), 0.45); put(sfx, t + 0.02, G.creak(0.3, r, rate0=90, rate1=60), 0.05)
put(sfx, 56.3, S48(S.bell()), 0.2)
# ---- 22-24 crossing, circus stunt, proof ----
put(sfx, 57.0, mono(G.applause(2.8, r, 55)), 0.12)
for t in np.arange(57.1, 59.7, 0.24): put(sfx, t + r.uniform(0, .05), S48(S.footstep(True)), 0.09)
for i in range(4): put(sfx, 57.3 + 0.6 * i, mono(G.hurrah(r, r.uniform(110, 230), r.uniform(1.0, 1.18))), 0.06)
put(sfx, 60.0, trumpet(1.0, 320), 0.2); put(sfx, 59.9, S48(S.swell(1.2)), 0.08)
put(sfx, 61.6, S48(S.bell()), 0.18); put(sfx, 62.3, stomp(45, 0.7), 0.25)
# cards
for t in (0.3, 8.0, 9.7, 12.0, 14.0, 16.5, 24.8, 30.0, 35.9, 44.4, 46.5, 57.3, 59.9, 64.5): put(sfx, t, G.whoosh(0.25, r, peak=0.08, f_lo=1200, f_hi=3600, width=0.5), 0.06)

# ---- music ----
bpm = 104; beat = 60 / bpm; bar = 3 * beat if False else 2 * beat
MAJ = [[53, 57, 60], [50, 53, 57], [58, 62, 65], [48, 52, 55]]    # F, Dm, Bb, C
MIN = [[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52]]    # Dm, Bb, Gm, A
def section(t):
    if t < CUT[2]: return 'maj'
    if CUT[2] <= t < CUT[4]: return 'march'
    if CUT[4] <= t < CUT[5]: return 'night'
    if CUT[5] <= t < CUT[12]: return 'min'
    if CUT[12] <= t < CUT[16]: return 'circus'
    return 'maj'
t0, i = 0.0, 0
while t0 < DUR:
    sec = section(t0); ch = (MIN if sec in ('min',) else MAJ)[(i // 2) % 4]; d = min(beat, DUR - t0) + 0.2
    if sec in ('maj', 'march', 'circus', 'night'):   # oom-pah
        bass = ch[0] - 12 + (7 if i % 2 else 0)
        put(mus, t0, S48(S.note(S.hz(bass), beat * 0.8, 'pluck')), 0.07 if sec != 'night' else 0.04)
        if i % 2: [put(mus, t0, S48(S.note(S.hz(n), beat * 0.5, 'pluck')), 0.028) for n in ch]
        if sec == 'circus':   # jaunty calliope top line
            put(mus, t0 + beat * 0.5, S48(S.note(S.hz(ch[(i * 2) % 3] + 24), 0.25, 'pluck')), 0.05)
    elif sec == 'min':   # tense: low pulse + held minor chord
        if i % 2 == 0: put(mus, t0, S48(S.note(S.hz(ch[0] - 12), beat * 2, 'pad')), 0.06); [put(mus, t0, S48(S.note(S.hz(n), beat * 2.2, 'pad')), 0.022) for n in ch]
        if i % 2 == 1: put(mus, t0, stomp(48, 0.25), 0.05)
    t0 += beat; i += 1
fanfare(CUT[16] - 0.05, [(65, 0.18), (69, 0.18), (72, 0.5)], 0.1); fanfare(CUT[23] - 0.1, [(60, 0.3), (65, 0.3), (69, 0.3), (72, 1.2)], 0.12)
fo = int(1.6 * SR); mus[-fo:] *= np.linspace(1, 0, fo); amb[-fo:] *= np.linspace(1, 0.3, fo)
s0, s1 = int(28.4 * SR), int(31.6 * SR); mus[s0:s1] *= 0.25                                    # quiet for "never moved an inch"

envv = np.convolve(np.abs(vo), np.ones(int(0.25 * SR)) / int(0.25 * SR), 'same'); duck = 1 - 0.6 * np.clip(envv / 0.05, 0, 1)
# background kept low under the voice (owner 2026-11-28: "make low background sound")
BG_SFX, BG_AMB, BG_MUS = 0.42, 0.36, 0.3
mix = vo + BG_SFX * sfx * (0.6 + 0.4 * duck) + BG_AMB * amb * (0.7 + 0.3 * duck) + BG_MUS * mus * duck
rms = lambda x: float(np.sqrt(np.mean(x ** 2)) + 1e-12); print('voice vs background (dB):', round(20 * np.log10(rms(vo) / rms(mix - vo)), 1))
mix /= max(np.abs(mix).max() / 0.95, 1)
tmp = os.path.join(HERE, 'audio/_mix.wav')
with wave.open(tmp, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), '-ac', '2', os.path.join(HERE, 'audio/mix.wav')], check=True)
os.remove(tmp); print('audio/mix.wav', DUR)
