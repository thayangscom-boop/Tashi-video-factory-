# Gate report: The Great Stink (16:9 long form)

53 PASS, 9 WARN, 4 FAIL of 66 · 88 shots · 169.73 s

| group | gate | value | target | status | from |
|---|---|---|---|---|---|
| framing | first character face, s | 0 | <= 1.5 (RicksClips) | **PASS** | RC |
| framing | frames with a character face, % | 65 | >= 45 (RicksClips 45-68) | **PASS** | RC |
| framing | head centres inside the caption zone, % of heads | 1.6 | <= 3 (v7: faces above y 1290) | **PASS** | v7+RC |
| framing | shots with a face in the caption zone | s53,s58,s59,s65 | none | **FAIL** | v7 |
| framing | heads cut by the frame edge, % | 2 | <= 13 (RicksClips) | **PASS** | RC |
| framing | head width / frame width, median | 0.05 | about 0.25 (RicksClips 0.16-0.52) | **WARN** | RC |
| camera | image speed median, px/f (720x1280) | 2.7 | 2-8 (RicksClips 4.1; a fast Short sits high) | **PASS** | RC |
| camera | image speed p90, px/f | 9.2 | <= 27 (RicksClips 23) | **PASS** | RC |
| camera | image speed peak outside whip pans, px/f | 340.6 | <= 60 (RicksClips) | **FAIL** | RC |
| camera | shots whose peak speed > 60 px/f | s83 341 | none | **WARN** | RC |
| camera | dead still frames, % | 12.5 | <= 21 (RicksClips); v7: every shot moves | **PASS** | RC+v7 |
| camera | shots under 0.5 s | s04 0.1 | 0 (v7 shots.py) | **WARN** | v7 |
| camera | shots over 3 s | s01 3.04, s05 3.758, s56 3.46, s66 3.54, s75 3.883, s82 3.121, s85 3.08 | 0 (v7: 1-3 s; the last shot may hold) | **FAIL** | v7 |
| camera | shots not starting on a spoken word | 0 | 0 (v7) | **PASS** | v7 |
| camera | v7 moves used (15 incl. crane up/down, dolly in/out) | 15/17 missing: whip pan, rack focus | all (v7: use all 15 across a film) | **WARN** | v7 |
| camera | whip pans inside one place | 0 | 0 (v7: whip pans only at scene changes) | **PASS** | v7 |
| camera | cuts per 10 s | 5.1 | 3-8 (v7 1-3 s shots; RicksClips long-take 0.4 does not apply) | **PASS** | v7 |
| story | l01 "In the summer of 1858 the most powerfu": any of commons/mp1/mp2 on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l01b "And it wasn't a war or a fire that cha": any of parliament/outfall on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l02 "You see London has a problem And the p": any of river/outfall2 on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l03 "About two and a half million people li": any of street/cesspit/parliament on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l04 "For centuries the city got by on cessp": any of house/cesspit on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l05 "Then a fancy new invention shows up Th": any of toilet on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l06 "Everybody wants one And every flush se": any of street/cesspit/oldsewer on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l07 "Those sewers empty straight into the r": any of outfall on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l08 "The same river the city drinks from": any of pump on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l09 "A famous scientist rows out to take a ": any of truck/scientist on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l10 "Meanwhile cholera is killing people by": any of street on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l11 "Doctors are sure the cause is bad air ": any of gent on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l12 "One doctor says no it's the water Nobo": any of doctor/gent on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l13 "Then comes the summer of 1858 and a he": any of parliament on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l13b "In the shade it's over ninety degrees": any of gent on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l14 "The river drops and the sun starts coo": any of outfall/clock on screen, % | 57 | >= 90 (RicksClips) | **FAIL** | RC |
| story | l15 "The smell is so bad that the newspaper": any of newsboard on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l15b "Even the Queen tries a pleasure cruise": any of queen on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l16 "And right on the riverbank sits the br": any of clock/parliament on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l17 "Inside the politicians try everything ": any of commons/curtain/mp1 on screen, % | 74 | >= 90 (RicksClips) | **WARN** | RC |
| story | l18 "They talk about moving the whole gover": any of mp3 on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l19 "One minister calls the river a pool re": any of minister on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l20 "So what happens when the smell finally": any of mp1 on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l21 "Well for years plans to fix the sewers": any of desk/mp2 on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l22 "Now a bill to fix them becomes law in ": any of commons/bill on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l23 "The job goes to an engineer named Jose": any of engineer on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l24 "His plan is simple and enormous Catch ": any of map on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l25 "That means more than eighty miles of g": any of tunnel/map on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l25b "And where the land is too low for it t": any of engine/flywheel on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l26 "To hide the biggest ones he builds new": any of section/embank on screen, % | 86 | >= 90 (RicksClips) | **WARN** | RC |
| story | l27 "And here's the part engineers still ta": any of engineer on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l28 "He works out how wide the pipes need t": any of drawing/street on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l29 "Then he's said to have told his team w": any of engineer/drawing on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l31 "The work takes years Thousands of work": any of tunnel/worker on screen, % | 76 | >= 90 (RicksClips) | **WARN** | RC |
| story | l31b "They lay more than three hundred milli": any of bricks on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l32 "Then in 1866 cholera comes back to Lon": any of street on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l33 "But this time it mostly strikes one pa": any of eastend on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l34 "Everywhere the new system is running t": any of pump on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l35 "The engineers had set out to get rid o": any of engineer on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l36 "By accident they cleaned up the water ": any of pump/doctor on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l37 "He never saw it He died in the summer ": any of pump/parliament on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l38 "And those doubled pipes London kept gr": any of tunnel/river on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l39 "His sewers carried the load for more t": any of tunnel/section on screen, % | 79 | >= 90 (RicksClips) | **WARN** | RC |
| story | l40 "So the next time someone says politici": any of commons/mp1 on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l41 "You just have to make sure the smell r": any of parliament/mp1 on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| acting | l12: speaker doctor on screen while talking, % | 100 | >= 80 | **PASS** | new |
| acting | l19: speaker minister on screen while talking, % | 100 | >= 80 | **PASS** | new |
| acting | l29: speaker engineer on screen while talking, % | 79 | >= 80 | **WARN** | new |
| acting | pose or face changes per 10 s of a character on screen (excl. lip-sync, blinks) | 5.5 | >= 4 (RicksClips 4.5) | **PASS** | RC |

RC = RicksClips measured target, v7 = Tashi locked style rule. Projection only (no occlusion test).
