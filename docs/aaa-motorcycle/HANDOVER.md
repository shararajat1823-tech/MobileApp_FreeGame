# Account handover

Phase: 00
Checkpoint: 00-H
State: Phase 00 accepted for audit only. Super Master v3.0 registered as specifications only.
Next action: Await explicit owner authorization for Phase 01 — Baseline reconciliation.

## What the next account must recover

- **Owner decision, 29 December 2026.** [00-R1](TECHNICAL_DECISIONS.md) retains Three.js as the primary candidate, conditional on measured visual quality and performance. The future asset workflow must support Blender. Preserve web and Android integration, progress and other games. Evaluate iOS separately.
- **Scope.** The owner accepted the audit. The approval supersedes the pending-review language in the historical [report](qa/PHASE_00.md). [Defects and verification gaps](KNOWN_DEFECTS.md) remain open. The proposed benchmark, pipeline implementation, purchases and releases require separate authorization.
- **00-H · 29 December 2026.** The owner supplied the [complete roadmap](super-master-v3/README.md). Verify the [package integrity and file count](qa/README.md), then read the [technical standards](super-master-v3/standards/TECHNICAL_STANDARDS.md), [execution protocol](super-master-v3/standards/EXECUTION_PROTOCOL.md) and [phase register](phases/README.md). All 80 individual briefs are in `super-master-v3/phases/`. No previous session or ZIP is required to read them.
- **Stop here.** [Phase 01](super-master-v3/phases/phase-01.md) has not started. Every phase requires explicit owner authorization before execution. Historical prompts and templates cannot authorize work. Follow the [permanent objectives](SUPER_MASTER_DIRECTIVE.md) and [continuity protocol](PROJECT_MEMORY.md).
- **Verify recovery.** From a clean full-history checkout of `test`, run `git fetch origin test` and `node docs/aaa-motorcycle/qa/verify.mjs --remote`. Compare the [checkpoint](LIVE_CHECKPOINT.md) and [receipt](qa/REMOTE_RECEIPT.md) with Git history. A clean checkout contains the decision and measurements. Exact historical recordings require their [separate archives](qa/EVIDENCE_00.md).

## Switch accounts

1. The outgoing session saves the smallest safe change, its tests and the unfinished step. Publish on test, verify the remote SHA and hand off the checkpoint ID, SHA and any limitations. Stop concurrent writing. Never transfer tokens, cookies, private keys or chat exports.
2. The incoming account uses its own authorized GitHub connection. Open the same repository on test, or make a fresh full-history clone. Follow the startup checks, compare the remote checkout, read the checkpoint and review commits since the handoff. The repository is sufficient if no handoff message survived.
3. For a lost session, trust the last verified remote state. If the expected SHA is absent, investigate an existing review or preserved checkout before repeating work. A prior session may have been interrupted between a push and writing a receipt. Recheck only uncertain claims and state the precise remaining task before resuming.

## Universal prompt

Open shararajat1823-tech/MobileApp_FreeGame on the existing test branch. Read AGENTS.md, CLAUDE.md and docs/aaa-motorcycle/PROJECT_MEMORY.md. Verify origin/test, read CURRENT_TASK, LIVE_CHECKPOINT and HANDOVER, review newer commits and verify the registered Super Master package via docs/aaa-motorcycle/qa/README.md. Resume only an explicitly owner-authorized unfinished step. Save and verify small checkpoints on test. Stop for owner approval at each phase end, even when implementation and tests are complete. Never deploy production.
