# Account handover

Phase: 07
Checkpoint: 07-P24
State: 07-P · NOT READY · 1 failed, 14 passed, 1 pending
Next action: Complete the shared gameplay and web regressions. Check any recovered editable study A by digest.

**07-P24** · The rider, private-room, and shared-game repair candidate is now present in the normal source tree. Local Chromium verified the staged lazy load, asset digest, both race views, braking, offline relaunch and Quay acceleration. [Verification record](qa/phase-07/RIDER.md#07-p24).

**07-P23** · P4 rider recovery and R08 handling and four-player recovery passed three consecutive local runs. R09 shared gameplay remains failed and R01 awaits the original editable study. [Results](qa/phase-07/RIDER.md#07-p23).

**07-P22** · The [repair checkpoint](qa/phase-07/RIDER.md#07-p22) preserves the candidate and the observed results for rider contact, room delivery and shared gameplay. Scope is Phase 07 on TEST.

**07-P21** · Checked 2,306 locally available Git blobs against the editable study A and review archive digests, along with available project files and GitHub release assets. The original source is still pending. The new source verifier accepts an original Blender file or its review ZIP. [Evidence and recovery command](qa/phase-07/RIDER.md#07-p21).

**UI-TEST-03** · Implemented [optional auto turn and blue boost](qa/full-ui-v3-2/CONTROLS.md). All 20 scoped test groups passed three consecutive cycles. The [V3.2 companion](full-ui-v3-2/00_START_HERE.md) adds 18 UI work orders to the existing 80 phases. The supplied 07-P18 notes are historical. [07-P20](qa/phase-07/RIDER.md#07-p20) remains the repair record. Preserve 00-R1, 02-R, all deferred phases, the locked Lance asset, zero-failure rule and production hold. No Phase 08, UI-A or UI-B approval. No automatic continuation after this review.

## Switch accounts

1. The outgoing session saves the smallest safe change, its tests and the unfinished step. Publish on test, verify the remote SHA and hand off the checkpoint ID, SHA and any limitations. Stop concurrent writing. Never transfer tokens, cookies, private keys or chat exports.
2. The incoming account uses its own authorized GitHub connection. Open the same repository on test, or make a fresh full-history clone. Follow the startup checks, compare the remote checkout, read the checkpoint and review commits since the handoff. The repository is sufficient if no handoff message survived.
3. For a lost session, trust the last verified remote state. If the expected SHA is absent, investigate an existing review or preserved checkout before repeating work. A prior session may have been interrupted between a push and writing a receipt. Recheck only uncertain claims and state the precise remaining task before resuming.

## Universal prompt

Open shararajat1823-tech/MobileApp_FreeGame on the existing test branch. Read AGENTS.md, CLAUDE.md and docs/aaa-motorcycle/PROJECT_MEMORY.md. Verify origin/test, read CURRENT_TASK, LIVE_CHECKPOINT and HANDOVER, review newer commits and verify the registered Super Master package via docs/aaa-motorcycle/qa/README.md. Resume only an explicitly owner-authorized unfinished step. Save and verify small checkpoints on test. Stop for owner approval at each phase end, even when implementation and tests are complete. Never deploy production.
