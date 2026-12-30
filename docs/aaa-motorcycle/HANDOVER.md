# Account handover

Phase: 07
Checkpoint: 07-D
State: Source 05 reopened, media verification pending
Next action: Inspect regenerated renders and repeat all 25 source checks three times.

**S07 Vela · 07-D · offline source only.** First full image review exposed a collector crossing the lower painted blade, uneven windscreen reflections and the orbit horizon. Recessed the blade, connected the collector to a flanged socket, changed the screen return to quads, fitted the tank seam and raised the orbit lens. Independent reopen of 05 passed G01–G21 including 182 front and 12 rear expanded tyre tests and selected panel, brake, control and collector overlap checks. No visual or phase approval. A denoising failure required serialized secondary renders and overlapping native-resolution tiles for 4K. [Design and checks](qa/phase-07/DESIGN.md). Preserve [02-R](qa/phase-02/CLOSURE.md) and 00-R1. No earlier gate accepted, no 08 or deployment.

## Switch accounts

1. The outgoing session saves the smallest safe change, its tests and the unfinished step. Publish on test, verify the remote SHA and hand off the checkpoint ID, SHA and any limitations. Stop concurrent writing. Never transfer tokens, cookies, private keys or chat exports.
2. The incoming account uses its own authorized GitHub connection. Open the same repository on test, or make a fresh full-history clone. Follow the startup checks, compare the remote checkout, read the checkpoint and review commits since the handoff. The repository is sufficient if no handoff message survived.
3. For a lost session, trust the last verified remote state. If the expected SHA is absent, investigate an existing review or preserved checkout before repeating work. A prior session may have been interrupted between a push and writing a receipt. Recheck only uncertain claims and state the precise remaining task before resuming.

## Universal prompt

Open shararajat1823-tech/MobileApp_FreeGame on the existing test branch. Read AGENTS.md, CLAUDE.md and docs/aaa-motorcycle/PROJECT_MEMORY.md. Verify origin/test, read CURRENT_TASK, LIVE_CHECKPOINT and HANDOVER, review newer commits and verify the registered Super Master package via docs/aaa-motorcycle/qa/README.md. Resume only an explicitly owner-authorized unfinished step. Save and verify small checkpoints on test. Stop for owner approval at each phase end, even when implementation and tests are complete. Never deploy production.
