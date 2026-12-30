# Live checkpoint

Phase: 07
Checkpoint: 07-P15
State: 07-P · NOT READY · controlled rider repair
Next action: Review the offline study. Recover the exact approved source and address open rider and regression failures before any TEST delivery.
Last confirmed remote SHA: 66ea5043c64d0badd4112d5b409ea83472e30d15

**07-P15** · Offline Lance visual study ready for owner review. The H40 rider gate remains closed at 9 passed, 5 failed and 2 blocked. [07-P brief](phases/phase-07-P.md) · [QA and reproduction](qa/phase-07/RIDER.md) · [07-O](qa/phase-07/LANCE.md). Keep Lance, 00-R1, 02-R and the zero-failure rule. No previous gate accepted, Phase 08 or production work. Only TEST may receive a candidate after the mandated checks.

The owner requested comparable bike detail, clarity and motion to the supplied stills. Created an optional QA scene around the original Lance with three locations, five paints, six cameras and separate scripted motion. Rebuild with `node docs/aaa-motorcycle/qa/phase-07/study/restore.cjs ../Lance-Studio` in a verified full checkout. Details in the study README and evidence.json next to that helper. The local study does not replace the actual race or the H40 comparison. No claims of reference parity.

Chrome 159 offline passed both desktop and touch-emulated checks. Confirmed 3840 × 2160 drawing buffer and dimensions for all six stills. Decoded 690 frames at 1920 × 1080, 30 fps, 23 s of scripted playback. Full resolution artifacts remain local. No physical device pass. Rider materials, gait and intersections, crowd and track fidelity, approved Blender source and prerequisites remain open. No race code, site or Android release. Preserved the 07-P14 ledger and all historical failures. Changed eight handover documents, asset credits, this report and the self-contained study sources, verification and rebuild instructions only.

The path-specific commit log on origin/test identifies this checkpoint. The receipt may trail an active repair.
