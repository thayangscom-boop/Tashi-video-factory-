# Gate report: The Emu War (full Short)

29 PASS, 6 WARN, 0 FAIL of 35 · 31 shots · 60.53 s

| group | gate | value | target | status | from |
|---|---|---|---|---|---|
| framing | first character face, s | 0 | <= 1.5 (RicksClips) | **PASS** | RC |
| framing | frames with a character face, % | 39 | >= 45 (RicksClips 45-68) | **WARN** | RC |
| framing | head centres inside the caption zone, % of heads | 0 | <= 3 (v7: faces above y 1290) | **PASS** | v7+RC |
| framing | heads cut by the frame edge, % | 5 | <= 13 (RicksClips) | **PASS** | RC |
| framing | head width / frame width, median | 0.17 | about 0.25 (RicksClips 0.16-0.52) | **PASS** | RC |
| camera | image speed median, px/f (720x1280) | 2.17 | 2-8 (RicksClips 4.1; a fast Short sits high) | **PASS** | RC |
| camera | image speed p90, px/f | 6.5 | <= 27 (RicksClips 23) | **PASS** | RC |
| camera | image speed peak outside whip pans, px/f | 36.3 | <= 60 (RicksClips) | **PASS** | RC |
| camera | dead still frames, % | 12 | <= 21 (RicksClips); v7: every shot moves | **PASS** | RC+v7 |
| camera | shots under 0.5 s | 0 | 0 (v7 shots.py) | **PASS** | v7 |
| camera | shots over 3 s | s31 3.36 | 0 (v7: 1-3 s; the last shot may hold) | **WARN** | v7 |
| camera | shots not starting on a spoken word | 0 | 0 (v7) | **PASS** | v7 |
| camera | v7 moves used (15 incl. crane up/down, dolly in/out) | 15/17 missing: dolly out, whip pan | all (v7: use all 15 across a film) | **WARN** | v7 |
| camera | whip pans inside one place | 0 | 0 (v7: whip pans only at scene changes) | **PASS** | v7 |
| camera | cuts per 10 s | 5 | 3-8 (v7 1-3 s shots; RicksClips long-take 0.4 does not apply) | **PASS** | v7 |
| story | l01 "He painted his warship in giant black ": any of painter/hullSide on screen, % | 96 | >= 90 (RicksClips) | **PASS** | RC |
| story | l02 "You see it's 1917 and German submarine": any of gray/tip on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l03 "Gray paint isn't hiding anyone": any of gray/tip on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l04 "So a painter serving in the navy tells": painter on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l05 "The admirals stare at his sketches A z": any of admiral/admiral2 on screen, % | 95 | >= 90 (RicksClips) | **PASS** | RC |
| story | l06 "But they're desperate so they give him": any of sketch/admiral on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l07 "He carves little wooden ships gets the": any of turntable/painter on screen, % | 93 | >= 90 (RicksClips) | **PASS** | RC |
| story | l08 "Weeks later real ships are leaving por": harbour on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l09 "Out at sea a submarine captain raises ": any of captain/target on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l10 "So he lines up his shot aims ahead of ": any of captain/target on screen, % | 83 | >= 90 (RicksClips) | **WARN** | RC |
| story | l11 "And the torpedo passes right behind it": target on screen, % | 90 | >= 90 (RicksClips) | **PASS** | RC |
| story | l12 "Wait how do you miss a zebra": captain on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l13 "Well it's called dazzle camouflage": target on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l14 "Torpedoes are slow so you aim where th": target on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l15 "The stripes break up the bow the stern": any of target/bow/stern on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l16 "Britain painted thousands of ships thi": convoy on screen, % | 71 | >= 90 (RicksClips) | **WARN** | RC |
| story | l17 "You can see them perfectly You just ca": any of convoy/target on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| acting | l04: speaker painter on screen while talking, % | 100 | >= 80 | **PASS** | new |
| acting | l05: speaker admiral on screen while talking, % | 95 | >= 80 | **PASS** | new |
| acting | pose or face changes per 10 s of a character on screen (excl. lip-sync, blinks) | 2.6 | >= 4 (RicksClips 4.5) | **WARN** | RC |

RC = RicksClips measured target, v7 = Tashi locked style rule. Projection only (no occlusion test).
