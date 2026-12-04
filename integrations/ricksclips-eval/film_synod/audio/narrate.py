"""Narration for the test: Chatterbox built-in voice (Tashi locked voice A: exaggeration 0.6, cfg_weight 0.4, no speed-up).
One wav per line in voice/lines/. Seeds are fixed so a re-run gives the same take."""
import sys, json, os, torch, torchaudio as ta
from chatterbox.tts import ChatterboxTTS
LINES = json.load(open(sys.argv[1]))           # [{"id","text","seed"?}]
os.makedirs('voice/lines', exist_ok=True)
model = ChatterboxTTS.from_pretrained(device='cpu')
for ln in [l for l in LINES if l.get('who', 'N') == 'N' and (len(sys.argv) < 3 or l['id'] in sys.argv[2].split(','))]:
    torch.manual_seed(ln.get('seed', 7))
    wav = model.generate(ln['say'] if 'say' in ln else ln['text'], exaggeration=0.72, cfg_weight=float(os.environ.get('CFG', 0.3)))   # reference pace: fast, punchy (cfg 0.3 = quicker delivery)
    ta.save(f"voice/lines/{ln['id']}.wav", wav, model.sr)
    print(ln['id'], round(wav.shape[-1] / model.sr, 2), 's', flush=True)
