# The Emu War (1932): full Short, hybrid engine

Full-length True Story Toons Short built with the hybrid engine from the 8 s test (Tashi v7 look + RicksClips characters, camera
bake ideas and gates). It lives beside the test and does not touch any other project.

**Deliverable:** `deliver/emu_war_v1.mp4` (1080×1920, 30 fps, H.264 + AAC, ~66.5 s) and `deliver/emu_war_v1_cover.png`.
**Review:** `review/contact_sheet_v3.png` (one frame per shot), `review/gate_report.md`, `review/check_1fps.png` (finished file).

## Story and sources (verified; only facts that several sources agree on)
- Campion, Western Australia: WWI veterans farming wheat; emus in their thousands damaged crops and fences.
- The farmers asked for machine guns; Minister of Defence Sir George Pearce agreed.
- Major G.P.W. Meredith, two gunners, two Lewis guns, 10,000 rounds.
- First ambush: the gun jammed after about a dozen birds; the rest scattered. A gun mounted on a truck failed on rough ground.
- Meredith: emus "can face machine guns with the invulnerability of tanks". He reported 986 kills in December, about ten rounds per bird.
- Farmers asked for the army again (1934, 1943, 1948) and were refused. Emus sprint at about 48–50 km/h.
- Not used (unverified in our sources): "20,000 emus", "9,860 rounds", the 8 Nov / 13 Nov withdrawal and restart dates.
- Sources: Britannica (Emu War), History Hit, Sydney Harbour Trust (Brigadier Gwynydd Meredith), Scientific American blog, National
  Geographic, Mental Floss, Wikipedia (Emu War); emu speed: Wildlife Victoria fact sheet, Sydney Zoo.

Dramatised character lines (farmer, Major, gunner) are not quotes. The Minister is drawn as a generic official, not a likeness.

## Voices
Narrator: Chatterbox built-in voice (exaggeration 0.6, cfg 0.4, no speed-up). Characters: stock Pocket TTS voices
(farmer `javert`, Major `george`, gunner `charles`); no cloning. Every line was checked by Whisper; one mumbled take was re-generated.

## Build
```bash
node scene/bake_cards.mjs                                   # 64 cards incl. lip-sync and blink variants
python audio/narrate.py voice/lines.json && python audio/tts_chars.py voice/lines.json
python audio/align.py                                       # voice/voice.wav + voice/words.json
node render.mjs --gates                                     # review/gate_report.md
node render.mjs --sheet --mid && python tools/tile.py 8 review/contact_sheet.png 230
node render.mjs --full --workers 3                          # out/frames (resumable); add --gpu on a Mac
python audio/mix.py review/gate_report.json                 # out/mix.wav
ffmpeg -framerate 30 -i out/frames/f_%04d.png -i out/mix.wav -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -c:a aac -b:a 256k -shortest -movflags +faststart deliver/emu_war_v1.mp4
```
