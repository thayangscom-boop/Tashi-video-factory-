"""Character lines with stock Pocket TTS voices (Tashi v7: characters use stock Pocket TTS voices, never the narrator, never a clone).
python audio/tts_chars.py voice/lines.json [ids]"""
import sys, json, os, torch, torchaudio as ta
from pocket_tts import TTSModel
V = {'farmer': 'paul', 'scientist': 'jean', 'promoter': 'marius', 'kid': 'eponine'}   # stock voices, different from the Emu War cast          # stock voices only
LINES = [l for l in json.load(open(sys.argv[1])) if l.get('who', 'N') != 'N' and (len(sys.argv) < 3 or l['id'] in sys.argv[2].split(','))]
os.makedirs('voice/lines', exist_ok=True)
m = TTSModel.load_model()
for ln in LINES:
    torch.manual_seed(ln.get('seed', 3))
    st = m.get_state_for_audio_prompt(V[ln['who']])
    a = m.generate_audio(st, ln.get('say', ln['text']))
    ta.save(f"voice/lines/{ln['id']}.wav", a.unsqueeze(0) if a.dim() == 1 else a, m.sample_rate)
    print(ln['id'], ln['who'], V[ln['who']], round(a.shape[-1] / m.sample_rate, 2), 's', flush=True)
