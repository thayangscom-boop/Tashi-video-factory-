---
name: locked-blender-premium-look
description: Use for any Tashi T. Films Short or video rendered in Blender in the locked premium look (approved 2026-12-02): flat 2D RicksClips characters lit inside a realistic, richly detailed 3D room, warm red-amber practical lamps against cool dusk, final cinematic grade.
---
# Locked look: Blender premium (approved by Tashi, 2026-12-02)

Reference implementation: `integrations/ricksclips-eval/blender_test/` (`scene_salon_v6.py`, `grade.py`, `card_normal.py`,
`make_tex.py`, `fetch_assets.py`, `ASSETS.md`). Approved frame: `out/blender_test_v8_final.png` (not in git; re-render with the script).
Do not change this look without Tashi's approval.

## Engine
- Blender 5.3 as a Python module (`pip install bpy` in a venv), **Cycles CPU**, OpenImageDenoise, adaptive sampling, AgX view
  transform with "AgX - Medium High Contrast", exposure about 0.7. Blender's compositor needs a GPU here, so all post is `grade.py`.
- 9:16 at 1080x1920 (approved still: 128 samples, about 10 min/frame on 4 CPU cores). Video frames: drop samples (24-48) and rely on the denoiser.

## World (realism)
- **Photo-scanned CC0 materials** from Poly Haven (2k where the camera is close): herringbone parquet, walnut veneer (tinted dark),
  dark panelled wood wainscot, jacquard wall fabric (re-tinted deep green), velvet, leather, plaster. Box-projected in object space, metres.
- **Real models** for props and furniture (Poly Haven CC0, glTF), never primitive stand-ins where a model exists.
- **Dense dressing in every visible zone**: ceiling (coffered dark-wood beams + ornate cream/gold panels), walls (crown, wainscot,
  picture frames, sconces, calendar), surfaces (clutter: books, candlestick, clock, lighter, photo frame, plant), floor (rug with thickness + fringe).
- **Window = depth**: dusk sky HDRI tinted blue + an original painted building facade with warm lit windows (no modern cars or signs).
- Original 2D art (paintings, letters, posters) drawn with PIL in `make_tex.py`; paintings get brush strokes + canvas bump.
- Camera: three-quarter view into the room (never flat at a wall), 24-27 mm, f/4 depth of field, character in the middle third.

## Light
- Warm **red-amber practicals** (light colour about (1.0, 0.4, 0.18)): cream fabric shades glowing soft amber, wall sconces, table lamp,
  desk lamp kept moderate (no blown paper). Low fill. Cool blue dusk from the window as the counter-colour.
- Character key: soft warm area light from the lamp side; faint cool rim from the window side.

## Characters
- RicksClips cards (CC BY 4.0) rasterised at 2x (`rasterize.mjs`), drawn on planes in the scene, emission about 0.03 only, so the lamps light them.
- **Inflated normal map** from the silhouette (`card_normal.py`) so the light wraps the head, hat and body; the drawing stays 2D.

## Grade (`grade.py`, every frame identically)
Bloom from highlights (x0.16) + faint warm halation; S-curve (gamma 1.12, k 1.6), blacks near 0; split toning (cool shadows, warm gold
highlights); saturation +8-33 % weighted to mid-tones; vignette; unsharp mask; fine grain.

## Still to respect from the other locked rules
Reference-style script formula, one narrator, 1-2 word captions (added in post), dissolves, music bed, -14 LUFS, 35 hashtags, 20 tags,
no em dashes, facts checked and sourced, no real voices cloned, no copying of other creators' characters or shots.
