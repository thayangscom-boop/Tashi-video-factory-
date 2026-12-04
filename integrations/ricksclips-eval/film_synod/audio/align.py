"""Lay the line takes on one timeline (trimmed, fixed gaps) and time every script word with faster-whisper.
Writes voice/voice.wav (mono 48 kHz) and voice/words.json: [{w, s, e, line}]. Prints what Whisper heard per line."""
import json, re, sys, numpy as np, soundfile as sf
from scipy.signal import resample_poly
from faster_whisper import WhisperModel
SR = 48000
LINES = json.load(open('voice/lines.json'))
GAP = {'start': 0.02, 'l01': 0.3, 'l03': 0.3, 'l04b': 0.25, 'l05': 0.3, 'l08': 0.25, 'l09': 0.35, 'l11': 0.2, 'l14': 0.3, 'l15': 0.3, 'l10': 0.3, 'l12': 0.3, 'l13': 0.3, 'l16': 0.3, 'l17': 0.3, 'l13q': 0.35, 'l13w': 0.3}   # reference pacing: no pauses between sentences (gaps come only from trimmed breaths, about 0.08 s)
def load(p):
    a, sr = sf.read(p, dtype='float32'); a = a if a.ndim == 1 else a.mean(1)
    a = resample_poly(a, SR, sr).astype(np.float32)
    env = np.convolve(np.abs(a), np.ones(480) / 480, 'same'); on = np.where(env > 0.01)[0]
    return a[max(0, on[0] - 480): on[-1] + 1200]                     # keep 10 ms before, 25 ms after (tight, reference pace)
track, t, spans = [np.zeros(int(GAP['start'] * SR), np.float32)], GAP['start'], {}
for ln in LINES:
    a = load(f"voice/lines/{ln['id']}.wav"); spans[ln['id']] = (t, t + len(a) / SR); track.append(a); t += len(a) / SR
    g = GAP.get(ln['id'], 0.2); track.append(np.zeros(int(g * SR), np.float32)); t += g
voice = np.concatenate(track); sf.write('voice/voice.wav', voice, SR)
model = WhisperModel('small.en', device='cpu', compute_type='int8')
words = []
for ln in LINES:
    s0, s1 = spans[ln['id']]; seg = voice[int(s0 * SR): int(s1 * SR)]
    segs, _ = model.transcribe(resample_poly(seg, 16000, SR).astype(np.float32), word_timestamps=True, language='en', vad_filter=True, condition_on_previous_text=False, initial_prompt='Rome, the year 897, a dead pope, a corpse on trial, a deacon, the river Tiber, a synod')
    heard = [w for sg in segs for w in sg.words if any(ch.isalnum() for ch in w.word)]
    script = ln['text'].split()
    if len(heard) > len(script): heard = heard[:len(script)]   # Whisper sometimes adds a word in the trailing silence
    print(ln['id'], 'heard:', ''.join(w.word for w in heard).strip())
    if len(heard) != len(script): print('  WARNING: word count differs', len(heard), len(script), '- spreading by position')
    for i, sw in enumerate(script):
        h = heard[min(len(heard) - 1, round(i * (len(heard) - 1) / max(1, len(script) - 1)))] if len(heard) != len(script) else heard[i]
        words.append({'w': re.sub(r'[^\w\']', '', sw), 's': round(s0 + h.start, 3), 'e': round(s0 + h.end, 3), 'line': ln['id']})
json.dump({'duration': round(len(voice) / SR, 3), 'spans': spans, 'words': words}, open('voice/words.json', 'w'), indent=1)
print('voice', round(len(voice) / SR, 2), 's'); [print(' ', w) for w in words]
