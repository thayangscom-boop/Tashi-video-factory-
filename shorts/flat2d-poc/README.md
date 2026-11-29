# Flat 2D character in a fully 3D world — proof of concept

**Look:** FLAT 2D cartoon characters (white oval head, thick black outline, flat black suit, thin limbs, mittens) living inside a REAL 3D environment
(geometry, depth, parallax, occlusion, cast shadows, lights, bloom, depth of field). The character is never lit, shaded or modelled in 3D.

**Scene (9.9 s):** a businessman enters a 3D office through glass doors, walks toward camera, pulls out a chair, sits, opens a laptop, and reacts
with a big surprised expression as the sales chart crashes. Wide -> medium profile -> over-the-shoulder -> close-up.

## How it works
- `puppet.js` — the 2D cut-out rig. Every body part is a hand-drawn (canvas) outlined sprite on a flat plane, layered a few millimetres apart.
  The whole puppet turns to face the camera (yaw only) and picks a **side / front / back** drawing from its walking direction (a quick 2D squash flip between).
  Walk cycles, 2-bone IK for hands and feet (reach the chair, lid, sit), a live-drawn face (lids, pupils, brows, mouth, blink, sweat, "!" and shock lines).
  Materials are unlit `MeshBasicMaterial`: colour comes only from the drawing (plus a gentle screen-glow tint), so it stays flat.
- `office.js` — the 3D set: floor-to-ceiling windows onto a lit dusk city, desk rows with monitors and chairs (procedural + CC0 Poly Haven / Kenney props),
  plants, shelves, cabinets, pendants and ceiling panels, glass doors, whiteboard, sun shafts and dust motes; a hero desk with a procedural laptop whose lid hinges open and whose screen is a live canvas.
- `main.js` — choreography, camera, grade; same frame protocol as the other projects (`window.frame(t)`).
- `make_audio.py` — synthesized sound (room tone, doors, footsteps locked to the walk cycle, chair roll, laptop, alert, gasp sting).

## Build
```
./stills.sh 1.5 4.9 7.6 8.9                      # QC stills -> out/sheet.jpg
node render.cjs out/silent.mp4 1080 1920 30      # render (CHROME / CHROME_ARGS as in stills.sh)
/home/user/.venv-tts/bin/python make_audio.py    # audio/mix.wav
ffmpeg -i out/silent.mp4 -i audio/mix.wav -c:v libx264 -crf 22 -c:a aac -shortest out/flat2d-poc.mp4
```
Existing projects and skills were left untouched; this folder reuses their frame protocol, post chain and the chicago-v3 material helpers.
