# Account handover

Phase: 02
Checkpoint: 02-E
State: Phase 02 diagnostic implementation complete with open findings. Owner review pending.
Next action: Await explicit owner review of Phase 02 and separate authorization before Phase 03.

**30 December 2026 · Moto Apex · test only.** Verified 609 evidence hashes, a 260-frame recording and quarter-speed overlays, 1,440 handling cases, and the full changed-file register. Diagnostics remain QA-only. [QA record](qa/phase-02/REPORT.md) · [prior baseline](qa/phase-01/REPORT.md) · [recovery](PROJECT_MEMORY.md) · [receipt](qa/REMOTE_RECEIPT.md). Preserve 00-R1 and all open findings. No game, deployment or Phase 03 authorization.

## Switch accounts

1. The outgoing session saves the smallest safe change, its tests and the unfinished step. Publish on test, verify the remote SHA and hand off the checkpoint ID, SHA and any limitations. Stop concurrent writing. Never transfer tokens, cookies, private keys or chat exports.
2. The incoming account uses its own authorized GitHub connection. Open the same repository on test, or make a fresh full-history clone. Follow the startup checks, compare the remote checkout, read the checkpoint and review commits since the handoff. The repository is sufficient if no handoff message survived.
3. For a lost session, trust the last verified remote state. If the expected SHA is absent, investigate an existing review or preserved checkout before repeating work. A prior session may have been interrupted between a push and writing a receipt. Recheck only uncertain claims and state the precise remaining task before resuming.

## Universal prompt

Open shararajat1823-tech/MobileApp_FreeGame on the existing test branch. Read AGENTS.md, CLAUDE.md and docs/aaa-motorcycle/PROJECT_MEMORY.md. Verify origin/test, read CURRENT_TASK, LIVE_CHECKPOINT and HANDOVER, review newer commits and verify the registered Super Master package via docs/aaa-motorcycle/qa/README.md. Resume only an explicitly owner-authorized unfinished step. Save and verify small checkpoints on test. Stop for owner approval at each phase end, even when implementation and tests are complete. Never deploy production.
