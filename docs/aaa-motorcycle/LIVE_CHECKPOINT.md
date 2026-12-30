# Live checkpoint

Phase: 07
Checkpoint: 07-P4
State: 07-P · NOT READY · controlled rider repair
Next action: Complete the series, compare evaluated triangle intersections, inspect the matched film and measure performance.
Last confirmed remote SHA: 7ae73e8cd9d21473e931a3c5151eeb26c1ceb229

**07-P4** · Road peak 4.875 mm. Both working palms below 6.14 mm p95 during lifting. Three-run regression and surface review pending. [07-P brief](phases/phase-07-P.md) · [QA and reproduction](qa/phase-07/RIDER.md) · [07-O](qa/phase-07/LANCE.md). Keep Lance, 00-R1, 02-R and the zero-failure rule. No previous gate accepted, Phase 08 or production work. Only TEST may receive a candidate after the mandated checks.

The old transfer moved the wrist between opposite bars through the chassis. H7a also snapped the inactive hand from walking to riding. Follow the near grip through steering, tilt and mounting. Counter-shift the boots under the lowered pelvis, guide the elbow around the stance and transport rotation up the forearm. Actual rider and bike root heights were never raised as a workaround. The near wrist slides inward while the clip-on is low. The other arm braces on the tank before reaching back. The controls have no independent lever pivot, so interaction is finger motion against a fixed lever.

[Measured attempts](qa/phase-07/07P-lift.json) and [candidate](qa/phase-07/candidate-07P.json). H8 repeated H7a when an external authoring script stopped. H8a resolved settling gaps and reduced edge strain, but still missed the bar. H9 and H10 were arm-length probes. H11 hit the road by 20.77 mm with the low glove. H12 corrected the depth but missed lift p95. H13 overflexed the knee by 26.80 mm. H14 corrected contact with a 0.93 rad step. H15 anticipates the crouch, with a remaining peak of 0.49 rad during recovery and up to 46.47 mm lift anchor error at initial reach. Walking drift peaks at 5.52 mm. No sign-off on natural motion or intersections. Read 07-P3 for replay commands.

Matched recording uses `node tools/bike-audit/vela/contact-film.cjs OUT` after motion.cjs, same output directory. Initial missing telemetry field and scenario carryover (two trailing sharp ticks missing) failed frame identity checks. Now reproduce the entire seed sequence and terminal read blocks. 972 verified baseline frames across six sequences. `node tools/bike-audit/vela/file.test.cjs OUT` checks Gradle TEST file layout, independent rig sweep and simulated app callback. First bridge test incorrectly expected a route string. Confirmed WebGameScreen.kt and the web game table both map slot 13 to Velocity. Corrected assertion passed with nine gates and one result and exit. Eight memory records, this report, two JSON files, motion harness, file probe and film script only.

The path-specific commit log on origin/test identifies this checkpoint. The receipt may trail an active repair.
