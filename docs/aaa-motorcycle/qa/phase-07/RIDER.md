# Phase 07-P · Rider contact and articulation

## 07-P1

Owner authorized road clearance and finger articulation only. Both failures verified against 07-O.

Recovered c15676d and receipt e9296f2. The registered package (89 files and manifest, 80 linked briefs) and 07-N/O findings are preserved. Reviewed V3 contact, rig, movement and recovery requirements. The [brief](../../phases/phase-07-P.md) supersedes the hold for this exception only. Scope is limited to these two issues and necessary support. No change to bike design or gameplay rules.

[Baseline](07-P-before.csv) from the immediately preceding Chrome 159 M5 recheck, 768×432, four Skyline GP racers, 120 Hz. `node tools/bike-audit/vela/motion.cjs OUT` recorded 8,570 ticks, 256.015 mm peak under the road, no active finger joints. The seven diagnostic unit tests passed. Continue using the existing skin and ray probe. Preserve its static check on the original and use a separate positive digit check for the candidate. Only documentation, tests and inert candidate diffs may be checkpointed before passing.

Count each group once. P1 ground clearance, P2 30-digit articulation, P3 palm and lever contact, P4 recovery and posture including drift and intersections, P5 matched footage, P6 performance comparison, R01–R10 as registered in LANCE.md. Total 16. Report unavailable physical hardware separately. R10 requires approved local gates first. Check all prior open findings separately. Changes to CURRENT_TASK, LIVE_CHECKPOINT, HANDOVER, PROJECT_MEMORY, PHASE_PROGRESS, TECHNICAL_DECISIONS, KNOWN_DEFECTS, CHANGELOG, this report, the owner brief and baseline only.

Next action: Test the isolated contact solver against all 17 Lance traces and compare skinned surfaces.

Verified parent e9296f2941c1cdd7fe2c42737b4df8f40a609857.

## 07-P2

Ground solver replay reduced the worst penetration from 256.015 mm to 3.538 mm. Grip, visual and regression gates remain open.

The fall integrator limits elbow and knee nodes, then a separate two-link solve reconstructs a different joint using a pole. The former floor radius at the ankle missed the toe extension and bank transformed the correction across the opposite leg. Added a boot support envelope, elbow and knee half-space constraints and sagittal foot correction in vxRider. During bank the −Z course frame reverses X, so the inside boot rotates up and draws inward with the knee. Gait now separates toe-off and horizontal swing. No rider or vehicle root lift.

Run `node tools/bike-audit/vela/motion.cjs OUT quick`. [Six trial summaries](07P-ground.json) preserve all attempts. G1 solved most of the impact but wrong bank sign left 57.53 mm. G2 left 16.59 mm during the rise. G3 and G4 met depth but retained abrupt knee inversion. G5 still had a 13.78 mm toe incursion. G6 corrected sagittal projection and the early leg path. Worst drift from the probe 5.52 mm, six recoveries returned, 17 sequences and 8,570 ticks. Check residual brief forearm rotation, settle gap and lift contact visually. This is a partial checkpoint. Static digit assertion still passes the baseline script here.

[Non-deploying candidate](candidate-07P.json) contains the web/index.html diff against e9296f2. Recreate in a disposable test checkout at the matching web revision by joining patch entries with LF and appending one final LF, then `git apply --check` and `git apply`. Verify the file SHA-256 before measuring. Never apply over newer web changes. This record is replaced at each repair checkpoint, keeping earlier attempts in history. Eight project-memory records and qa/phase-07/{RIDER.md,07P-ground.json,candidate-07P.json} only. Initial 07-P1 local link check rejected an incorrect relative path, corrected before publication.

Next action: Fit the digit chains to the steering frame. Verify skin contact and recheck the full recovery set.

Verified parent 84031f79a4d4dbea571356e027181ada5a13c6ef.
