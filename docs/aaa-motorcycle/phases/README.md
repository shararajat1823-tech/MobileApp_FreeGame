# Phase register

**29 December 2026 · 02-A.** The owner accepted Phase 01 as a technical baseline after verification of 01-E and Android CI and explicitly authorized Phase 02 defect instrumentation only. See the [scope and evidence plan](../qa/phase-02/SCOPE.md). Earlier stops are historical. Keep open failures, 00-R1 and all phase gates. Stop for review before Phase 03.

The [roadmap](../PHASE_PROGRESS.md) controls phase numbering. Keep 000 (project memory) distinct from 00 (technical evaluation). The [Phase 000 record](../qa/PHASE_000.md), [Phase 00 report](../qa/PHASE_00.md) and [directive](../SUPER_MASTER_DIRECTIVE.md) preserve the completed assessments and approval gate. The [Phase 00 brief](phase-00.md) was supplied on 28 December 2026 and is preserved verbatim. The owner accepted Phase 00 as a technical audit only on 29 December 2026. [00-R1](../TECHNICAL_DECISIONS.md) records the approved direction.

## Super Master v3.0 · 00-H · 29 December 2026

The owner supplied [all 80 individual briefs](../super-master-v3/README.md) and a [CSV index](../super-master-v3/PHASE_INDEX.csv). Use `../super-master-v3/phases/phase-NN.md` from this directory, from [01](../super-master-v3/phases/phase-01.md) through [80](../super-master-v3/phases/phase-80.md). Keep each supplied file intact. Do not duplicate the briefs here.

Read the [technical standards](../super-master-v3/standards/TECHNICAL_STANDARDS.md) and [execution protocol](../super-master-v3/standards/EXECUTION_PROTOCOL.md) before any authorized work. Each phase requires explicit owner authorization before execution. Phase 01 was subsequently authorized for baseline reconciliation only.

Apply the [phase continuity protocol](../PROJECT_MEMORY.md) to every phase. Check previous instructions, results and unresolved requirements before recording new work. Record implementation, verification and explicit owner acceptance separately. Stop for approval at each phase end.

For separately supplied briefs outside the V3 package, create `phases/phase-<exact number>.md` only when the owner authorizes registration. Preserve leading zeros. Link the source instructions without embedding private conversations or sensitive information. Include the following sections.

1. Scope, date, owner authorization, exclusions and superseded instructions.
2. Dependencies, baseline commit and measurable acceptance criteria.
3. Small independently recoverable subtasks with completed and partial state.
4. Modified paths, decisions, assets, tests, defects and QA links.
5. Confirmed remote checkpoint SHAs, deployment status and next action or gate.

Keep older records in place. Never reinterpret the [historical audit](../../bike-racing/qa/phase-01/README.md) as a specification for the new Phase 01.
