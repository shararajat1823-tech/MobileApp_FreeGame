# Live checkpoint

Phase: 07
Checkpoint: 07-P9
State: 07-P · NOT READY · controlled rider repair
Next action: Verify the H32 footage, CPU and frame times. Complete the E/F/G regression sequence and independent checkout. Resolve outstanding source and voice blockers.
Last confirmed remote SHA: 6eba9eefec9db0b423c367d89e55c401079bdee0

**07-P9** · H32 plants both palms during the prone rise. The release stays on hold for same-build regressions, verified source export and visual review. [07-P brief](phases/phase-07-P.md) · [QA and reproduction](qa/phase-07/RIDER.md) · [07-O](qa/phase-07/LANCE.md). Keep Lance, 00-R1, 02-R and the zero-failure rule. No previous gate accepted, Phase 08 or production work. Only TEST may receive a candidate after the mandated checks.

At tick 295 the H28 toe was within 2 mm of the road but the gloves were 149 and 167 mm above it as the torso rose. The sole minimum hid the missing upper-body support. H29 corrected the height with vertical fingers. H30 turned the wrists flat but left the original fingertip radius, producing 101 mm of clearance. H31 rolled support from the finger pads to the palms. H32 eased the transition and released as the knees came in. The same gloves at tick 295 are now about 1 and 4 mm above the road. No global height correction. Full-precision hand extrema during the ground recovery stage across five prone fixtures are −3.03 to +7.13 mm. The sixth (rear) rises from the back. `node tools/bike-audit/vela/support.cjs OUT` observes all six. [Support and trials](qa/phase-07/07P-plant.json) · [17 full traces summarized](qa/phase-07/07P-after.csv) · [reconstruction](qa/phase-07/candidate-07P.json). Step comparisons start on the second tick because no previous pose exists on tick one. Final playable SHA-256 738da259e29374a7501149333e9d35af234cafb03c5939c3a2984f91a3185bfc.

The [voice controls](qa/phase-07/07P-regression.json) now include two alternating matched pairs with the same runner settings. Both original and H28 passed once and failed once. e9296f2 listener 1 received 0.0411 after 0.3972 spoken. H28 listener 0 received 0.0495 after 0.3803. The issue reproduces without rider edits. Cause unresolved, no permission to change voice. No assertions bypassed. D on H28 failed voice. H32 needs new runs. Changed this report, four measurement or patch files, eight memory records and the support probe. No web publication.

The path-specific commit log on origin/test identifies this checkpoint. The receipt may trail an active repair.
