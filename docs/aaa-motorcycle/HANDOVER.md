# Account handover

Phase: 00
Checkpoint: 00-B
State: partial

Next action: Complete the Ultra and wet measurements, review the visuals and platform constraints, then write the engine comparison, evidence and recommendation in qa/PHASE_00.md.

Collected the original game inventory, seven synthetic rig poses, controlled race and six recovery sequences. Confirmed road penetration and static fingers. Captured Auto and touch-layout performance. See [checkpoint](LIVE_CHECKPOINT.md) for verification and outstanding work. Only the [Phase 00 audit](phases/phase-00.md) is authorized. No runtime edits, engine migration, purchase, production release or Phase 01. The previous numbering is historical.

## Switch accounts

1. The outgoing session saves the smallest safe change, its tests and the unfinished step. Publish on test, verify the remote SHA and hand off the checkpoint ID, SHA and any limitations. Stop concurrent writing. Never transfer tokens, cookies, private keys or chat exports.
2. The incoming account uses its own authorized GitHub connection. Open the same repository on test, or make a fresh full-history clone. Follow the startup checks, compare the remote checkout, read the checkpoint and review commits since the handoff. The repository is sufficient if no handoff message survived.
3. For a lost session, trust the last verified remote state. If the expected SHA is absent, investigate an existing review or preserved checkout before repeating work. A prior session may have been interrupted between a push and writing a receipt. Recheck only uncertain claims and state the precise remaining task before resuming.

## Universal prompt

Open shararajat1823-tech/MobileApp_FreeGame on the existing test branch. Read AGENTS.md, CLAUDE.md and docs/aaa-motorcycle/PROJECT_MEMORY.md. Verify origin/test, read CURRENT_TASK, LIVE_CHECKPOINT and HANDOVER, review newer commits and resume only the next authorized unfinished step. Save and verify small checkpoints on test. Stop at pending approval. Never deploy production.
