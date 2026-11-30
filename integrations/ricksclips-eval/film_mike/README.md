# Mike the Headless Chicken (1945–1947): full Short, hybrid engine

Second True Story Toons Short built with the hybrid engine (Tashi v7 look + RicksClips character rig, gates and camera ideas).
Lives beside `film60/` (The Emu War) and touches nothing else.

**Deliverable:** `deliver/mike_v1.mp4` (1080×1920, 30 fps, ~64 s), `deliver/mike_v1_cover.png`, `deliver/PUBLISH.md`.
**Review:** `review/contact_sheet_v2.png`, `review/gate_report.md`, `review/check_1fps.png`.

## Look: flat 2D characters in a realistic 3D world (requested 2026-11-30)
Characters are unchanged from the Emu War (RicksClips rig cards, exact drawn colours, not tone-mapped). The world is converted by
`scene/realism.js`: physically based materials with procedural detail/normal/roughness maps per surface (wood, plaster, tin, canvas,
rock strata, dirt, asphalt, metal, tile), no ink outlines, displaced rock mesas, leaf-card trees, dry grass, a physical sky
(Rayleigh/Mie) with image-based lighting, ACES filmic tone mapping, 4K soft shadows and ambient occlusion (GTAO).
`?toon` in the page URL renders the old v7 toon world for comparison. Cost: about 3 s per frame per browser (toon: about 1.2 s).

## Story and sources (only facts that several sources agree on)
- Fruita, Colorado, 10 September 1945: farmer Lloyd Olsen was butchering chickens; one rooster survived the axe, which had left most of
  the brain stem (the part that runs breathing and digestion).
- Olsen named him Mike and fed him with a dropper; he was examined at the University of Utah.
- A sideshow promoter took him on tour across the US; it cost 25 cents to see him.
- He lived about 18 months. In March 1947, in a Phoenix motel, he choked; the syringe used to clear his throat had been left at the
  previous show.
- Guinness World Records lists him as the longest surviving headless chicken; Fruita holds a festival for him every year.
- Not used (disputed): the "mother-in-law dinner" story, "$4,500 a month" earnings, his exact age, the insurance figure.
- Sources: Britannica, Time, Guinness World Records, Scientific American blog, Ripley's, Mental Floss, Colorado Sun (festival listing),
  Wikipedia.

Character lines (farmer, scientist, promoter, kid) are dramatised, not quotes. People are generic cartoon designs, not likenesses.
Mike is drawn as a clean cartoon (rounded neck, no gore). The record certificate prop is generic (no Guinness branding).

## Voices
Narrator: Chatterbox built-in voice (exaggeration 0.6, cfg 0.4). Characters: stock Pocket TTS voices (farmer `paul`, scientist `jean`,
promoter `marius`, kid `eponine`). Whisper checked every line; lines 2, 17 and 19 were re-taken after mis-hearings.

## Build
Same commands as `film60/README.md` (bake cards, voices, align, gates, sheet, full render, mix, ffmpeg).
