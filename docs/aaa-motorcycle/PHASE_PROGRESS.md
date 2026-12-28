# Roadmap and gates

| Phase | Scope | Implementation | Verification | Exit condition |
| --- | --- | --- | --- | --- |
| 000 | Permanent project memory, continuous checkpoints and recovery | Implemented | PASS | [Recovered the first checkpoint](qa/PHASE_000.md) from GitHub and validated the document set. Confirm the current saved revision via the [receipt](qa/REMOTE_RECEIPT.md) and Git history. |
| 00 | Existing game audit and cross-platform game engine evaluation | Partial | UNTESTED | [Runtime and TEST measurements verified](qa/EVIDENCE_00.md). [Technical findings recorded](qa/TECHNICAL_00.md). Comparative review pending. [Audit brief received](phases/phase-00.md). Technical assessment only. No engine choice approved. |
| 01–80 | AAA motorcycle development | Not started | BLOCKED | Detailed specifications pending. No individual scope or acceptance criteria have been approved. |
| Final release | Website, iOS and Android validation and approved release | Not started | BLOCKED | Require platform evidence and explicit release approval. |

The previous [Phase 01 audit](../bike-racing/qa/phase-01/README.md) and [inspector](../bike-racing/qa/phase-01/inspection.md) are historical inputs. They do not complete Phase 00 or any phase in 01–80.

Keep implementation (not started, partial, implemented) separate from verification (PASS, FAIL, BLOCKED, UNTESTED, NOT APPLICABLE with a reason). PASS requires evidence for the actual criteria. A failed mandatory check means FAIL. Missing prerequisites mean BLOCKED. A check with no evidence is UNTESTED.
