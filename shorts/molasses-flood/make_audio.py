"""Mix for "The Wave That Drowned Boston in Molasses": the owner's voiceover + synthesized effects placed on the animation's own times + a small music bed,
all kept ~10 dB under the voice. No samples. Usage: python3 make_audio.py -> audio/mix.wav (48 kHz stereo, -14 LUFS)."""
import os, subprocess, sys, wave
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '../../.claude/skills/claude-3d-animated-shorts/upstream-2d/templates/audio'))
sys.path.insert(0, os.path.join(HERE, '../chicago-hotel-lift/tools'))
import sfx_gen as G
import sfxlib as S
SR = 48000; DUR = 54.44; N = int(DUR * SR); r = np.random.default_rng(1919)
vo, sfx, amb, mus = (np.zeros(N) for _ in range(4))
def rs(x, sr): return np.interp(np.arange(int(len(x) * SR / sr)) * sr / SR, np.arange(len(x)), x) if sr != SR else x
def S48(x): return rs(np.asarray(x, float), S.SR)
def mono(x): x = np.asarray(x, float); return x.mean(0) if x.ndim == 2 else x
def tt(d): return np.arange(int(d * SR)) / SR
def al(*a):
    n = min(len(x) for x in a); return [x[:n] for x in a]
def put(buf, t, x, g=1.0):
    i = int(t * SR); x = mono(x); j = min(len(buf), i + len(x))
    if j > i and i >= 0: buf[i:j] += g * x[:j - i]
def bed(a, b, x, g, fi=0.4, fo=0.5):
    x = mono(x)[:int((b - a) * SR)]; n = np.arange(len(x)); put(amb, a, x * np.minimum(1, np.minimum(n / (fi * SR), (len(x) - n) / (fo * SR))), g)
def tone(f, d, a=0.01, rel=0.2, g=1.0): x = tt(d); return np.sin(2 * np.pi * f * x) * np.minimum(1, x / a) * np.exp(-x / rel) * g
def thump(f=70, d=0.4): x = tt(d); return np.sin(2 * np.pi * (f + 50 * np.exp(-x * 20)) * x) * np.exp(-x * 8)
def swell(a, b, lo, g, f0=60, f1=200):
    d = b - a; n = S48(S.lp(S.noise(d), lo)); e = np.sin(np.pi * np.linspace(0, 1, len(n))) ** 0.6 * np.minimum(1, np.linspace(0, 2, len(n))); put(sfx, a, n * e, g)
def glop(): x = tt(0.35); return np.sin(2 * np.pi * (180 + 160 * np.exp(-x * 12)) * x) * np.exp(-x * 11) * 0.8
def vox(f, d): x = tt(d); return (np.sin(2 * np.pi * f * x * (1 + 0.04 * np.sin(2 * np.pi * 5 * x))) + 0.4 * np.sin(2 * np.pi * 2.1 * f * x)) * np.sin(np.pi * x / d) * 0.4
raw = os.path.join(HERE, 'audio/_vo.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(HERE, 'audio/voiceover.mp3'), '-ar', str(SR), '-ac', '1', raw], check=True)
with wave.open(raw) as w: x = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768
os.remove(raw); put(vo, 0, x); vo /= max(np.abs(vo).max(), 1e-6); vo *= 0.9
# ---- ambience: winter city, murmur, wind; the El train rumbles by ----
bed(0, 17.0, S48(S.wind(DUR)), 0.07); bed(0, 17.0, S48(S.murmur(17.5)), 0.05); bed(34.2, DUR, S48(S.wind(DUR - 34 + 0.5)), 0.08)
for t in np.arange(0.5, 16.5, 1.3): put(amb, t + r.uniform(0, .5), S48(S.cart(0.6)), 0.03)                        # carts and hooves
x = tt(3.0); put(sfx, 6.3, S48(S.lp(S.noise(3.0), 220)) * np.sin(np.pi * x / 3.0)[:len(S48(S.lp(S.noise(3.0), 220)))], 0.2)  # the elevated train
for t in np.arange(6.5, 9.2, 0.32): put(sfx, t, S48(S.clank(160)), 0.04)
# ---- 1: the date board flips ----
for t in (1.3, 1.42, 1.54): put(sfx, t, S48(S.click()), 0.16)
put(sfx, 1.58, S48(S.thud(0.2, 220)), 0.1)
# ---- 3-17: the tank, an old iron groan growing; drips; the ruler; rivets ----
put(sfx, 3.2, G.creak(3.0, r, rate0=32, rate1=24), 0.14)
for t in np.arange(3.5, 17.0, 0.55): put(sfx, t + r.uniform(0, .2), tone(r.uniform(900, 1500), 0.3, 0.003, 0.05, 0.6), 0.03 + 0.05 * (t - 3.5) / 13.5)   # drips
for t in np.arange(12.2, 17.0, 1.15): put(sfx, t, G.creak(1.0, r, rate0=60, rate1=40), 0.1 + 0.08 * (t - 12) / 5)
for t in (14.7, 15.4, 16.0, 16.5): put(sfx, t, tone(880 + 90 * (t - 14.7), 0.4, 0.003, 0.14, 0.8), 0.05)
for t in np.arange(16.35, 17.0, 0.08): put(sfx, t, S48(S.clank(r.uniform(900, 2200))) * 0.3, 0.1)                    # rivets popping
# ---- 17: the burst, then the molasses roars out ----
put(sfx, 16.98, thump(48, 1.5), 0.7); put(sfx, 17.0, G.whoosh(0.8, r, peak=0.5, f_lo=100, f_hi=1500, width=1.0), 0.3); put(sfx, 17.0, S48(S.clank(260)) * 0.8, 0.3); put(sfx, 17.05, mono(G.timber_tear(r, 0.9)), 0.2)
swell(17.1, 22.5, 260, 0.5); put(sfx, 17.2, mono(G.babble(3.0, r, 150, 1.0)), 0.1)
for t in np.arange(18.3, 22.0, 0.22): put(sfx, t + r.uniform(0, 0.1), glop(), 0.1)
# ---- 21.9-27.2: the wave races down the street: a heavy rumble, runners ----
put(sfx, 21.9, S48(S.lp(S.noise(6), 160)) * np.sin(np.linspace(0, np.pi, len(S48(S.lp(S.noise(6), 160))))), 0.45)
for t in np.arange(22.0, 27.4, 0.17): put(sfx, t + r.uniform(0, .03), S48(S.footstep(False)), 0.13)
for i in range(4): put(sfx, 22.4 + 1.2 * i, mono(G.hurrah(r, r.uniform(110, 230), r.uniform(1.0, 1.18))), 0.05)
put(sfx, 25.1, thump(60, 0.5), 0.2); put(sfx, 25.1, S48(S.clank(400)), 0.1)
# ---- 27.2-29.9: buildings crush ----
for t, f in [(27.4, 0.5), (27.9, 0.4), (28.4, 0.3), (28.9, 0.2)]: put(sfx, t, mono(G.wood_crack(r)), 0.3 * f * 2); put(sfx, t + 0.05, thump(55, 0.6), 0.3)
put(sfx, 27.6, mono(G.timber_tear(r, 1.6)), 0.3)
for t in np.arange(27.8, 29.8, 0.16): put(sfx, t + r.uniform(0, 0.06), S48(S.thud(0.2, r.uniform(120, 260))), 0.1)
# ---- 29.9-34.2: sticky, slow: squelch, groans, a distant bell ----
for t in np.arange(30.0, 34.2, 0.35): put(sfx, t + r.uniform(0, .15), S48(S.squelch(r.uniform(0.3, 0.6))), 0.1)
for t in (30.4, 31.9, 33.2): put(sfx, t, mono(G.whoa(r)) if hasattr(G, 'whoa') else vox(180, 0.6), 0.06)
put(sfx, 30.0, S48(S.lp(S.noise(4), 200)) * 0.5, 0.15)
# ---- 34.2-36: stillness; a slow bell for each beat ----
for t in (34.3, 35.2): put(sfx, t, S48(S.bell()) * 0.7, 0.25)
bed(34.2, 36.0, S48(S.lp(S.noise(2), 400)), 0.05)
# ---- 36-38.4: aftermath: fire bell, murmur ----
for t in np.arange(36.0, 38.2, 0.42): put(sfx, t, S48(S.clank(700)), 0.06)
bed(36.0, 38.4, S48(S.murmur(2.5)), 0.08)
# ---- 38.4-41.5: newsroom: the press clatters, typewriters, a shouting boy ----
bed(38.4, 41.6, S48(S.lp(S.noise(3.2), 900)), 0.07)
for t in np.arange(38.4, 41.6, 0.09): put(sfx, t + r.uniform(0, .03), S48(S.click()) * r.uniform(0.4, 1), 0.07)
put(sfx, 38.9, vox(240, 0.9), 0.1); put(sfx, 39.3, S48(S.bell()) * 0.4, 0.07)
put(sfx, 41.78, thump(80, 0.6), 0.5); put(sfx, 41.78, tone(196, 0.9, 0.003, 0.3, 0.7) + tone(233, 0.9, 0.003, 0.3, 0.5), 0.1)
# ---- 42.6-47.5: the failed tank; the rules board ----
put(sfx, 42.7, G.creak(2.0, r, rate0=30, rate1=22), 0.14)
for t in (45.2, 45.6, 46.0, 46.4): put(sfx, t, S48(S.wood_knock(260)) * 0.5, 0.1)
# ---- 47.5-51.7: pencils, paper, the APPROVED stamp ----
for t in np.arange(47.6, 49.2, 0.12): put(sfx, t + r.uniform(0, .04), S48(S.click()) * 0.5, 0.05)
put(sfx, 49.4, thump(95, 0.4), 0.4); put(sfx, 49.4, tone(660, 0.5, 0.003, 0.18, 0.6), 0.07); put(sfx, 49.9, G.whoosh(0.3, r, peak=0.1, f_lo=1500, f_hi=4000), 0.05)
# ---- 51.7-53.5: the diner ----
bed(51.7, 53.5, S48(S.murmur(1.9)), 0.07)
for t in (51.9, 52.5): put(sfx, t, G.clink(r, f0=3200), 0.1)
put(sfx, 52.0, S48(S.lp(S.noise(1.2), 500)) * np.sin(np.linspace(0, np.pi, len(S48(S.lp(S.noise(1.2), 500))))), 0.1)      # pouring
# ---- 53.5-54.4: it wasn't ----
put(sfx, 53.5, glop(), 0.2); put(sfx, 53.55, tone(98, 1.2, 0.2, 0.5, 0.5), 0.1)
# ---- music: light ragtime pluck to start; tense minor ostinato for the tank; sombre pad; investigative lilt ----
beat = 60 / 112; MAJ = [[53, 57, 60], [50, 53, 57], [55, 58, 62], [48, 52, 55]]; MIN = [[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52]]
t0, i = 0.0, 0
while t0 < DUR:
    if t0 < 12.2:   # jaunty
        ch = MAJ[(i // 4) % 4]; put(mus, t0, S48(S.note(S.hz(ch[0] - 12), beat * 0.9, 'pluck')), 0.06)
        if i % 2: [put(mus, t0, S48(S.note(S.hz(n), beat * 0.45, 'pluck')), 0.03) for n in ch]
    elif t0 < 17.0:   # tense: a quickening low pulse
        put(mus, t0, thump(55, 0.3), 0.04 + 0.05 * (t0 - 12.2) / 4.8)
        if i % 2 == 0: put(mus, t0, S48(S.note(S.hz(38), beat * 2, 'pad')), 0.06)
    elif t0 < 34.2:   # catastrophe: driving drums + brass-ish drone
        if i % 2 == 0: put(mus, t0, thump(60, 0.4), 0.08)
        put(mus, t0, S48(S.note(S.hz(MIN[(i // 4) % 4][0] - 12), beat, 'pluck')), 0.05)
    elif t0 < 38.4:   # solemn
        if i % 8 == 0: [put(mus, t0, S48(S.note(S.hz(n), beat * 8, 'pad')), 0.04) for n in (50, 53, 57)]
    elif t0 < 51.7:   # investigative, steady
        ch = MIN[(i // 4) % 4]; put(mus, t0, S48(S.note(S.hz(ch[0]), beat * 0.9, 'pluck')), 0.04)
        if i % 4 == 0: put(mus, t0, S48(S.note(S.hz(ch[0] - 12), beat * 3.5, 'pad')), 0.04)
    elif t0 < 53.5:   # a wink
        if i % 2: put(mus, t0, S48(S.note(S.hz(72 + (i % 4)), beat * 0.4, 'pluck')), 0.04)
    t0 += beat; i += 1
fo = int(1.2 * SR); mus[-fo:] *= np.linspace(1, 0, fo); amb[-fo:] *= np.linspace(1, 0.3, fo); sfx[-int(0.4 * SR):] *= np.linspace(1, 0, int(0.4 * SR))
envv = np.convolve(np.abs(vo), np.ones(int(0.25 * SR)) / int(0.25 * SR), 'same'); duck = 1 - 0.6 * np.clip(envv / 0.05, 0, 1)
BG_SFX, BG_AMB, BG_MUS = 0.6, 0.5, 0.42      # background kept low under the voice (owner, 2026-11-28)
mix = vo + BG_SFX * sfx * (0.6 + 0.4 * duck) + BG_AMB * amb * (0.7 + 0.3 * duck) + BG_MUS * mus * duck
rms = lambda x: float(np.sqrt(np.mean(x ** 2)) + 1e-12); print('voice vs background (dB):', round(20 * np.log10(rms(vo) / rms(mix - vo)), 1))
mix /= max(np.abs(mix).max() / 0.95, 1); tmp = os.path.join(HERE, 'audio/_mix.wav')
with wave.open(tmp, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), '-ac', '2', os.path.join(HERE, 'audio/mix.wav')], check=True); os.remove(tmp); print('audio/mix.wav', DUR)
