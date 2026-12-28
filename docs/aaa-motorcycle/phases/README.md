# Phase register

The [roadmap](../PHASE_PROGRESS.md) controls phase numbering. Keep 000 (project memory) distinct from 00 (technical evaluation). The [Phase 000 record](../qa/PHASE_000.md), [Phase 00 report](../qa/PHASE_00.md) and [directive](../SUPER_MASTER_DIRECTIVE.md) preserve the completed assessments and approval gate. The [Phase 00 brief](phase-00.md) was supplied on 28 December 2026 and is preserved verbatim. All 80 development briefs are pending. Do not create speculative specifications.

After the owner supplies a brief, create `phases/phase-<exact number>.md`. Preserve leading zeros. Link the source instructions without embedding private conversations or sensitive information. Include the following sections.

1. Scope, date, owner authorization, exclusions and superseded instructions.
2. Dependencies, baseline commit and measurable acceptance criteria.
3. Small independently recoverable subtasks with completed and partial state.
4. Modified paths, decisions, assets, tests, defects and QA links.
5. Confirmed remote checkpoint SHAs, deployment status and next action or gate.

Keep older records in place. Never reinterpret the [historical audit](../../bike-racing/qa/phase-01/README.md) as a specification for the new Phase 01.
