# Reference style study: six cartoon true-story Shorts (2026-11-30)

Six reference Shorts supplied by Tashi were measured frame by frame (1 fps sheets, 5 fps transition strips, full-size frames) and
word by word (Whisper word timings). The references are another creator's work: **we copy the format and craft, never their stories,
scripts, characters, voice or audio.** The reference files are not stored in this repository.

| | r1 mine | r2 prison | r3 space | r4 lottery | r5 bell | r6 bomb | **target for us** |
|---|---|---|---|---|---|---|---|
| Length | 61.1 s | 55.4 s | 61.3 s | 57.8 s | 59.6 s | 59.2 s | **58–62 s** |
| Words | 231 | 218 | 204 | 200 | 220 | 213 | **205–230** |
| Speaking rate | 3.79 w/s | 3.94 | 3.36 | 3.49 | 3.71 | 3.62 | **3.6–3.8 w/s** |
| Pauses > 0.3 s | 4 | 2 | 9 | 7 | 14 | 2 | **< 6; none over 0.45 s** |
| Voice from frame 1 to the end | yes | yes | yes | yes | yes | yes | **yes** |
| Hard cuts | 16 | 2 | 9 | 1 | 1 | 9 | **few; dissolves instead** |
| Loudness | −14.1 LUFS | −14.2 | −14.1 | −14.1 | −14.2 | −14.2 | **−14 LUFS** |
| Music bed under voice | −10.9 dB | −8.8 | −7.3 | −7.4 | −8.6 | −11.0 | **about −9 dB, never silent** |
| Resolution | 720×1280 30 fps | all the same | | | | | 1080×1920 30 fps (ours is sharper) |

## Script (identical structure in all six)
1. **Cold-open hook, frame 1, no title:** a backwards or impossible action stated as plain fact, with "he/they", never a name.
   "He loaded the shotgun with gold and fired it into the walls of the mine." "If you flush the toilet on a spaceship, you'll never make it back to Earth."
2. **"You see,"** one or two sentences of context (era, stakes).
3. **Present-tense story** linked with "So", "Then", "But", "The next morning". Dialogue is spoken **inline by the narrator** with a
   quick tone change ("Congrats! You're the first guy to ever break back in."). A skeptic reacts (buddy, captain, cellmate, neighbours).
4. **Turn question:** "But why?", "So what's in there?", "Wait, practiced?", "But how do you get lost from one flush?"
5. **"Well,"** reveal, naming the real thing ("it's called salting", "it's called flying thunder").
6. **Punchline image and stop.** No summary, no call to action, no outro card.
Casual words (bucks, gotta, guy), dry humour, short sentences.

## Picture
- **Characters:** flat 2D cut-outs with round heads, thick dark outlines, dot or lidded eyes, huge expressions (sweat drops, jaw drops),
  stick limbs, oval bodies, costume = role and era. They are **lit by the scene** (warm lantern on one side, cool rim on the other),
  stand on the ground with soft contact shadows, and often lean into the lens for close-ups. Mouths move on dialogue.
- **Sets:** fully built, dense 3D worlds. Two looks appear: rich realistic/PBR (mine, space, samurai camp, prison) and painted cel-shaded
  with bold outlines (lottery, bell). Always **cinematic lighting**: lanterns, practical lamps, moonlight, light shafts, warm against cool,
  soft depth of field, fog for depth. Props and in-world text everywhere (newspaper "MILLIONAIRE TOMORROW", screens "NO FLUSHING TONIGHT",
  "OFF COURSE", "OUR WINNERS", a death certificate).
- **Explainers inside the world:** cross-sections (graves underground, the tunnel under the street), close-ups of the hidden mechanism
  (flake under a magnifier, fuse wound on a spool, the toilet hose to space), screens and maps.
- **Shot rhythm:** a new framing every 2–3 seconds, but **mostly without hard cuts**. The camera keeps moving (slow push-ins, gentle
  pull-backs, tilts, slow orbits, fly-overs), and scenes change with a **short 0.2–0.3 s dissolve** or a match move into an object.
  Motion is calm and smooth (60–90 % of frames are near-still to the eye); no shaking, no whip pans.
- **Final frame:** the payoff image, big and clear.

## Captions
- **1–2 words at a time**, exactly on the spoken word, punctuation kept ("salting.", "Congrats!").
- Heavy white sans (about Inter Black), **thin black outline plus soft shadow, no box**.
- Centred, baseline at about **70 % of the frame height**, cap height about 3 % of the frame (≈ 64 px at 1080×1920).
- No logos, no location labels, no title card during the video.

## Sound
- One fast, confident narrator, mid-low male voice, energetic but not shouty; small tone changes for dialogue.
- Light music bed the whole way (plucks/marimba/strings), **7–11 dB under the voice**, never a silent gap.
- Sound effects on actions (gunshot, rumble, bell, explosion, cash), whooshes on transitions.

## What changes in our engine (film_dazzle and later)
| Area | Before (Mike/Wojtek) | Now |
|---|---|---|
| Script | narrator + separate character voices | Rick formula; narrator voices all dialogue inline |
| Pace | ~3.3 w/s with gaps | 3.6–3.8 w/s, gaps ≤ 0.12 s |
| Captions | two-line serif-accent layout | 1–2 words, Inter Black, outline + shadow, y ≈ 70 % |
| Labels | place/year labels | none |
| Transitions | hard cuts + whip pans | 0.25 s dissolves, continuous moves |
| Music | none | original procedural bed, about −9 dB under voice |
| Loudness | −11.6 to −11.8 LUFS | −14 LUFS (reference level) |
| World | realistic | realistic + reference-style practical lights, fog, stronger warm/cool |
