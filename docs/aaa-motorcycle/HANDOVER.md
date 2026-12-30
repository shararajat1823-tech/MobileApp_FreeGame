# Account handover

Phase: 02
Checkpoint: 02-M
State: Test reporting corrected. Mandatory stability gate pending.
Next action: Finish three controlled full browser pairs and preserve every attempt.

**30 December 2026 · TEST only.** Confirmed 50 evidence hashes, six ordered returns, 1440 steering cases and both boost groups. Negative controls caught missing cards and timer faults. Browser and native gaps remain. [Regression evidence](qa/phase-02/CLOSURE.md#regression-remediation) · [open findings](KNOWN_DEFECTS.md) · [recovery and permanent gate](PROJECT_MEMORY.md) · [receipt](qa/REMOTE_RECEIPT.md). No product repair, production deployment, Phase 02 acceptance or Phase 03 authorization.

## Switch accounts

1. The outgoing session saves the smallest safe change, its tests and the unfinished step. Publish on test, verify the remote SHA and hand off the checkpoint ID, SHA and any limitations. Stop concurrent writing. Never transfer tokens, cookies, private keys or chat exports.
2. The incoming account uses its own authorized GitHub connection. Open the same repository on test, or make a fresh full-history clone. Follow the startup checks, compare the remote checkout, read the checkpoint and review commits since the handoff. The repository is sufficient if no handoff message survived.
3. For a lost session, trust the last verified remote state. If the expected SHA is absent, investigate an existing review or preserved checkout before repeating work. A prior session may have been interrupted between a push and writing a receipt. Recheck only uncertain claims and state the precise remaining task before resuming.

## Universal prompt

Open shararajat1823-tech/MobileApp_FreeGame on the existing test branch. Read AGENTS.md, CLAUDE.md and docs/aaa-motorcycle/PROJECT_MEMORY.md. Verify origin/test, read CURRENT_TASK, LIVE_CHECKPOINT and HANDOVER, review newer commits and verify the registered Super Master package via docs/aaa-motorcycle/qa/README.md. Resume only an explicitly owner-authorized unfinished step. Save and verify small checkpoints on test. Stop for owner approval at each phase end, even when implementation and tests are complete. Never deploy production.
