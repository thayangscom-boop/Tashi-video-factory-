# The City of Light

A 63 second vertical 3D story, built entirely in code (Three.js, rendered frame by frame).

1. `npm install`
2. `python3 voice.py <models dir>` makes the voice and `timing.js` (watch for "OOV word skipped": the voice silently drops those words)
3. `npm run build && node render.js cues`
4. `python3 sound.py` makes the score, effects and mix
5. `node render.js snaps 0.5` for one still per shot
6. `node render.js frames <worker> <workers>` renders frames (resumable), then encode at 24 fps with `build/mix.wav`

Story: `script.json`. Shots: `src/film.js`. Sets: `src/sets.js`. Cast: `src/chars.js`.
