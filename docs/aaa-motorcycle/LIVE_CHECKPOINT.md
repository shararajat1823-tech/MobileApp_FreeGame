# Live checkpoint

Phase: 07
Checkpoint: 07-P24
State: 07-P · NOT READY · 1 failed, 14 passed, 1 pending
Next action: Complete the shared gameplay and web regressions. Check any recovered editable study A by digest.
Last confirmed remote SHA: 7a9d1e2227fbafd02598603b496a1d440c4edee6

**07-P24** · The rider, private-room, and shared-game repair candidate is now present in the normal source tree. Local Chromium verified the staged lazy load, asset digest, both race views, braking, offline relaunch and Quay acceleration. [Verification record](qa/phase-07/RIDER.md#07-p24).

**07-P23** · P4 rider recovery and R08 handling and four-player recovery passed three consecutive local runs. R09 shared gameplay remains failed and R01 awaits the original editable study. [Results](qa/phase-07/RIDER.md#07-p23).

**07-P22** · The [repair checkpoint](qa/phase-07/RIDER.md#07-p22) preserves the candidate and the observed results for rider contact, room delivery and shared gameplay. Scope is Phase 07 on TEST.

**07-P21** · Checked 2,306 locally available Git blobs against the editable study A and review archive digests, along with available project files and GitHub release assets. The original source is still pending. The new source verifier accepts an original Blender file or its review ZIP. [Evidence and recovery command](qa/phase-07/RIDER.md#07-p21).

**UI-TEST-03** · Implemented [optional auto turn and blue boost](qa/full-ui-v3-2/CONTROLS.md). All 20 scoped test groups passed three consecutive cycles. The [V3.2 companion](full-ui-v3-2/00_START_HERE.md) adds 18 UI work orders to the existing 80 phases. The supplied 07-P18 notes are historical. [07-P20](qa/phase-07/RIDER.md#07-p20) remains the repair record. Preserve 00-R1, 02-R, all deferred phases, the locked Lance asset, zero-failure rule and production hold. No Phase 08, UI-A or UI-B approval. No automatic continuation after this review.

Owner explicitly requested manual steering by default, optional auto turn and much stronger boost with blue fire. Publish to GitHub test and verify the TEST website. Keep throttle, ABS and auto braking separate.

Updated web/index.html, four Moto Apex test suites, turbo.cjs, jets.cjs, motorcycle records and [checks](qa/full-ui-v3-2/controls-results.json). The controlled speed comparison reached 160–161 km/h with boost and 78 km/h without it after 1.15 seconds starting at 35 km/h. See the [remote receipt](qa/REMOTE_RECEIPT.md).
