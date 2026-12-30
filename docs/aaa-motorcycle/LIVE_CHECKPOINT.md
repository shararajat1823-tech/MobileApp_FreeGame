# Live checkpoint

Phase: 07
Checkpoint: 07-P2
State: 07-P · NOT READY · controlled rider repair
Next action: Fit the digit chains to the steering frame. Verify skin contact and recheck the full recovery set.
Last confirmed remote SHA: 84031f79a4d4dbea571356e027181ada5a13c6ef

**07-P2** · Ground solver replay reduced the worst penetration from 256.015 mm to 3.538 mm. Grip, visual and regression gates remain open. [07-P brief](phases/phase-07-P.md) · [QA and reproduction](qa/phase-07/RIDER.md) · [07-O](qa/phase-07/LANCE.md). Keep Lance, 00-R1, 02-R and the zero-failure rule. No previous gate accepted, Phase 08 or production work. Only TEST may receive a candidate after the mandated checks.

The fall integrator limits elbow and knee nodes, then a separate two-link solve reconstructs a different joint using a pole. The former floor radius at the ankle missed the toe extension and bank transformed the correction across the opposite leg. Added a boot support envelope, elbow and knee half-space constraints and sagittal foot correction in vxRider. During bank the −Z course frame reverses X, so the inside boot rotates up and draws inward with the knee. Gait now separates toe-off and horizontal swing. No rider or vehicle root lift.

Run `node tools/bike-audit/vela/motion.cjs OUT quick`. [Six trial summaries](qa/phase-07/07P-ground.json) preserve all attempts. G1 solved most of the impact but wrong bank sign left 57.53 mm. G2 left 16.59 mm during the rise. G3 and G4 met depth but retained abrupt knee inversion. G5 still had a 13.78 mm toe incursion. G6 corrected sagittal projection and the early leg path. Worst drift from the probe 5.52 mm, six recoveries returned, 17 sequences and 8,570 ticks. Check residual brief forearm rotation, settle gap and lift contact visually. This is a partial checkpoint. Static digit assertion still passes the baseline script here.

[Non-deploying candidate](qa/phase-07/candidate-07P.json) contains the web/index.html diff against e9296f2. Recreate in a disposable test checkout at the matching web revision by joining patch entries with LF and appending one final LF, then `git apply --check` and `git apply`. Verify the file SHA-256 before measuring. Never apply over newer web changes. This record is replaced at each repair checkpoint, keeping earlier attempts in history. Eight project-memory records and qa/phase-07/{RIDER.md,07P-ground.json,candidate-07P.json} only. Initial 07-P1 local link check rejected an incorrect relative path, corrected before publication.

The path-specific commit log on origin/test identifies this checkpoint. The receipt may trail an active repair.
