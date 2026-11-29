"""Sound for the flat-2D-in-3D proof of concept: room tone + city, glass doors, footsteps locked to the walk cycle, chair roll, laptop open + boot,
the sales-crash alert and the gasp sting. Synthesized (numpy), no samples. Usage: python3 make_audio.py -> audio/mix.wav (48 kHz stereo)."""
import os, subprocess, sys, wave
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '../../.claude/skills/claude-3d-animated-shorts/upstream-2d/templates/audio'))
sys.path.insert(0, os.path.join(HERE, '../chicago-hotel-lift/tools'))
import sfx_gen as G
import sfxlib as S
SR = 48000; DUR = 9.9; N = int(DUR * SR); r = np.random.default_rng(9)
sfx, amb, mus = (np.zeros(N) for _ in range(3))
def rs(x, sr): return np.interp(np.arange(int(len(x) * SR / sr)) * sr / SR, np.arange(len(x)), x) if sr != SR else x
def S48(x): return rs(np.asarray(x, float), S.SR)
def mono(x): x = np.asarray(x, float); return x.mean(0) if x.ndim == 2 else x
def tt(d): return np.arange(int(d * SR)) / SR
def put(buf, t, x, g=1.0):
    i = int(t * SR); x = mono(x); j = min(len(buf), i + len(x))
    if j > i and i >= 0: buf[i:j] += g * x[:j - i]
def bed(a, b, x, g, fi=0.4, fo=0.5):
    x = mono(x)[:int((b - a) * SR)]; n = np.arange(len(x)); put(amb, a, x * np.minimum(1, np.minimum(n / (fi * SR), (len(x) - n) / (fo * SR))), g)
def tone(f, d, a=0.01, rel=0.2, g=1.0): x = tt(d); return np.sin(2 * np.pi * f * x) * np.minimum(1, x / a) * np.exp(-x / rel) * g
def thump(f=70, d=0.3): x = tt(d); return np.sin(2 * np.pi * (f + 50 * np.exp(-x * 25)) * x) * np.exp(-x * 11)
# ---- room tone, HVAC, far city, distant keyboards ----
bed(0, DUR, S48(S.lp(S.noise(DUR + 0.5), 240)), 0.1); bed(0, DUR, S48(S.wind(DUR + 0.5)), 0.05); bed(0, DUR, S48(S.murmur(DUR + 0.5)), 0.03)
for t in np.arange(0.2, 8.0, 0.11): 
    if r.random() < 0.55: put(amb, t + r.uniform(0, 0.05), S48(S.click()), 0.03 * r.uniform(0.5, 1))        # other people typing
put(amb, 2.7, tone(1480, 0.5, 0.005, 0.18), 0.015); put(amb, 2.9, tone(1480, 0.5, 0.005, 0.18), 0.015)   # a far phone
# ---- glass doors: latch, whoosh, two soft hinge creaks ----
put(sfx, 0.12, S48(S.clank(900)), 0.1); put(sfx, 0.2, G.whoosh(0.7, r, peak=0.4, f_lo=300, f_hi=1500, width=0.9), 0.1); put(sfx, 0.25, G.creak(0.8, r, rate0=140, rate1=90), 0.07); put(sfx, 0.95, thump(90, 0.2), 0.12)
# ---- footsteps locked to the walk cycle (7.2 rad/s -> a step every 0.436 s) ----
step = np.pi / 7.2
for t in np.arange(0.55 + 0.1, 3.55, step): put(sfx, t, S48(S.footstep(True)), 0.2 * r.uniform(0.8, 1.1))
for t in np.arange(3.6 + 0.1, 4.35, step): put(sfx, t, S48(S.footstep(True)), 0.17)
for t in np.arange(5.25 + 0.1, 5.95, step): put(sfx, t, S48(S.footstep(True)), 0.15)
# ---- chair: grab, roll out, swivel, sit, roll in ----
put(sfx, 4.5, S48(S.wood_knock(260)) * 0.5, 0.08); 
for a, b, g in [(4.6, 5.3, 0.16), (6.4, 6.8, 0.13)]:
    x = mono(S48(S.lp(S.noise(b - a), 700))); put(sfx, a, x * np.sin(np.linspace(0, np.pi, len(x))), g)
put(sfx, 4.7, G.creak(0.6, r, rate0=110, rate1=70), 0.05); put(sfx, 6.2, S48(S.thud(0.4, 90)), 0.1); put(sfx, 6.22, G.creak(0.5, r, rate0=90, rate1=60), 0.06)
# ---- laptop: lid creak + click, soft boot chime, error alert ----
put(sfx, 6.95, G.creak(0.55, r, rate0=160, rate1=110), 0.08); put(sfx, 7.45, S48(S.click()), 0.16)
for i, f in enumerate((523, 659, 784)): put(sfx, 7.2 + 0.09 * i, tone(f, 0.5, 0.01, 0.2, 0.5), 0.08)
for i in range(2): put(sfx, 7.58 + 0.2 * i, tone(310, 0.3, 0.005, 0.12, 0.8) + tone(466, 0.3, 0.005, 0.12, 0.5), 0.1)
put(sfx, 7.55, thump(55, 0.5), 0.12)
# ---- the reaction: stinger, whoosh, sweat plink ----
put(sfx, 8.33, G.whoosh(0.3, r, peak=0.1, f_lo=900, f_hi=4000, width=0.5), 0.12)
put(sfx, 8.35, thump(60, 0.8), 0.35); put(sfx, 8.35, tone(1245, 0.9, 0.003, 0.35, 0.5) + tone(1865, 0.9, 0.003, 0.3, 0.35), 0.1)
put(sfx, 8.36, mono(G.oof(r, kind='oh')) if hasattr(G, 'oof') else np.zeros(10), 0.2)
put(sfx, 8.9, tone(1900, 0.25, 0.002, 0.07, 0.8), 0.07); put(sfx, 9.2, tone(2100, 0.25, 0.002, 0.07, 0.8), 0.05)
# ---- a sparse low pad for mood: tense minor drone under the final beat ----
for f in (110, 164.8, 196): put(mus, 7.4, tone(f, 2.6, 0.5, 1.4, 0.3), 0.05)
fo = int(0.8 * SR); amb[-fo:] *= np.linspace(1, 0.2, fo); mus[-fo:] *= np.linspace(1, 0, fo)
mix = 0.8 * sfx + 1.0 * amb + 1.0 * mus; mix /= max(np.abs(mix).max() / 0.9, 1)
tmp = os.path.join(HERE, 'audio/_mix.wav')
with wave.open(tmp, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'loudnorm=I=-18:TP=-1.5:LRA=9', '-ar', str(SR), '-ac', '2', os.path.join(HERE, 'audio/mix.wav')], check=True); os.remove(tmp); print('audio/mix.wav', DUR)
