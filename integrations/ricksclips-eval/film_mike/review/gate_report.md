# Gate report: The Emu War (full Short)

45 PASS, 6 WARN, 0 FAIL of 51 · 38 shots · 63.97 s

| group | gate | value | target | status | from |
|---|---|---|---|---|---|
| framing | first character face, s | 0 | <= 1.5 (RicksClips) | **PASS** | RC |
| framing | frames with a character face, % | 73 | >= 45 (RicksClips 45-68) | **PASS** | RC |
| framing | head centres inside the caption zone, % of heads | 5.2 | <= 3 (v7: faces above y 1290) | **WARN** | v7+RC |
| framing | shots with a face in the caption zone | s04,s25,s32 | none | **WARN** | v7 |
| framing | heads cut by the frame edge, % | 8 | <= 13 (RicksClips) | **PASS** | RC |
| framing | head width / frame width, median | 0.12 | about 0.25 (RicksClips 0.16-0.52) | **PASS** | RC |
| camera | image speed median, px/f (720x1280) | 4.03 | 2-8 (RicksClips 4.1; a fast Short sits high) | **PASS** | RC |
| camera | image speed p90, px/f | 22.4 | <= 27 (RicksClips 23) | **PASS** | RC |
| camera | image speed peak outside whip pans, px/f | 61.4 | <= 60 (RicksClips) | **WARN** | RC |
| camera | shots whose peak speed > 60 px/f | s01 61 | none | **WARN** | RC |
| camera | dead still frames, % | 6.4 | <= 21 (RicksClips); v7: every shot moves | **PASS** | RC+v7 |
| camera | shots under 0.5 s | 0 | 0 (v7 shots.py) | **PASS** | v7 |
| camera | shots over 3 s | s05 3.181, s26 3.339 | 0 (v7: 1-3 s; the last shot may hold) | **WARN** | v7 |
| camera | shots not starting on a spoken word | 0 | 0 (v7) | **PASS** | v7 |
| camera | v7 moves used (15 incl. crane up/down, dolly in/out) | 17/17 | all (v7: use all 15 across a film) | **PASS** | v7 |
| camera | whip pans inside one place | 0 | 0 (v7: whip pans only at scene changes) | **PASS** | v7 |
| camera | cuts per 10 s | 5.8 | 3-8 (v7 1-3 s shots; RicksClips long-take 0.4 does not apply) | **PASS** | v7 |
| story | l01 "In 1945 a chicken lost his head": mike on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l02 "And he lived for eighteen more months": mike on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l03 "Fruita Colorado Farmer Lloyd Olsen was": any of farmer/block on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l04 "One young rooster took the axe got up ": any of block/mike on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l05 "Hey Where do you think you're going": farmer on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l06 "The blade had missed most of his brain": board on screen, % | 94 | >= 90 (RicksClips) | **PASS** | RC |
| story | l07 "The part that runs breathing and diges": any of board/boardText on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l08 "The next morning the rooster was still": mike on screen, % | 89 | >= 90 (RicksClips) | **WARN** | RC |
| story | l08b "You're still alive": farmer on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l09 "Olsen named him Mike and fed him with ": any of mike/dropper on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l10 "Scientists at the University of Utah c": any of scientist/mike on screen, % | 99 | >= 90 (RicksClips) | **PASS** | RC |
| story | l11 "Remarkable He doesn't seem to need it": scientist on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l12 "Then a sideshow promoter came calling": promoter on screen, % | 93 | >= 90 (RicksClips) | **PASS** | RC |
| story | l13 "Folks will pay good money to see this": promoter on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l14 "Mike went on tour across America": truck on screen, % | 96 | >= 90 (RicksClips) | **PASS** | RC |
| story | l15 "Twentyfive cents a look": price on screen, % | 95 | >= 90 (RicksClips) | **PASS** | RC |
| story | l15b "Step right up folks Only a quarter": promoter on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l16 "Crowds lined up for the headless wonde": any of lady/gent/kid/mike on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l16b "Mom Where's his head": kid on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l17 "Then in March 1947 in a motel in Phoen": any of crate/lamp on screen, % | 99 | >= 90 (RicksClips) | **PASS** | RC |
| story | l18 "Mike started choking": mike on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l19 "The syringe they used to clear his thr": syringe on screen, % | 91 | >= 90 (RicksClips) | **PASS** | RC |
| story | l20 "Mike didn't make it": any of crate/farmer on screen, % | 97 | >= 90 (RicksClips) | **PASS** | RC |
| story | l21 "Guinness World Records still lists him": cert on screen, % | 98 | >= 90 (RicksClips) | **PASS** | RC |
| story | l21b "Eighteen months with no head at all": any of festBanner/cert/teen/mom on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l22 "And his hometown never forgot him": any of festBanner/teen/mom on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | l23 "Every year Fruita throws a festival fo": any of teen/mom/kid/festBanner on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| acting | l05: speaker farmer on screen while talking, % | 100 | >= 80 | **PASS** | new |
| acting | l08b: speaker farmer on screen while talking, % | 100 | >= 80 | **PASS** | new |
| acting | l11: speaker scientist on screen while talking, % | 100 | >= 80 | **PASS** | new |
| acting | l13: speaker promoter on screen while talking, % | 100 | >= 80 | **PASS** | new |
| acting | l15b: speaker promoter on screen while talking, % | 100 | >= 80 | **PASS** | new |
| acting | l16b: speaker kid on screen while talking, % | 100 | >= 80 | **PASS** | new |
| acting | pose or face changes per 10 s of a character on screen (excl. lip-sync, blinks) | 10.2 | >= 4 (RicksClips 4.5) | **PASS** | RC |

RC = RicksClips measured target, v7 = Tashi locked style rule. Projection only (no occlusion test).
