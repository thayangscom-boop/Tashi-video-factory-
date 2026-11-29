# Gate report: 8 s test

19 PASS, 0 WARN, 0 FAIL of 19

Shots: s1 aerial crane down 0.12-2.64 s · s2 over-the-shoulder rack focus 2.64-3.495 s · s3 low-angle orbit 3.495-4.472 s · s4 macro product tracking 4.472-6.044 s · s5 dolly zoom 6.044-8 s

| group | gate | value | target | status | from |
|---|---|---|---|---|---|
| framing | first face, s | 0 | <= 1.5 (RicksClips) | **PASS** | RC |
| framing | frames with a face, % | 80 | >= 45 (RicksClips 45-68) | **PASS** | RC |
| framing | Major's head centre inside the caption zone, % of his frames | 0 | <= 3 (v7: faces above y 1290) | **PASS** | v7+RC |
| framing | Major frames with the head cut by the edge, % | 0 | <= 13 (RicksClips) | **PASS** | RC |
| framing | head width / frame width, median | 0.15 | about 0.25 (RicksClips 0.16-0.52) | **PASS** | RC |
| camera | image speed median, px/f (720x1280) | 2.75 | 2-8 (RicksClips 4.1; a fast Short sits high) | **PASS** | RC |
| camera | image speed p90, px/f | 12.6 | <= 27 (RicksClips 23) | **PASS** | RC |
| camera | image speed peak, px/f | 15.6 | <= 60 outside whips (RicksClips) | **PASS** | RC |
| camera | dead still frames, % | 18.7 | <= 21 (RicksClips); v7: every shot moves | **PASS** | RC+v7 |
| camera | shots under 0.5 s | 0 | 0 (v7 shots.py) | **PASS** | v7 |
| camera | shots over 3 s | 0 | 0 (v7: 1-3 s) | **PASS** | v7 |
| camera | shots not starting on a spoken word | 0 | 0 (v7) | **PASS** | v7 |
| camera | distinct named moves | 5 | one per shot, no repeats in 8 s (v7: use all 15 across a film) | **PASS** | v7 |
| story | "In 1932 Australia sent its army after emus": major on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | "Two machine guns": gun on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | "Ten thousand bullets": crates on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | "The emus won": emus on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| story | "The emus won": major on screen, % | 100 | >= 90 (RicksClips) | **PASS** | RC |
| acting | Major pose or face changes per 10 s on screen | 10.9 | >= 4 (RicksClips 4.5) | **PASS** | RC |

RC = RicksClips measured target, v7 = Tashi locked style rule. Projection only (no occlusion test).
