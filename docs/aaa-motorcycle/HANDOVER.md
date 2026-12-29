# Account handover

Phase: 01
Checkpoint: 01-C
State: In progress. Local studio and race captures complete.
Next action: Verify isolated TEST clips and desktop and touch profiles, then reconcile the acceptance matrix.

### Phase 01 · 29 December 2026

The owner accepted [00-H](https://github.com/shararajat1823-tech/MobileApp_FreeGame/commit/411cbc93d5947c80736a9a22056dada0024f7200) and authorized [Phase 01 only](super-master-v3/phases/phase-01.md). Follow the [supplement and test plan](qa/phase-01/SCOPE.md) and [checkpoint procedure](PROJECT_MEMORY.md). No gameplay changes. No Phase 02 authorization. [00-R1](TECHNICAL_DECISIONS.md), [open defects](KNOWN_DEFECTS.md) and [licensing limits](ASSET_LICENSE_MANIFEST.md) remain in force.

Progress update · [Captured the baseline](qa/phase-01/CAPTURE.md) and [local motion](qa/phase-01/motion.json). All five browser suites passed here. The first concurrent TEST capture lost its WebGL context and is excluded. M-01, M-02 and device and licensing gaps remain open.

Recover the [latest checkpoint](LIVE_CHECKPOINT.md) and compare [the receipt](qa/REMOTE_RECEIPT.md) against GitHub. Verify the V3 package per [QA](qa/README.md) and inspect any newer commits. The [historical media](qa/EVIDENCE_00.md) are separate from the repository.

## Switch accounts

1. The outgoing session saves the smallest safe change, its tests and the unfinished step. Publish on test, verify the remote SHA and hand off the checkpoint ID, SHA and any limitations. Stop concurrent writing. Never transfer tokens, cookies, private keys or chat exports.
2. The incoming account uses its own authorized GitHub connection. Open the same repository on test, or make a fresh full-history clone. Follow the startup checks, compare the remote checkout, read the checkpoint and review commits since the handoff. The repository is sufficient if no handoff message survived.
3. For a lost session, trust the last verified remote state. If the expected SHA is absent, investigate an existing review or preserved checkout before repeating work. A prior session may have been interrupted between a push and writing a receipt. Recheck only uncertain claims and state the precise remaining task before resuming.

## Universal prompt

Open shararajat1823-tech/MobileApp_FreeGame on the existing test branch. Read AGENTS.md, CLAUDE.md and docs/aaa-motorcycle/PROJECT_MEMORY.md. Verify origin/test, read CURRENT_TASK, LIVE_CHECKPOINT and HANDOVER, review newer commits and verify the registered Super Master package via docs/aaa-motorcycle/qa/README.md. Resume only an explicitly owner-authorized unfinished step. Save and verify small checkpoints on test. Stop for owner approval at each phase end, even when implementation and tests are complete. Never deploy production.
