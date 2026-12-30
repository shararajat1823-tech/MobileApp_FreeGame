# Account handover

Phase: 07
Checkpoint: UI-TEST-01-QA
State: 07-P · NOT READY · TEST menu verification in progress
Next action: Check the final candidate and publish the single owner-authorized preview to TEST, verify the public release, then wait for owner feedback.

**UI-TEST-01-QA** · Prepared [opening, edition and launch checks](qa/full-ui-v3-2/OPENING.md). The owner requested a clean night start screen and five selectable editions on TEST. The [V3.2 companion](full-ui-v3-2/00_START_HERE.md) adds 18 UI work orders to the existing 80 phases. The supplied 07-P18 notes are historical. [07-P20](qa/phase-07/RIDER.md#07-p20) remains the repair record. Preserve 00-R1, 02-R, all deferred phases, the locked Lance asset, zero-failure rule and production hold. No Phase 08, UI-A or UI-B approval. No automatic continuation after this review.

## Switch accounts

1. The outgoing session saves the smallest safe change, its tests and the unfinished step. Publish on test, verify the remote SHA and hand off the checkpoint ID, SHA and any limitations. Stop concurrent writing. Never transfer tokens, cookies, private keys or chat exports.
2. The incoming account uses its own authorized GitHub connection. Open the same repository on test, or make a fresh full-history clone. Follow the startup checks, compare the remote checkout, read the checkpoint and review commits since the handoff. The repository is sufficient if no handoff message survived.
3. For a lost session, trust the last verified remote state. If the expected SHA is absent, investigate an existing review or preserved checkout before repeating work. A prior session may have been interrupted between a push and writing a receipt. Recheck only uncertain claims and state the precise remaining task before resuming.

## Universal prompt

Open shararajat1823-tech/MobileApp_FreeGame on the existing test branch. Read AGENTS.md, CLAUDE.md and docs/aaa-motorcycle/PROJECT_MEMORY.md. Verify origin/test, read CURRENT_TASK, LIVE_CHECKPOINT and HANDOVER, review newer commits and verify the registered Super Master package via docs/aaa-motorcycle/qa/README.md. Resume only an explicitly owner-authorized unfinished step. Save and verify small checkpoints on test. Stop for owner approval at each phase end, even when implementation and tests are complete. Never deploy production.
