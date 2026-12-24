# The City of Light, stick cartoon version

A 65 second vertical short: flat ink stick characters in 3D toon sets, built in code (Three.js) and rendered frame by frame at 30 fps.

1. `npm install`
2. `python3 voice.py <models dir>` makes the voice (Supertonic stock voices, each line checked by speech-to-text) and `timing.js`
3. `./snap.sh 0.5 9x4` builds and makes a sheet with one still per shot
4. `python3 sound.py` makes the effects and mix (no music)
5. `node render.js frames <worker> <workers>` renders frames (resumable), then encode with `build/mix.wav`

Cast: `src/stick.js`. Shots and captions: `src/film.js`. Sets: `src/sets.js`. Look: `src/lib.js`.
