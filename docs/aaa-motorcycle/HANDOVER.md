# Account handover

Phase: 02
Checkpoint: 02-I
State: Closure review complete. Diagnostic guards retested. Regression failures and native evidence gaps remain.
Next action: Await the owner’s explicit Phase 02 decision. Keep Phase 03 on hold.

**30 December 2026 · Moto Apex · test only.** Two QA faults corrected. All eight numerical fixtures and 1,440 steering cases reproduced. Broad browser tests failed and file policy blocked direct launch. All product findings remain open. [Closure review](qa/phase-02/CLOSURE.md) · [02-E report](qa/phase-02/REPORT.md) · [defect register](KNOWN_DEFECTS.md) · [recovery](PROJECT_MEMORY.md) · [receipt](qa/REMOTE_RECEIPT.md). Preserve 00-R1. No owner acceptance, Phase 03 work, product repair or production deployment.

## Switch accounts

1. The outgoing session saves the smallest safe change, its tests and the unfinished step. Publish on test, verify the remote SHA and hand off the checkpoint ID, SHA and any limitations. Stop concurrent writing. Never transfer tokens, cookies, private keys or chat exports.
2. The incoming account uses its own authorized GitHub connection. Open the same repository on test, or make a fresh full-history clone. Follow the startup checks, compare the remote checkout, read the checkpoint and review commits since the handoff. The repository is sufficient if no handoff message survived.
3. For a lost session, trust the last verified remote state. If the expected SHA is absent, investigate an existing review or preserved checkout before repeating work. A prior session may have been interrupted between a push and writing a receipt. Recheck only uncertain claims and state the precise remaining task before resuming.

## Universal prompt

Open shararajat1823-tech/MobileApp_FreeGame on the existing test branch. Read AGENTS.md, CLAUDE.md and docs/aaa-motorcycle/PROJECT_MEMORY.md. Verify origin/test, read CURRENT_TASK, LIVE_CHECKPOINT and HANDOVER, review newer commits and verify the registered Super Master package via docs/aaa-motorcycle/qa/README.md. Resume only an explicitly owner-authorized unfinished step. Save and verify small checkpoints on test. Stop for owner approval at each phase end, even when implementation and tests are complete. Never deploy production.
