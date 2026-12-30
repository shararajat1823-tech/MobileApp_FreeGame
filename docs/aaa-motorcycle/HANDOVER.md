# Account handover

Phase: 07
Checkpoint: 07-G
State: Revised Option 05 model saved, geometry preflight passed
Next action: Complete and inspect the new renders, repeat all 25 checks three times, verify and package.

**S07 Vela · 07-G · offline source only.** [Option 05](qa/phase-07/OPTION-05.md) revision 06 rebuilt both ends, screen, front lights, splitter and triple rear light. Resolved steering contact with the fork and brake controls through fairing changes. Saved geometry passed the 21 geometric checks, 1,509 protected records and 20 references matched. Images, verification and package pending. Preserve revision 05. [Design and checks](qa/phase-07/OPTION-05.md). Preserve [02-R](qa/phase-02/CLOSURE.md) and 00-R1. No earlier gate accepted, no 08 or deployment.

## Switch accounts

1. The outgoing session saves the smallest safe change, its tests and the unfinished step. Publish on test, verify the remote SHA and hand off the checkpoint ID, SHA and any limitations. Stop concurrent writing. Never transfer tokens, cookies, private keys or chat exports.
2. The incoming account uses its own authorized GitHub connection. Open the same repository on test, or make a fresh full-history clone. Follow the startup checks, compare the remote checkout, read the checkpoint and review commits since the handoff. The repository is sufficient if no handoff message survived.
3. For a lost session, trust the last verified remote state. If the expected SHA is absent, investigate an existing review or preserved checkout before repeating work. A prior session may have been interrupted between a push and writing a receipt. Recheck only uncertain claims and state the precise remaining task before resuming.

## Universal prompt

Open shararajat1823-tech/MobileApp_FreeGame on the existing test branch. Read AGENTS.md, CLAUDE.md and docs/aaa-motorcycle/PROJECT_MEMORY.md. Verify origin/test, read CURRENT_TASK, LIVE_CHECKPOINT and HANDOVER, review newer commits and verify the registered Super Master package via docs/aaa-motorcycle/qa/README.md. Resume only an explicitly owner-authorized unfinished step. Save and verify small checkpoints on test. Stop for owner approval at each phase end, even when implementation and tests are complete. Never deploy production.
