# Technical decisions

## Established constraints

| Source | Status | Constraint and reason |
| --- | --- | --- |
| Owner and [root instructions](../../AGENTS.md) | Required | Develop on the existing test branch. Use a separate, explicitly authorized production release. |
| [CLAUDE.md](../../CLAUDE.md) and [architecture notes](../ARCADE.md) | Existing architecture | The game lives in `web/index.html`. Android hosts the bundled web game. Keep internal identifiers, the bridge, saves and signing compatible. |
| [Historical baseline](../bike-racing/qa/phase-01/README.md) | Evidence | The earlier game used Three.js r160, WebGL and a 120 Hz race simulation. This observation establishes a comparison point only. |
| Phase 000 | Implemented for continuity | Use Markdown, existing Git history, small commits on test and a read-only Node verification helper. No new service, runtime dependency, background process or CI trigger was introduced. |

## Pending decisions

Engine retention versus migration, renderer targets, mobile budgets, iOS architecture, store packaging, asset procurement and phase-specific technical choices await evidence and owner direction. Phase 00 has not started. No migration has been approved.

## Record future decisions

Give each record an ID, date, phase, question, options compared under the same criteria, measured evidence, tradeoffs, consequences, rollback approach, affected files, status and approval source. Link the checkpoint and QA result. Use proposed, accepted, rejected or superseded explicitly. Never turn a suggestion into an approved decision by copying it into a handover.
