# Gate report: He Sold the Eiffel Tower (Short)

29 PASS, 6 WARN, 0 FAIL of 35 · 44 shots · 61.87 s

| group | gate | value | target | status | from |
|---|---|---|---|---|---|
| framing | first character face, s | 0 | <= 1.5 (RicksClips) | **PASS** | RC |
| framing | frames with a character face, % | 73 | >= 45 (RicksClips 45-68) | **PASS** | RC |
| framing | head centres inside the caption zone, % of heads | 0.7 | <= 3 (v7: faces above y 1290) | **PASS** | v7+RC |
| framing | shots with a face in the caption zone | s31,s40 | none | **WARN** | v7 |
| framing | heads cut by the frame edge, % | 8 | <= 13 (RicksClips) | **PASS** | RC |
| framing | head width / frame width, median | 0.13 | about 0.25 (RicksClips 0.16-0.52) | **PASS** | RC |
| camera | image speed median, px/f (720x1280) | 2.68 | 2-8 (RicksClips 4.1; a fast Short sits high) | **PASS** | RC |
| camera | image speed p90, px/f | 11.2 | <= 27 (RicksClips 23) | **PASS** | RC |
| camera | image speed peak outside whip pans, px/f | 59.9 | <= 60 (RicksClips) | **PASS** | RC |
| camera | dead still frames, % | 10.3 | <= 21 (RicksClips); v7: every shot moves | **PASS** | RC+v7 |
| camera | shots under 0.5 s | 0 | 0 (v7 shots.py) | **PASS** | v7 |
| camera | shots over 3 s | 0 | 0 (v7: 1-3 s; the last shot may hold) | **PASS** | v7 |
| camera | shots not starting on a spoken word | 0 | 0 (v7) | **PASS** | v7 |
| camera | v7 moves used (15 incl. crane up/down, dolly in/out) | 17/17 | all (v7: use all 15 across a film) | **PASS** | v7 |
| camera | whip pans inside one place | 0 | 0 (v7: whip pans only at scene changes) | **PASS** | v7 |
| camera | cuts per 10 s | 7 | 3-8 (v7 1-3 s shots; RicksClips long-take 0.4 does not apply) | **PASS** | v7 |
| story | l01 "He sold the Eiffel Tower to a scrap de": any of conman/dealer/tower on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l02 "You see it's 1925 and a con man in Par": any of cafe/conman/newspaper/tower on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l03 "Most people turn the page He sees a bu": any of conman on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l04 "So he prints fake government letterhea": any of conman/letter/salon/dealer on screen, % | 99 | >= 90 (RicksClips) | **PASS** | RC |
| story | l05 "He tells them the government is tearin": any of conman/engraving/dealer on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l06 "And it has to stay secret or the publi": any of conman/dealer2 on screen, % | 61 | >= 90 (RicksClips) | **WARN** | RC |
| story | l07 "He even drives them to the tower in a ": any of limo/conman/tower on screen, % | 62 | >= 90 (RicksClips) | **WARN** | RC |
| story | l08 "One dealer desperate to make his name ": any of dealer on screen, % | 97 | >= 90 (RicksClips) | **PASS** | RC |
| story | l09 "Then the con man sighs that officials ": any of conman/dealer/cash on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l10 "He takes the money the bribe and the f": any of conman/train on screen, % | 94 | >= 90 (RicksClips) | **PASS** | RC |
| story | l11 "The dealer waits for his tower Nothing": any of dealer on screen, % | 97 | >= 90 (RicksClips) | **PASS** | RC |
| story | l12 "And he's so embarrassed he never tells": any of dealer on screen, % | 82 | >= 90 (RicksClips) | **WARN** | RC |
| story | l13 "So the con man comes back to Paris and": any of conman on screen, % | 98 | >= 90 (RicksClips) | **PASS** | RC |
| story | l14 "This time the buyer goes straight to t": any of buyer2/conman on screen, % | 71 | >= 90 (RicksClips) | **WARN** | RC |
| story | l15 "The tower is still standing by the way": any of tower on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l15b "He was finally caught ten years later ": any of conman on screen, % | 97 | >= 90 (RicksClips) | **PASS** | RC |
| story | l16 "Turns out the bigger the lie the fewer": any of conman on screen, % | 98 | >= 90 (RicksClips) | **PASS** | RC |
| acting | l05: speaker conman on screen while talking, % | 62 | >= 80 | **WARN** | new |
| acting | pose or face changes per 10 s of a character on screen (excl. lip-sync, blinks) | 15.2 | >= 4 (RicksClips 4.5) | **PASS** | RC |

RC = RicksClips measured target, v7 = Tashi locked style rule. Projection only (no occlusion test).
