# Live checkpoint

Phase: 07
Checkpoint: 07-P7
State: 07-P · NOT READY · controlled rider repair
Next action: Compare the two perf runs, review the matched films, reproduce the voice failure with unmodified code and retain all same-build suite attempts.
Last confirmed remote SHA: 7578910c1582745677f7420c3bea5f4aff96131d

**07-P7** · H26 reduced peak skinned penetration to 6.362 mm with 30 moving digit joints and six recovery returns. This is an isolated reconstruction only. [07-P brief](phases/phase-07-P.md) · [QA and reproduction](qa/phase-07/RIDER.md) · [07-O](qa/phase-07/LANCE.md). Keep Lance, 00-R1, 02-R and the zero-failure rule. No previous gate accepted, Phase 08 or production work. Only TEST may receive a candidate after the mandated checks.

[Measurements](qa/phase-07/07P-contact.json) cover 17 scenarios × their registered lengths, 8,570 ticks total. H25 softened the free arm and H26 eased both reaches near extension. Peak joint step fell from 0.653 to 0.489 radians. No sampled head or forearm crossings during lifting or mounting. Planted drift fell from 120.84 to 5.52 mm. Mounted palm p95 is 5.55 / 6.50 mm using two fixed vertices. Wrist-region edge ratios, initial free-hand approach and body intersections still need review. Measurements alone cannot certify natural motion. No change to the 54-bone rig or Lance bytes.

[H26 reconstruction](qa/phase-07/candidate-07P.json) targets web/index.html on e9296f2, SHA-256 7596b9f3517a4a37b834b7c0dcc3571294c0f39faaaa8a29c506f0cf145141e2. Cycle B on H24 passed 20/21. Voice listener 0 recorded 0.0444 residual on 0.3854 spoken. Preserve both failed attempts. Changed the inert JSON, measurement record, this report, eight memory files and added tools/bike-audit/vela/cost.cjs for the paired CPU comparison. No web changes on test.

The path-specific commit log on origin/test identifies this checkpoint. The receipt may trail an active repair.
