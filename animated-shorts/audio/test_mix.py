# 8 s test mix for the bridge excerpt (frames 444-683 = 14.8-22.8 s of the original timeline), built from the
# skill's own synth modules: column_stomp + deck_flex SFX on every footfall, a field-snare + tuba march, Piper voice.
# usage: python test_mix.py voice.wav out.wav
import sys, numpy as np
from scipy.io import wavfile
from scipy import signal
from dsp import SR, ns, rng
import sfx_gen as G
import instruments as I

T0, DUR = 444 / 30, 8.0
N = ns(DUR)
r = rng(7)
sfx = np.zeros((2, N)); mus = np.zeros((2, N))

def put(buf, x, t, g=1.0):
    x = np.atleast_2d(x)
    if x.shape[0] == 1: x = np.vstack([x, x])
    k = ns(t)
    if k >= N or k + x.shape[1] <= 0: return
    a = max(0, -k); m = min(x.shape[1], N - k)
    buf[:, k + a:k + m] += g * x[:, a:m]

def amp(tau): return float(np.interp(tau, [14.85, 17.8, 21.4, 27.4], [0, 0.07, 0.13, 0.26]))

tau = np.ceil(T0 * 2) / 2
while tau < T0 + DUR:
    t = tau - T0
    x, pre = G.column_stomp(r, intensity=0.9 + amp(tau) * 2, foot=int(tau * 2) % 2)
    put(sfx, x, t - pre, 0.5)
    a = amp(tau) / 0.13
    if a > 0.15: put(sfx, G.deck_flex(r, min(1, a)), t + 0.04, 0.35 * a)
    # march: snare on every step, tuba root/fifth on the beat
    put(mus, I.snare(0.75, r), t, 0.35)
    put(mus, I.snare(0.35, r), t + 0.25, 0.25)
    f = I.m2f(41 if int(tau * 2) % 2 == 0 else 48)
    put(mus, I.brass(f, 0.22, 0.7, r, kind="tuba"), t, 0.35)
    tau += 0.5

sr, v = wavfile.read(sys.argv[1])
v = v.astype(np.float64) / 32768.0
if v.ndim > 1: v = v.mean(axis=1)
v = signal.resample_poly(v, SR, sr)
voice = np.zeros((2, N)); put(voice, v, 0.35)

def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
vr = rms(voice[:, ns(0.35):ns(0.35) + len(v)])
mus *= vr / rms(mus) * 10 ** (-12 / 20)     # music ~12 dB under the voice
sfx *= vr / rms(sfx) * 10 ** (-9 / 20)      # SFX ~9 dB under the voice
mix = voice + mus + sfx
mix *= 0.89 / np.max(np.abs(mix))
fade = np.ones(N); fade[-ns(0.3):] = np.linspace(1, 0, ns(0.3)); mix *= fade
wavfile.write(sys.argv[2], SR, (mix.T * 32767).astype(np.int16))
print("wrote", sys.argv[2], N / SR, "s")
