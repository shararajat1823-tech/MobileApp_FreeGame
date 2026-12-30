# Live checkpoint

Phase: 07
Checkpoint: 07-P14
State: 07-P · NOT READY · controlled rider repair
Next action: Recover the approved editable Lance source for R01 and resolve the remaining posture and regression checks before any release. Review the requested look separately.
Last confirmed remote SHA: 055557a438bff361cfcc20d435b6dc1affa183d5

**07-P14** · H40 is on hold. Nine of 16 required groups passed, five failed and two are blocked. No complete passing run. [07-P brief](phases/phase-07-P.md) · [QA and reproduction](qa/phase-07/RIDER.md) · [07-O](qa/phase-07/LANCE.md). Keep Lance, 00-R1, 02-R and the zero-failure rule. No previous gate accepted, Phase 08 or production work. Only TEST may receive a candidate after the mandated checks.

### Final H40 rider checks

[Regression runs](qa/phase-07/07P-regression.json) · [separate staged and isolated checks](qa/phase-07/07P-rechecks.json) · [desktop comparison](qa/phase-07/07P-perf40.json) · [motion](qa/phase-07/07P-after.csv) · [media](qa/phase-07/07P-media40.json) · [inert reconstruction](qa/phase-07/candidate-07P.json).

| Group | Result | Observation |
|---|---|---|
| P1 | PASS | Evaluated skin road depth across 17 scenarios and 8,570 ticks fell from 256.015 to 6.362 mm. No global lift. |
| P2 | PASS | 0 to 30 local digit rotations with independent opposition, flexion and lever coverage. |
| P3 | PASS | Mounted palm p95 5.55 and 6.50 mm. Worst intrusion into grip 5.69 mm and lever 5.94 mm. Fixed levers, current low-detail gloves and a sampled proxy surface limit the claim. |
| P4 | FAIL | Planted drift improved from 120.84 to 5.52 mm and lift elbow minimum from H32's 14.38° to 44.94° or more. Remaining intersections, torso twist, high step and stiff gait fail visual acceptance. |
| P5 | PASS | Matching 972-frame comparison at both speeds, supporting close-ups and overlay checks. This is an evidence check only. |
| P6 | PASS | Single matched 60 s sample per arm plus separate replay timing. Hardware phones unavailable. |
| R01 | BLOCKED | Payload checks pass. Three re-exports require the actual A study studies/A/Vela.blend, SHA-256 f8f463b9b09940268c2dfcae58bb76430d0c2168e9eb2250121eab8e7f1b3270 and Blender 4.3.2. |
| R02–04 | PASS | Asset selection, fallback, suspension, race controls and cameras. |
| R05 | FAIL | Registered TEST preview and standard Quay succeeded. Extra staged TEST Quay failed H/I/J when only the stock frame was suppressed. Lance remains available so the standard script's expected Retry never appeared. Actual dual outage passed separately. Retain the discrepancy for explicit review. |
| R06 | FAIL | Studio start timeout I. H, J and isolated repeat passed. |
| R07 | PASS | Version, offline and file-layout bridge checks. |
| R08 | FAIL | Room timeout I. H, J and isolated repeat passed. Each H/I/J handling run had 1,440 cases, zero steering-only falls, 720 positive and 720 negative boost cases. All six returns passed. |
| R09 | FAIL | Voice H, intro I, WebKit home resize H/I/J. Voice and WebKit failures reproduced on the unchanged baseline. No changes to unrelated games or test expectations. |
| R10 | BLOCKED | Public TEST and Android publication withheld by the zero-failure rule. Independent reconstruction passed. |

H 21/23, I 19/23, J 22/23 command results. These are components of the 16 groups, of which 14 executed and none were untested. Additional staged handling, race and room passed all three. H40 reconstructed at e158c46 and all three H40 motion runs matched the original H40 sizes, digits, overlap and contact-checks files byte for byte. The owner asked to keep activity focused on Moto Apex. No further unrelated suite runs in this closeout. The older 02-R failures and blocks remain separate.

Chrome on M5, 1792×1007, five seconds warm then 3,600 frames in each 60 s run, 60.002 FPS both. Frame interval p95 16.8 → 16.7 ms, physics p95 0.2 → 0.2 ms, submit p95 1.7 → 2.2 ms, 132 → 131 calls, 378128 → 378144 triangles, p95 heap 60631829 → 67771190 bytes. Wrapped pose mean 4.67 → 10.02 µs and contact pair 0.108 → 0.136 µs. One run cannot establish a performance trend. The compare.cjs --lance-only entry failed duration parsing in measure.cjs before launching. As for baseline, load compare.cjs up to its run function and invoke trial("V",60) with just the output directory argument, then run node tools/bike-audit/vela/cost.cjs OUT independently. The timings exclude screenshots and the new style study.

The owner supplied references for a high-detail glossy sport bike, warm garage, sunlit grid, cockpit, night reflections and convincing animation. Treat these as visual targets for a separate original local rendering study. They are stills, not motion measurements or licensed model sources. Preserve the playable Lance and continue to hold subsequent phases. Changed this report, ledgers, timing record and eight handover documents only.

The path-specific commit log on origin/test identifies this checkpoint. The receipt may trail an active repair.
