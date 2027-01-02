# Live checkpoint

Phase: 07
Checkpoint: 07-P21
State: 07-P · NOT READY · rider and shared regression repairs in progress
Next action: Repair and repeat P4, R08 and R09. Verify the original study A file when it becomes available.
Last confirmed remote SHA: 451159d5dc44c4a4b78f0996815c46bccfbe9639

**07-P21** · Checked 2,306 locally available Git blobs against the editable study A and review archive digests, along with available project files and GitHub release assets. The original source is still pending. The new source verifier accepts an original Blender file or its review ZIP. [Evidence and recovery command](qa/phase-07/RIDER.md#07-p21).

**UI-TEST-03** · Implemented [optional auto turn and blue boost](qa/full-ui-v3-2/CONTROLS.md). All 20 scoped test groups passed three consecutive cycles. The [V3.2 companion](full-ui-v3-2/00_START_HERE.md) adds 18 UI work orders to the existing 80 phases. The supplied 07-P18 notes are historical. [07-P20](qa/phase-07/RIDER.md#07-p20) remains the repair record. Preserve 00-R1, 02-R, all deferred phases, the locked Lance asset, zero-failure rule and production hold. No Phase 08, UI-A or UI-B approval. No automatic continuation after this review.

Owner explicitly requested manual steering by default, optional auto turn and much stronger boost with blue fire. Publish to GitHub test and verify the TEST website. Keep throttle, ABS and auto braking separate.

Updated web/index.html, four Moto Apex test suites, turbo.cjs, jets.cjs, motorcycle records and [checks](qa/full-ui-v3-2/controls-results.json). The controlled speed comparison reached 160–161 km/h with boost and 78 km/h without it after 1.15 seconds starting at 35 km/h. See the [remote receipt](qa/REMOTE_RECEIPT.md).
