# Phase register

The [roadmap](../PHASE_PROGRESS.md) controls phase numbering. Keep 000 (project memory) distinct from 00 (technical evaluation). The [Phase 000 record](../qa/PHASE_000.md), [Phase 00 report](../qa/PHASE_00.md) and [directive](../SUPER_MASTER_DIRECTIVE.md) preserve the completed assessments and approval gate. The [Phase 00 brief](phase-00.md) was supplied on 28 December 2026 and is preserved verbatim. The owner accepted Phase 00 as a technical audit only on 29 December 2026. [00-R1](../TECHNICAL_DECISIONS.md) records the approved direction. All 80 development briefs are pending. Await the complete 80-phase AAA Super Master Development Package from the owner. Do not create speculative specifications.

Apply the [phase continuity protocol](../PROJECT_MEMORY.md) to every phase. Check previous instructions, results and unresolved requirements before recording new work. Record implementation, verification and explicit owner acceptance separately. Stop for approval at each phase end.

When the owner supplies a brief and authorizes its registration, create `phases/phase-<exact number>.md`. Preserve leading zeros. Link the source instructions without embedding private conversations or sensitive information. Include the following sections.

1. Scope, date, owner authorization, exclusions and superseded instructions.
2. Dependencies, baseline commit and measurable acceptance criteria.
3. Small independently recoverable subtasks with completed and partial state.
4. Modified paths, decisions, assets, tests, defects and QA links.
5. Confirmed remote checkpoint SHAs, deployment status and next action or gate.

Keep older records in place. Never reinterpret the [historical audit](../../bike-racing/qa/phase-01/README.md) as a specification for the new Phase 01.
