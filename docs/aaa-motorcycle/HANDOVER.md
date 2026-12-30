# Account handover

Phase: 02
Checkpoint: 02-R
State: NOT READY. 1,501 passed, 2 failed, 1 blocked, 3 untested.
Next action: Obtain separate SAVE-01 authorization, original archive, reference stack and installed Android device. Retest all gates.

**30 December 2026 · Phase 02 only.** Both complete browser suites passed three consecutive Windows pairs. SAVE-01 and exact raw reproduction failed. Android hardware untested. [Evidence](qa/phase-02/CLOSURE.md#02-r--accelerated-regression-review) · [attempt log](qa/phase-02/windows.json) · [defects](KNOWN_DEFECTS.md) · [gate](PROJECT_MEMORY.md#zero-failure-gate-for-all-80-phases). Preserve 00-R1. No Phase 03 or release.

## Switch accounts

1. The outgoing session saves the smallest safe change, its tests and the unfinished step. Publish on test, verify the remote SHA and hand off the checkpoint ID, SHA and any limitations. Stop concurrent writing. Never transfer tokens, cookies, private keys or chat exports.
2. The incoming account uses its own authorized GitHub connection. Open the same repository on test, or make a fresh full-history clone. Follow the startup checks, compare the remote checkout, read the checkpoint and review commits since the handoff. The repository is sufficient if no handoff message survived.
3. For a lost session, trust the last verified remote state. If the expected SHA is absent, investigate an existing review or preserved checkout before repeating work. A prior session may have been interrupted between a push and writing a receipt. Recheck only uncertain claims and state the precise remaining task before resuming.

## Universal prompt

Open shararajat1823-tech/MobileApp_FreeGame on the existing test branch. Read AGENTS.md, CLAUDE.md and docs/aaa-motorcycle/PROJECT_MEMORY.md. Verify origin/test, read CURRENT_TASK, LIVE_CHECKPOINT and HANDOVER, review newer commits and verify the registered Super Master package via docs/aaa-motorcycle/qa/README.md. Resume only an explicitly owner-authorized unfinished step. Save and verify small checkpoints on test. Stop for owner approval at each phase end, even when implementation and tests are complete. Never deploy production.
