# Phase 07-P · Rider contact and articulation

## 07-P1

Owner authorized road clearance and finger articulation only. Both failures verified against 07-O.

Recovered c15676d and receipt e9296f2. The registered package (89 files and manifest, 80 linked briefs) and 07-N/O findings are preserved. Reviewed V3 contact, rig, movement and recovery requirements. The [brief](../../phases/phase-07-P.md) supersedes the hold for this exception only. Scope is limited to these two issues and necessary support. No change to bike design or gameplay rules.

[Baseline](07-P-before.csv) from the immediately preceding Chrome 159 M5 recheck, 768×432, four Skyline GP racers, 120 Hz. `node tools/bike-audit/vela/motion.cjs OUT` recorded 8,570 ticks, 256.015 mm peak under the road, no active finger joints. The seven diagnostic unit tests passed. Continue using the existing skin and ray probe. Preserve its static check on the original and use a separate positive digit check for the candidate. Only documentation, tests and inert candidate diffs may be checkpointed before passing.

Count each group once. P1 ground clearance, P2 30-digit articulation, P3 palm and lever contact, P4 recovery and posture including drift and intersections, P5 matched footage, P6 performance comparison, R01–R10 as registered in LANCE.md. Total 16. Report unavailable physical hardware separately. R10 requires approved local gates first. Check all prior open findings separately. Changes to CURRENT_TASK, LIVE_CHECKPOINT, HANDOVER, PROJECT_MEMORY, PHASE_PROGRESS, TECHNICAL_DECISIONS, KNOWN_DEFECTS, CHANGELOG, this report, the owner brief and baseline only.

Next action: Test the isolated contact solver against all 17 Lance traces and compare skinned surfaces.

Verified parent e9296f2941c1cdd7fe2c42737b4df8f40a609857.
