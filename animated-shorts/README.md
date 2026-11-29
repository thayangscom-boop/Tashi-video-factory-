# Tashi animated shorts (three.js + Remotion)

Built on the free **claude-animated-shorts** skill (`cartoon-3d-short`, MIT). It is installed as its own skill at
`.claude/skills/cartoon-3d-short/` (the reference frames and contact sheets of the studied channel are left out of git:
the skill says they are private study material). Nothing in `blender-tools/` or any other installed skill was changed.

## Layout
| Path | What |
|---|---|
| `src/videos/bridge/` | The skill's original example, unchanged (`BridgeShort` composition) |
| `src/videos/tashi_preview/` | Same engine, Tashi look: white heads, black character ink (`TashiPreview`) |
| `src/videos/tashi_street/` | **Tashi T. Films foundation** (`TashiStreet`): own 3D street set, round white-head cast, captions |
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

## Tashi T. Films foundation (`src/videos/tashi_street/`)
The first original Tashi test, "The Lamp Post" (9.4 s): Dawa walks down a shopping street staring at his phone and
walks into a lamp post; his friend laughs. It reuses the skill's engine files unchanged except where noted.

| File | Role | Change vs the skill |
|---|---|---|
| `scene.ts` | story timing, character motion, cameras, lens per frame | new (replaces the bridge `story.ts` for this set) |
| `street.ts` | the 3D set + cast placement | new: modern street, shops, signs, awnings, lamps, cars, trees |
| `Street.tsx` | composition + post chain | same chain as `Bridge.tsx` (ink, lens blur, bloom, neutral tone map, grade) |
| `Captions.tsx` | Tashi caption style | new: Inter Display Bold + Instrument Serif Italic accent, no box, auto-fit to 880 px |
| `toon.ts` | character drawing | round/oval white heads, black #111 ink, `phone` prop (front + side) |
| `cast.ts` | card placement | exports `person`, `blob`, `viewOf`, `lidAt`, `prepStage` for new sets |
| `../../audio/street_test.py` | sound | narration + footsteps + bonk/oof + whooshes + plucked bed (stops on the impact) |

Rules carried over from the skill: every shot moves (glides, push-ins), flip-sign impact kicks, DOF on medium and
close shots only, contact shadows under feet, characters on the no-ink layer with their own outlines.
Tashi rules added: white round heads, black outlines, the shadow box snaps to texels (no crawling shadow edges),
signs on unlit materials so they always read, captions kept out of faces (y > 1290).

Render: `node scripts/render.mjs TashiStreet out/street/v.mp4 0 281 1 4` (~13 min on 4 CPU cores), then
`python audio/street_test.py <voice_dir> mix.wav` and mux with `-map 0:v:0 -map 1:a:0`.

## "The Wave That Drowned Boston in Molasses" (`src/videos/molasses/`, composition `MolassesShort`)
68.3 s, 29 shots, 1919 North End set. Pipeline used (repeatable for the next story):
1. `voice/molasses/script.json` → Piper TTS per line → faster-whisper word times → `timeline.json` (gaps per line).
2. `timing.ts` (generated): line + word times and the caption groups (l1 | bold | *accent*), one group per word onset.
3. `mshots.ts`: shot list (screen time → story clock E), cameras, lens, impact kicks, labels, flash.
4. `boston.ts`: the set (tenements + shops, cobbles, El railway, riveted tank with paint/burst, harbor, firehouse,
   present-day park), the molasses wave (extruded curling profile + flowing texture + crest spray) and the cast per shot.
5. `toon.ts`: Tashi heads + props `bucket`, `jar`, `["brush", k]`; fx `fxGoo`, `fxRivet`, `fxSmell`.
6. `audio/molasses_mix.py`: voice + skill-synth SFX + rag/pad score, ducked; then `ffmpeg loudnorm I=-12 TP=-1`.
Render: `node scripts/render.mjs MolassesShort out/molasses/v.mp4 0 2049 1 4` (~55 min on 4 cores).
