# Live checkpoint

Phase: 00
Checkpoint: 00-B
State: partial
Last confirmed remote SHA: 678a8eb85a7c16bbbd6f4b3fb8182333e2f25d15

Collected the original game inventory, seven synthetic rig poses, controlled race and six recovery sequences. Confirmed road penetration and static fingers. Captured Auto and touch-layout performance.

**Files.** CURRENT_TASK, LIVE_CHECKPOINT, HANDOVER, CHANGELOG, PHASE_PROGRESS, KNOWN_DEFECTS and qa/phase-00/{mesh-probe.cjs,profiles.cjs,mesh.json,runs.json}. This is evidence collection only. See [decoded meshes](qa/phase-00/mesh.json) and [run summary](qa/phase-00/runs.json). All game assets and code match the pre-audit checkout.

**Observed.** At revision 678a8eb, Chrome 159 local, `node tools/bike-audit/assets.cjs` matched the earlier inventory. `node tools/bike-audit/measure.cjs OUT 60` and a second run with `--touch` sampled 3,600 frames each on the same Mac. `smoke.cjs`, `capture.cjs OUT --motion` and `contacts.cjs` passed their harness checks. Six crashes recovered, but an impact put the calf 253.9 mm below the asphalt. `node docs/aaa-motorcycle/qa/phase-00/mesh-probe.cjs OUT` found zero finger rotation changes after normalizing quaternions. All five tests/web/velocity suites passed, including 1,440 assisted steering cases. The optional local videos require regeneration from the capture sequence if unavailable. No real mobile hardware result or comparative engine build is available. No engine selected.

**Pending.** Verify the added profiles.cjs variants with external output directories and final arguments `ultra` and `wet`. Complete technical review, sources, production requirements, feasibility and proof-of-concept criteria.

Next action: Complete the Ultra and wet measurements, review the visuals and platform constraints, then write the engine comparison, evidence and recommendation in qa/PHASE_00.md.

Only the [Phase 00 audit](phases/phase-00.md) is authorized. No runtime edits, engine migration, purchase, production release or Phase 01. The previous numbering is historical.

Resolve the checkpoint itself with the path-specific Git log in [project memory](PROJECT_MEMORY.md). The [receipt](qa/REMOTE_RECEIPT.md) records the most recent verified handoff and can trail a working checkpoint.
