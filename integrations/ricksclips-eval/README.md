# RicksClips integration test (8 s), not production

An isolated test of what the RicksClips pipeline could add to the Tashi T. Films cartoon engine (locked style v7).
Nothing outside this folder (and `docs/ENGINE_COMPARISON.md`) was added or changed.

**Result:** `deliver/emu_war_test_v1.mp4` (8.0 s, 1080×1920, 30 fps, H.264 + AAC, −11.7 LUFS, −1.3 dBTP).
**Review files:** `review/contact_sheet.png` (start/middle/end of every shot), `review/check_2fps_sheet.png` (finished file),
`review/card_sheet.png` (every character state), `review/gate_report.md` (quality gates).

## What came from where

| Part | Source |
|---|---|
| Characters (body, faces, poses, outfit library) | RicksClips vector2d package, vendored unchanged in `third_party/ricksclips/` (CC BY 4.0, see NOTICE) |
| The Major's hat and moustache, the emu | Original drawings, `scene/cast.mjs` |
| One plan file, word cues, smootherstep camera, rest creep, impact kick, head pop on state change | RicksClips ideas, re-written in `scene/engine.js` |
| Quality gates (framing, camera speed, story, acting) | RicksClips gate ideas + Tashi v7 rules, `tools/gates.mjs` |
| Look: toon two-tone, fading ink outlines, DOF, bloom, neutral tone map, grade, snapped shadow box | Tashi v7 spec, `scene/world.js` + `scene/engine.js` |
| Named camera moves, every shot on a spoken word, 1–3 s shots | Tashi v7 |
| Captions (two lines, Inter Display + Instrument Serif accent, no background), labels | Tashi v7 |
| Narrator (Chatterbox built-in voice, exaggeration 0.6, cfg 0.4), Whisper word timing, synthesised SFX, −11.6 LUFS target | Tashi v7 |

## Story (verified)
Western Australia, November–December 1932: the army sent soldiers under Major G.P.W. Meredith with two Lewis guns and 10,000 rounds
against emus damaging wheat; the operation was withdrawn. Sources: Britannica (Emu War), History Hit, Sydney Harbour Trust
(Brigadier Gwynydd Meredith), Wikipedia (Emu War). The popular "20,000 emus" figure is unverified and is not used.

## Rebuild
```bash
npm install                                    # three r165 + Instrument Serif font (Playwright must be installed globally)
node scene/bake_cards.mjs                      # character states -> scene/cards/*.svg
python audio/narrate.py voice/lines.json       # needs chatterbox-tts (own venv); takes are committed in voice/
python audio/align.py                          # voice/voice.wav + voice/words.json (faster-whisper)
node render.mjs --sheet                        # contact sheet before any long render
node render.mjs --gates                        # gate report
node render.mjs --full --workers 3             # out/frames (resumable)   [on a Mac add --gpu]
python audio/mix.py review/gate_report.json    # out/mix.wav
ffmpeg -framerate 30 -i out/frames/f_%04d.png -i out/mix.wav -c:v libx264 -preset slow -crf 15 -pix_fmt yuv420p -c:a aac -b:a 256k -shortest -movflags +faststart deliver/emu_war_test_v1.mp4
```
Measured here (4 CPU cores, software WebGL): 0.43 s per full-size frame with 3 browsers; 8 s rendered in under 2 minutes.
