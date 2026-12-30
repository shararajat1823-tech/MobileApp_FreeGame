# Account handover

Phase: 07
Checkpoint: 07-P18
State: 07-P · NOT READY · Lance race integration and rider repair
Next action: Check public TEST release SHA, asset hash, active race, offline, deployment and Android CI. Finish the regression and timing ledgers. Recover from a fresh clone.

**07-P18** · Owner-authorized TEST visual preview of Lance in Moto Apex with rider corrections and six new finishes. Playback verified locally. Production, acceptance and Phase 08 remain on hold. [07-P brief](phases/phase-07-P.md) · [QA and reproduction](qa/phase-07/RIDER.md) · [07-O](qa/phase-07/LANCE.md). Owner permits a labelled TEST-only preview of the locked bike with disclosed open checks after playable verification, plus the single shared WebKit layout fix. The zero-failure acceptance rule, 00-R1, 02-R and other holds still apply. No phase acceptance, Phase 08 or production work.

## Switch accounts

1. The outgoing session saves the smallest safe change, its tests and the unfinished step. Publish on test, verify the remote SHA and hand off the checkpoint ID, SHA and any limitations. Stop concurrent writing. Never transfer tokens, cookies, private keys or chat exports.
2. The incoming account uses its own authorized GitHub connection. Open the same repository on test, or make a fresh full-history clone. Follow the startup checks, compare the remote checkout, read the checkpoint and review commits since the handoff. The repository is sufficient if no handoff message survived.
3. For a lost session, trust the last verified remote state. If the expected SHA is absent, investigate an existing review or preserved checkout before repeating work. A prior session may have been interrupted between a push and writing a receipt. Recheck only uncertain claims and state the precise remaining task before resuming.

## Universal prompt

Open shararajat1823-tech/MobileApp_FreeGame on the existing test branch. Read AGENTS.md, CLAUDE.md and docs/aaa-motorcycle/PROJECT_MEMORY.md. Verify origin/test, read CURRENT_TASK, LIVE_CHECKPOINT and HANDOVER, review newer commits and verify the registered Super Master package via docs/aaa-motorcycle/qa/README.md. Resume only an explicitly owner-authorized unfinished step. Save and verify small checkpoints on test. Stop for owner approval at each phase end, even when implementation and tests are complete. Never deploy production.
