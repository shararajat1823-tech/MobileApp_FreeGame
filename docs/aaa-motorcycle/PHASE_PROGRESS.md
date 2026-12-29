# Roadmap and gates

| Phase | Scope | Implementation | Verification | Owner acceptance and next action |
| --- | --- | --- | --- | --- |
| 000 | Project memory and recovery | Implemented | PASS for the [document and recovery checks](qa/PHASE_000.md) | Historical setup. No new approval recorded for this phase. |
| 00 | Technical audit and cross-platform engine evaluation | Implemented | PASS for the [audit deliverables](qa/PHASE_00.md). Product failures remain open in the [register](KNOWN_DEFECTS.md). | **Accepted by the owner on 29 December 2026 as a technical audit only.** [00-R1](TECHNICAL_DECISIONS.md) registered at 00-G. |
| 01–80 | AAA motorcycle development | Not started | BLOCKED pending owner instructions | No phase authorized. Await the complete 80-phase AAA Super Master Development Package from the owner. |
| Final release | Website and store validation and release | Not started | BLOCKED pending platform evidence and authorization | No release approved. |

The [technical findings](qa/TECHNICAL_00.md), [runtime evidence](qa/EVIDENCE_00.md) and [00-F TEST recheck](qa/phase-00/TEST_RECHECK.md) retain their original status. The earlier [Phase 01 audit](../bike-racing/qa/phase-01/README.md) and [inspector](../bike-racing/qa/phase-01/inspection.md) belong to a previous numbering scheme. **Phase 01 of the new roadmap has not started.**

Follow the [phase continuity protocol](PROJECT_MEMORY.md). Keep implementation, verification, owner acceptance and deployment separate. A failed mandatory check remains FAIL. A missing prerequisite is BLOCKED. A check with no result is UNTESTED. Document any inapplicable check with a reason. Stop for explicit approval at the end of every phase.
