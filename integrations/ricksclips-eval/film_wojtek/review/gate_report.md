# Gate report: The Emu War (full Short)

39 PASS, 6 WARN, 0 FAIL of 45 · 31 shots · 63.07 s

| group | gate | value | target | status | from |
|---|---|---|---|---|---|
| framing | first character face, s | 0 | <= 1.5 (RicksClips) | **PASS** | RC |
| framing | frames with a character face, % | 86 | >= 45 (RicksClips 45-68) | **PASS** | RC |
| framing | head centres inside the caption zone, % of heads | 3.6 | <= 3 (v7: faces above y 1290) | **WARN** | v7+RC |
| framing | shots with a face in the caption zone | s03,s27,s28 | none | **WARN** | v7 |
| framing | heads cut by the frame edge, % | 2 | <= 13 (RicksClips) | **PASS** | RC |
| framing | head width / frame width, median | 0.11 | about 0.25 (RicksClips 0.16-0.52) | **PASS** | RC |
| camera | image speed median, px/f (720x1280) | 2.53 | 2-8 (RicksClips 4.1; a fast Short sits high) | **PASS** | RC |
| camera | image speed p90, px/f | 11.3 | <= 27 (RicksClips 23) | **PASS** | RC |
| camera | image speed peak outside whip pans, px/f | 45.2 | <= 60 (RicksClips) | **PASS** | RC |
| camera | dead still frames, % | 9.9 | <= 21 (RicksClips); v7: every shot moves | **PASS** | RC+v7 |
| camera | shots under 0.5 s | 0 | 0 (v7 shots.py) | **PASS** | v7 |
| camera | shots over 3 s | s16 3.094, s18 3.31, s28 5.238 | 0 (v7: 1-3 s; the last shot may hold) | **WARN** | v7 |
| camera | shots not starting on a spoken word | 0 | 0 (v7) | **PASS** | v7 |
| camera | v7 moves used (15 incl. crane up/down, dolly in/out) | 17/17 | all (v7: use all 15 across a film) | **PASS** | v7 |
| camera | whip pans inside one place | 0 | 0 (v7: whip pans only at scene changes) | **PASS** | v7 |
| camera | cuts per 10 s | 4.8 | 3-8 (v7 1-3 s shots; RicksClips long-take 0.4 does not apply) | **PASS** | v7 |
| story | l01 "During World War Two the Polish army p": bear on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l02 "And he earned it": bear on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l03 "Iran 1942 Polish soldiers on their way": any of boy/cub/soldier on screen, % | 99 | >= 90 (RicksClips) | **PASS** | RC |
| story | l04 "They took the cub with them and named ": cub on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l05 "Easy little one Here's your milk": cub on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l06 "Wojtek grew up with the soldiers": bear on screen, % | 93 | >= 90 (RicksClips) | **PASS** | RC |
| story | l07 "He wrestled with them and he loved bee": bear on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l08 "Then the army had a problem": officer on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l09 "To take him to Italy Wojtek had to be ": any of bear/officer on screen, % | 95 | >= 90 (RicksClips) | **PASS** | RC |
| story | l10 "Name Wojtek Rank private Next": officer on screen, % | 80 | >= 90 (RicksClips) | **WARN** | RC |
| story | l11 "So the bear was officially enlisted": any of form/bear on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l12 "In 1944 his company reached Monte Cass": any of gun/monastery/crates on screen, % | 98 | >= 90 (RicksClips) | **PASS** | RC |
| story | l13 "Shells had to be carried from the truc": any of crates/soldier/soldier2/gun on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l14 "Soldiers said Wojtek joined in carryin": bear on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l15 "Look at him go": any of soldier2/bear on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l16 "He was promoted to corporal": bear on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l17 "His company even put a bear carrying a": badge on screen, % | 93 | >= 90 (RicksClips) | **PASS** | RC |
| story | l18 "After the war Corporal Wojtek retired ": any of bear/zooSign on screen, % | 96 | >= 90 (RicksClips) | **PASS** | RC |
| story | l19 "His old comrades came to visit": veteran on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l20 "Wojtek It's me": veteran on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l21 "When he heard Polish he would sit up h": bear on screen, % | 91 | >= 90 (RicksClips) | **PASS** | RC |
| story | l22 "Wojtek lived at the zoo until 1963": bear on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l23 "Today a bronze statue in Edinburgh sho": plinth on screen, % | 96 | >= 90 (RicksClips) | **PASS** | RC |
| story | l24 "A bear who went to war and came home a": plinth on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| acting | l05: speaker soldier on screen while talking, % | 100 | >= 80 | **PASS** | new |
| acting | l10: speaker officer on screen while talking, % | 80 | >= 80 | **WARN** | new |
| acting | l15: speaker soldier2 on screen while talking, % | 100 | >= 80 | **PASS** | new |
| acting | l20: speaker veteran on screen while talking, % | 100 | >= 80 | **PASS** | new |
| acting | pose or face changes per 10 s of a character on screen (excl. lip-sync, blinks) | 3.8 | >= 4 (RicksClips 4.5) | **WARN** | RC |

RC = RicksClips measured target, v7 = Tashi locked style rule. Projection only (no occlusion test).
