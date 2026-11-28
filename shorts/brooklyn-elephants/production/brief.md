# Why 21 elephants crossed the Brooklyn Bridge — production brief

**Format:** 9:16, 1080×1920, 30 fps, 66.2 s, cut to the user's voiceover (`audio/voiceover.mp3`).
**Style:** the RicksClips-style reference clips the user supplied: white-headed cartoon cast on the claude-3d-animated-shorts engine, saturated painterly lighting (golden hour, dusk, night), richly dressed sets, word-timed captions with yellow hot words, story cards, stamps and lower-thirds.
**Facts:** `production/script.md` (death toll and camel count vary by source, so the script says "about a dozen" and "camels"; Jumbo is not claimed).

## Build
```
python3 make_timeline.py                         # timeline.json from audio/transcript.json
/home/user/.venv-tts/bin/python make_audio.py    # audio/mix.wav (synthesized SFX + music + voice)
./stills.sh 1.2 4.2 ...                          # QC stills -> out/sheet.jpg
node render.cjs out/silent.mp4 1080 1920 30      # full render, then mux audio with ffmpeg
```
All sets, the bridge, the elephants and camels are original and procedural (`sets.js`, `animals.js`); characters are in `cast.js`.
