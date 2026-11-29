"""Lay the line takes on one timeline (trimmed, fixed gaps) and time every script word with faster-whisper.
Writes voice/voice.wav (mono 48 kHz) and voice/words.json: [{w, s, e, line}]. Prints what Whisper heard per line."""
import json, re, sys, numpy as np, soundfile as sf
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
SR = 48000
LINES = json.load(open('voice/lines.json'))
GAP = {'start': 0.10, 'l01': 0.12, 'l02': 0.38, 'l03': 0.15, 'l04': 0.18, 'l05': 0.12, 'l05b': 0.2, 'l06': 0.32, 'l07': 0.32, 'l08': 0.15, 'l08b': 0.35,
       'l09': 0.15, 'l10': 0.12, 'l11': 0.12, 'l11b': 0.12, 'l11c': 0.32, 'l12': 0.12, 'l12b': 0.15, 'l13': 0.15, 'l13b': 0.32, 'l14': 0.32,
       'l15': 0.15, 'l16': 0.15, 'l16b': 0.32, 'l17': 0.15, 'l18': 0.15, 'l19': 0.35}   # silence after each line; longer at scene changes (whip pans)
def load(p):
    a, sr = sf.read(p, dtype='float32'); a = a if a.ndim == 1 else a.mean(1)
    a = resample_poly(a, SR, sr).astype(np.float32)
    env = np.convolve(np.abs(a), np.ones(480) / 480, 'same'); on = np.where(env > 0.01)[0]
    return a[max(0, on[0] - 960): on[-1] + 2400]                     # keep 20 ms before, 50 ms after
track, t, spans = [np.zeros(int(GAP['start'] * SR), np.float32)], GAP['start'], {}
for ln in LINES:
    a = load(f"voice/lines/{ln['id']}.wav"); spans[ln['id']] = (t, t + len(a) / SR); track.append(a); t += len(a) / SR
    g = GAP.get(ln['id'], 0); track.append(np.zeros(int(g * SR), np.float32)); t += g
voice = np.concatenate(track); sf.write('voice/voice.wav', voice, SR)
model = WhisperModel('small.en', device='cpu', compute_type='int8')
words = []
for ln in LINES:
    s0, s1 = spans[ln['id']]; seg = voice[int(s0 * SR): int(s1 * SR)]
    segs, _ = model.transcribe(resample_poly(seg, 16000, SR).astype(np.float32), word_timestamps=True, language='en', initial_prompt='Australia, emus, Meredith, Lewis guns, machine guns, wheat, invulnerability')
    heard = [w for sg in segs for w in sg.words]
    script = ln['text'].split()
    print(ln['id'], 'heard:', ''.join(w.word for w in heard).strip())
    if len(heard) != len(script): print('  WARNING: word count differs', len(heard), len(script), '- spreading by position')
    for i, sw in enumerate(script):
        h = heard[min(len(heard) - 1, round(i * (len(heard) - 1) / max(1, len(script) - 1)))] if len(heard) != len(script) else heard[i]
        words.append({'w': re.sub(r'[^\w\']', '', sw), 's': round(s0 + h.start, 3), 'e': round(s0 + h.end, 3), 'line': ln['id']})
json.dump({'duration': round(len(voice) / SR, 3), 'spans': spans, 'words': words}, open('voice/words.json', 'w'), indent=1)
print('voice', round(len(voice) / SR, 2), 's'); [print(' ', w) for w in words]
