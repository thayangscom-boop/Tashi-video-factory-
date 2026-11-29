# Gate report: The Emu War (full Short)

46 PASS, 6 WARN, 0 FAIL of 52 · 40 shots · 66.53 s

| group | gate | value | target | status | from |
|---|---|---|---|---|---|
| framing | first character face, s | 0 | <= 1.5 (RicksClips) | **PASS** | RC |
| framing | frames with a character face, % | 65 | >= 45 (RicksClips 45-68) | **PASS** | RC |
| framing | head centres inside the caption zone, % of heads | 0 | <= 3 (v7: faces above y 1290) | **PASS** | v7+RC |
| framing | heads cut by the frame edge, % | 8 | <= 13 (RicksClips) | **PASS** | RC |
| framing | head width / frame width, median | 0.15 | about 0.25 (RicksClips 0.16-0.52) | **PASS** | RC |
| camera | image speed median, px/f (720x1280) | 4.32 | 2-8 (RicksClips 4.1; a fast Short sits high) | **PASS** | RC |
| camera | image speed p90, px/f | 29.2 | <= 27 (RicksClips 23) | **WARN** | RC |
| camera | image speed peak outside whip pans, px/f | 84.2 | <= 60 (RicksClips) | **WARN** | RC |
| camera | shots whose peak speed > 60 px/f | s23b 84, s25b 68 | none | **WARN** | RC |
| camera | dead still frames, % | 8.4 | <= 21 (RicksClips); v7: every shot moves | **PASS** | RC+v7 |
| camera | shots under 0.5 s | 0 | 0 (v7 shots.py) | **PASS** | v7 |
| camera | shots over 3 s | s11 3.085, s34 4.983 | 0 (v7: 1-3 s; the last shot may hold) | **WARN** | v7 |
| camera | shots not starting on a spoken word | 0 | 0 (v7) | **PASS** | v7 |
| camera | v7 moves used (15 incl. crane up/down, dolly in/out) | 17/17 | all (v7: use all 15 across a film) | **PASS** | v7 |
| camera | whip pans inside one place | 0 | 0 (v7: whip pans only at scene changes) | **PASS** | v7 |
| camera | cuts per 10 s | 5.9 | 3-8 (v7 1-3 s shots; RicksClips long-take 0.4 does not apply) | **PASS** | v7 |
| story | l01 "In 1932 Australia sent its army to fig": major on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l01 "In 1932 Australia sent its army to fig": emus on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l02 "And the bird won": major on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l03 "After World War One veterans were give": farmer on screen, % | 98 | >= 90 (RicksClips) | **PASS** | RC |
| story | l04 "They planted wheat Then the emus arriv": any of farmer/emus on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l05 "Thousands of them eating crops and sma": emus on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l05b "The farmers couldn't stop them": farmer on screen, % | 91 | >= 90 (RicksClips) | **PASS** | RC |
| story | l05b "The farmers couldn't stop them": emus on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l06 "We fought a war Send us machine guns": farmer on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l07 "The Minister of Defence said yes": any of minister/stamp on screen, % | 95 | >= 90 (RicksClips) | **PASS** | RC |
| story | l08 "Major Meredith Two gunners Two Lewis g": any of major/gunner1/gunner2/gun/tray on screen, % | 97 | >= 90 (RicksClips) | **PASS** | RC |
| story | l08b "The plan was simple Find the birds and": major on screen, % | 95 | >= 90 (RicksClips) | **PASS** | RC |
| story | l09 "They hid near a huge flock and waited": major on screen, % | 94 | >= 90 (RicksClips) | **PASS** | RC |
| story | l09 "They hid near a huge flock and waited": emus on screen, % | 85 | >= 90 (RicksClips) | **WARN** | RC |
| story | l10 "Open fire": major on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l11 "About a dozen birds fell Then the gun ": any of emus/gunDam/gunner1 on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l11b "Sir it's jammed": gunner1 on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l11c "The rest of the flock ran in every dir": emus on screen, % | 94 | >= 90 (RicksClips) | **PASS** | RC |
| story | l12 "So he bolted a gun onto a truck": truck on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l12b "Faster After them": major on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l13 "The road was too rough to aim and the ": any of truck/emus on screen, % | 94 | >= 90 (RicksClips) | **PASS** | RC |
| story | l13b "An emu can sprint at nearly fifty kilo": emus on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l14 "Meredith said they could face machine ": emus on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l15 "In December he reported 986 kills": any of major/report on screen, % | 97 | >= 90 (RicksClips) | **PASS** | RC |
| story | l16 "About ten bullets for every bird": cases on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l16 "About ten bullets for every bird": emus on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l16b "Not quite the victory he planned": major on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l17 "The farmers asked for the army again T": letters on screen, % | 94 | >= 90 (RicksClips) | **PASS** | RC |
| story | l18 "Every time the answer was no": stamp on screen, % | 78 | >= 90 (RicksClips) | **WARN** | RC |
| story | l19 "Australia had lost a war to a bird": emus on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l20 "And the emus kept the wheat": emus on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| acting | l06: speaker farmer on screen while talking, % | 100 | >= 80 | **PASS** | new |
| acting | l10: speaker major on screen while talking, % | 100 | >= 80 | **PASS** | new |
| acting | l11b: speaker gunner1 on screen while talking, % | 100 | >= 80 | **PASS** | new |
| acting | l12b: speaker major on screen while talking, % | 100 | >= 80 | **PASS** | new |
| acting | pose or face changes per 10 s of a character on screen (excl. lip-sync, blinks) | 4.3 | >= 4 (RicksClips 4.5) | **PASS** | RC |

RC = RicksClips measured target, v7 = Tashi locked style rule. Projection only (no occlusion test).
