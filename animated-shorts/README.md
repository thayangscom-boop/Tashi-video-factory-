# Tashi animated shorts (three.js + Remotion)

Built on the free **claude-animated-shorts** skill (`cartoon-3d-short`, MIT). It is installed as its own skill at
`.claude/skills/cartoon-3d-short/` (the reference frames and contact sheets of the studied channel are left out of git:
the skill says they are private study material). Nothing in `blender-tools/` or any other installed skill was changed.

## Layout
| Path | What |
|---|---|
| `src/videos/bridge/` | The skill's original example, unchanged (`BridgeShort` composition) |
| `src/videos/tashi_preview/` | Same engine, Tashi look: white heads, black character ink (`TashiPreview`) |
| `audio/` | The skill's synthesized sound (SFX, march score, mix) + `test_mix.py` for the 8 s test |
| `scripts/stills.mjs`, `scripts/render.mjs` | Linux/cloud versions of the skill's render helpers (software WebGL, no GPU) |
| `scripts/*.py`, `bridge-stills.mjs` | The skill's own helpers (Windows paths in the .mjs) |
| `tests/` | 8 s test render, contact sheet, before/after style sheet |

## Setup and render
```
npm install
node scripts/stills.mjs TashiPreview out/p/x_ 560,1180 0.5            # stills, ~10 s each
node scripts/render.mjs BridgeShort out/t.mp4 444 683 1 4               # 8 s at 1080x1920, ~11 min on 4 CPU cores
ffmpeg -i out/t.mp4 -i mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac final.mp4
```
Narration for the test: Piper TTS (`en_US-ryan-high`, free, local). Python needs numpy + scipy.

## Component map
| Job | File(s) |
|---|---|
| Characters (drawing, faces, outfits) | `toon.ts` (Canvas2D `Pen`, bean heads, 14 expressions) |
| Characters in 3D (billboards, walk, crowds, blinks) | `cast.ts`, `cardshade.ts` |
| Environment (town, houses, bridge, props) | `build.ts`, `world.ts`, textures in `paint.ts`, optional Kenney GLBs in `public/bridge/kenney/` |
| Light / sky / fog | `lights.ts`, `shade.ts`, `world.ts` |
| Animation + story timing | `story.ts` (`SHOTS`, physics functions, poses per frame) |
| Camera | `story.ts` (`CAMS` keys, glides, push-ins, `KICKS`, `DOF`, `FOREGROUND`) |
| Look / post | `ink.ts` (world outlines), `lensblur.ts` (DOF), `grade.ts`, composer in `Bridge.tsx` |
| Narration | not included: bring `voice.wav` + `words.json` (we used Piper TTS) |
| Captions | none (the skill's rule is "no captions"); to add from the Tashi caption spec |
| Sound | `audio/sfx_gen.py`, `sfx.py`, `instruments.py`, `music.py`, `mix.py` |
| Rendering | Remotion + headless Chromium (`scripts/render.mjs`) |
