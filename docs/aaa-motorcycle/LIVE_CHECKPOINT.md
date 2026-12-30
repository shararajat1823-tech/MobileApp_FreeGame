# Live checkpoint

Phase: 07
Checkpoint: 07-P16
State: 07-P · NOT READY · Lance race integration and rider repair
Next action: Connect the study detailing to the live rig, cockpit and race state in an isolated copy and verify the failures before promotion.
Last confirmed remote SHA: 0621155d1503381e3a18829acc21537da87e823c

**07-P16** · Owner requested resolving the failed and blocked checks and integrating the 3D study bikes into the actual Moto Apex game on TEST. [07-P brief](phases/phase-07-P.md) · [QA and reproduction](qa/phase-07/RIDER.md) · [07-O](qa/phase-07/LANCE.md). Keep Lance, 00-R1, 02-R and the zero-failure rule. No previous gate accepted, Phase 08 or production work. Only TEST may receive a candidate after the mandated checks.

Scope extended by the owner to the actual game on TEST. Retain 07-O Lance and the 07-P14 baseline and ledger, 16 mandatory groups, the 07-P release conditions, other games, saves, signing and production. Integrate the study bike on the existing game route with steering, moving chain, real wheel speed, suspension, rider controls and cockpit. No scripted driving in the game. Preserve standard and TEST fallback paths. Exercise real staged game, studio and Quay, measure contacts, historical regressions and performance. Check required source recovery independently. Treat missing assets as blockers. Owner has not accepted any other phase.

Clean 0621155d1503381e3a18829acc21537da87e823c matched origin/test, `node docs/aaa-motorcycle/qa/verify.mjs --remote` succeeded, V3 manifest and 89 files matched. Seven diagnostic tests passed. Work based on disposable matching test clone. Before integration, R05 extra outage check blocks a fallback which is not needed in a successful TEST load. Preserve stock negative controls and exercise the actual two-pack outage. The previous failed checks remain in the P14 and P15 reports. Changed eight memory records and this QA log only.

The path-specific commit log on origin/test identifies this checkpoint. The receipt may trail an active repair.
