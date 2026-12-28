# Technical decisions

## Established constraints

| Source | Status | Constraint and reason |
| --- | --- | --- |
| Owner and [root instructions](../../AGENTS.md) | Required | Develop on the existing test branch. Use a separate, explicitly authorized production release. |
| [CLAUDE.md](../../CLAUDE.md) and [architecture notes](../ARCADE.md) | Existing architecture | The game lives in `web/index.html`. Android hosts the bundled web game. Keep internal identifiers, the bridge, saves and signing compatible. |
| [Historical baseline](../bike-racing/qa/phase-01/README.md) | Evidence | The earlier game used Three.js r160, WebGL and a 120 Hz race simulation. This observation establishes a comparison point only. |
| Phase 000 | Implemented for continuity | Use Markdown, existing Git history, small commits on test and a read-only Node verification helper. No new service, runtime dependency, background process or CI trigger was introduced. |

## Pending decisions

Engine retention versus migration, renderer targets, mobile budgets, iOS architecture, store packaging, asset procurement and phase-specific technical choices await evidence and owner direction. Phase 00 is recorded below. No migration has been approved.

### 00-R1 · 28 December 2026 · Proposed, awaiting owner review

[Audit and comparative evidence](qa/PHASE_00.md) · checkpoint 00-E. Keep the current renderer and assisted handling as the control for a possible one-rider contact benchmark. Evaluate iOS hosting separately. Compare a native engine only under a new authorization with matching assets, hardware and test inputs. The current game ran at a full 4K drawing buffer on the measured desktop with the optional film pass off. Grip and road contact still failed.

The options were the current game, a native web container, Unity, Unreal and separate web/native clients. Reuse preserves current delivery, while custom animation tooling, hardware coverage and iOS delivery remain open costs. There is no client migration or proposed rollback to execute. Any future experiment needs an isolated, reversible test change with owner approval. No product files were changed by this recommendation.

## Record future decisions

Give each record an ID, date, phase, question, options compared under the same criteria, measured evidence, tradeoffs, consequences, rollback approach, affected files, status and approval source. Link the checkpoint and QA result. Use proposed, accepted, rejected or superseded explicitly. Never turn a suggestion into an approved decision by copying it into a handover.
