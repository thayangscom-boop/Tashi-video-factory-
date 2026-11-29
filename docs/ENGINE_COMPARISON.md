# Engine comparison: Tashi "True Story Toons" v7 vs RicksClips V1.1

Date: 2026-11-29 · Branch: `claude/exciting-hamilton-n9o47t` · Status: **evaluation only, nothing merged into production**

## 0. What was compared, and a limit to state up front

- **RicksClips V1.1:** github.com/NurMohammadDuari/ricksclips-animation-skill at commit `d90c1b9` (2026-11-28). I read the code, ran its
  character package, and viewed its committed outputs (the Law 11 animatic and stills, cast sheets).
- **Tashi v7:** the engine itself (`toons_engine_kit_v7.zip`) was **not available in this session**. The repo holds only
  `blender-tools/smartphone_scene.py`, and the kit lives in a zip you keep. The v7 column is therefore based on the **locked spec**
  (skill `locked-cartoon-short-style`), not on its code. Anything marked *(spec)* should be re-checked against the kit.
- The Blender product engine (`ttf3d`, skill `locked-3d-product-style`) is a different product, so it was left out of this comparison.

## 1. Architecture side by side

| | Tashi v7 *(spec)* | RicksClips V1.1 *(code)* |
|---|---|---|
| Renderer | Three.js r164, headless Chrome, frame by frame, **final pixels** | Three.js r165 headless Chromium as a **preview/animatic** (540×960 default). The final look is meant to come from a Blender "look pass" on an NVIDIA GPU |
| Source of truth | Per-story files: `script.json`, `shots.py` (cues), `world.ts`, `people.ts`, `story.ts` | One `film.json` (places, cast, takes, stations, acts, fx, sound), baked by `film_plan.py` into per-frame camera + performance |
| Sets | Hand-built per story in code, dressed with props, documents, vehicles | `place_kit.js`: generic room/shop/street boxes. `autofilm.py` generates sets from script keywords (fast to make, plain to look at) |
| Characters | Flat 2D cards: round cream heads, thick outlines, stick limbs, outfits, expressions, poses *(spec)* | vector2d SVG rig: **150 cast characters**, 14 body forms, 3 sizes, outfit library (~500), 7 face families with hundreds of faces, visemes, blinks, ~60 poses, real hand grips, held 3D props, lying/kneeling, walk legs, head pop |
| Camera | 15 named moves, a new shot every 1–3 s, each starting on a spoken word, whip pans at scene changes | Stations (W/M/C/P/O framings) inside long continuous takes; smootherstep travels, rest creep, impact kicks, look/cling re-aiming. Targets **~0.4 cuts per 10 s** |
| Look | Two-tone toon, fading ink outlines, lens DOF, bloom, neutral tone map, film grade, anti-shimmer rules | Preview toon + placeholder moods/fx; "preview light is approximate" (their docs). Final grade only in Blender |
| Captions | Locked two-line typographic layout, accent word in serif italic, no box | One word at a time in a band (built for Bangla) |
| Voice | Chatterbox built-in voice A + Pocket TTS for characters, Whisper alignment | Bring your own track; Fish Audio TTS (paid API) optional; `audio_probe.py` finds speech pockets/loudness and drives kicks and fx |
| QC | `chk.py` contact sheets (subject cut off, hidden, too small, face in caption zone), look at every shot | **42 automatic gates** (camera speed/rests/cuts, framing, story subject on screen, acting density, interpenetration) + storyboard HTML |
| Render cost | 13–17 s per frame per browser on 2 cores → 4–5 h per 60 s *(spec)* | Animatic is fast. The final needs Blender + NVIDIA |
| Platform | Chrome + Node + Python | Windows/NVIDIA-first (`render_gpu.mjs` measured on an RTX 2070, D3D11); Blender look pass needs CUDA/OptiX |
| Size / hygiene | Kit zip ~2.5 MB | ~1 GB clone; 847 MB of episodes, `_archive/`, 150–170 KB rulebooks tuned to one creator's taste |

## 2. Your questions

**Which engine produces better character animation? RicksClips, clearly.** Its rig handles real hand grips around props, kneeling and lying,
walk legs, lip-sync visemes, blinks, a head pop on every face change, and costume shading. The cast library is far larger than a
per-story `people.ts`. In the test, the same Major card went proud → smirk-and-point → strain → cheer → jaw-drop → wail, with no new drawing work.
*Caveat:* I have not seen v7's `people.ts` code, so its pose count is unknown.

**Which has better 3D environments? Tashi v7.** RicksClips' three.js sets are generic boxes (see their Law 11 animatic), and its good
look depends on a Blender pass you cannot run on a Mac without rework. v7's per-story dressed sets with toon, ink, DOF, bloom and grade
are already the final image.

**Which has better camera movement?** It depends on the format:
- **v7 for Shorts pacing and cinematic vocabulary.** Named moves, 1–3 s shots on spoken words, dolly zoom, rack focus, macro.
- **RicksClips for camera physics and measurement.** Smootherstep travel, never-dead rests (creep), impact kicks, and measured
  speed/rest targets. Its long-take, few-cuts grammar (0.4 cuts/10 s) contradicts your locked style, so do not adopt that part.

**Which has better facial expressions? RicksClips, by a wide margin.** It has hundreds of faces across 7 families (meme, female, elder,
baby, teen, villain, monster), in-betweened "kit faces" whose brows ease between states, plus visemes and blinks.

**Which produces better cinematic results?** **v7 today.** RicksClips' committed renders are animatics; its cinematic finish lives in an
NVIDIA-only Blender pass. The best result is v7's picture with RicksClips' characters, which is what the 8 s test does.

**Which is easier to create new scenes with? RicksClips.** One `film.json`, `autofilm.py` turns a script into sets, staging and a gated
plan, and the gates say what to fix. The price is generic sets. v7 needs a hand-written `world.ts` + `story.ts` per story.
The test uses a middle path: one plan file (`shots.mjs`) with word cues, named moves and acts, under 70 lines for 5 shots.

**Which is better optimised for your Mac? v7, and the hybrid built here.** Both are Three.js in Chrome; on Apple Silicon, Chrome draws
WebGL through Metal (ANGLE). RicksClips' fast path targets Windows/NVIDIA, and its final pass assumes an NVIDIA GPU in Blender.
Measured here: the hybrid renders a full-size 1080×1920 frame with DOF, bloom and grade in **~1.2 s on one software-GL browser, 0.43 s/frame with
three browsers on 4 CPU cores**. Your spec quotes 13–17 s/frame for v7, so the kit is worth profiling (supersampling, shadow-map size,
or the per-frame screenshot path are the usual causes). On a Mac, `node render.mjs --full --gpu` uses the GPU.

## 3. Licence and attribution (checked)

- RicksClips is **CC BY 4.0** (root `LICENSE`, skill `LICENSE.txt`, `CITATION.cff`). You may copy and adapt it, including
  commercially, with **attribution**: credit "RicksClips Animation Skill" by Nur Mohammad Duari (Viral Shorts by CB), link the licence,
  and say it was modified. No ShareAlike, so your own code stays yours. Vendored three.js is MIT.
- For videos showing characters drawn with the package, put this line in the description:
  *Character rig: "RicksClips Animation Skill" by Nur Mohammad Duari, CC BY 4.0. Modified.*
- **Do not reuse:**
  - `library/style/ricksclips-dna/rea-video/*/sfx/*.wav` (cut from named third-party videos)
  - reference frames under `library/reference/` and `references/`
  - any cast-sheet character depicting a real or famous person ("famous figures" sheet)
  
  CC BY covers only what the licensor owns.
- The project openly targets another creator's ("Rick's Clips") look and calibrates its gates on that creator's videos. Use the
  **mechanisms**, not that creator's style targets. Recalibrate the gates on your own best-performing videos.
- This is a reading of the licence text, not legal advice.

## 4. What to merge, improve, or keep separate

**Merge (high value, low risk):**
1. **The vector2d character package**, vendored unchanged with its NOTICE, as the source of v7's cards through a small adapter in
   `people.ts`. Costumes become data (`outfit: 'armyOfficer', outfitPal: {...}`), and faces/poses become state strings. This is the biggest win.
2. **Poses + grips** (`poses.mjs`, `grips.mjs`): hands that close around held props.
3. **Head pop on face change**, plus **visemes and blinks** for character lines (your voiced characters currently have no lip-sync *(spec)*).
4. **Automatic gates** alongside `chk.py`: head in caption zone, head cut by edge, subject of each sentence on screen,
   pose/face changes per 10 s, camera speed peak, shots < 0.5 s or > 3 s, shots not starting on a word. In the test, a gate caught a
   real bug (emus on screen only 70 % of "The emus won"), which was fixed before the full render.
5. **Camera bake helpers**: smootherstep travel, rest creep, the 8-frame alternating impact kick.

**Improve in your engine:**
- Light the cards like the sets: a two-tone ramp on the costume, never on the face (RicksClips `costume_shade`). In the test the cards
  are only tinted, so they look slightly flatter than the world.
- Profile render speed (see §2).
- Let `audio_probe`-style loudness drive impact kicks and fx automatically.

**Keep separate / do not merge:**
- The Blender look pass and `render_gpu.mjs` (NVIDIA-first), `autofilm.py` generic sets, one-word Bangla captions, Fish Audio TTS.
- RicksClips' long-take camera grammar and "Rick" targets (they conflict with your locked 1–3 s cutting).
- Its rulebooks, agents and `_archive/`/episodes (1 GB, tuned to another creator).
- `ttf3d` (product renders): unrelated, untouched.

## 5. The 8-second test

`integrations/ricksclips-eval/deliver/emu_war_test_v1.mp4`: "In 1932, Australia sent its army after emus. Two machine guns.
Ten thousand bullets. The emus won." (verified; see that folder's README for sources).
There are 5 shots with 5 named moves (aerial crane down → over-the-shoulder rack focus → low-angle orbit → macro product tracking → dolly zoom with an impact kick).
The Major is a RicksClips rig character in an original costume, the emus are original cards, and the picture, captions and audio follow v7.
Gates: see `integrations/ricksclips-eval/review/gate_report.md`.

**Known flaws in the test:**
- The rounds in the macro read a bit like crayons.
- In s3 the Major's cheer arm briefly crosses his face.
- The palette is very warm.
- The cards are tinted but not toon-shaded.
- Motion was checked on stills and contact sheets, not watched; audio was checked by measurement.

**Next step if approved:** attach `toons_engine_kit_v7.zip` so I can port the character package into the real v7 `people.ts`
behind an adapter. Then render this same scene in both engines for a true A/B before any full production.

## 6. Full Short built with the hybrid (after the test was approved)

`integrations/ricksclips-eval/film60/`: "The Emu War", ~66.5 s, 40 shots, all 15 v7 moves, 5 places (farm, office, camp, dam, road),
5 rig characters plus an original emu herd, lip-sync on the 4 character lines, blinks, story events (fence post, gun jam, stamps).
Gates: 46 PASS, 6 WARN (explained in the gate report), 0 FAIL. Full-size render of the whole film: about 15 minutes in the cloud
(3 software-GL browsers on 4 cores). New in the engine for the film, all inside `film60/`: multi-character acts, viseme lip-sync from
Whisper word timings, blink variants, emu herd behaviours (graze, path, scatter, overtake, formation), truck-relative cameras,
arc/360° orbits, handheld noise, whip pans with motion blur at scene changes only, story-event animations, and a "subject OR action"
story gate for montage lines.
