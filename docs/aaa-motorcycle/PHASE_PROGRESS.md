# Roadmap and gates

**07-P24** · The rider, private-room, and shared-game repair candidate is now present in the normal source tree. Local Chromium verified the staged lazy load, asset digest, both race views, braking, offline relaunch and Quay acceleration. [Verification record](qa/phase-07/RIDER.md#07-p24).

**07-P23** · P4 rider recovery and R08 handling and four-player recovery passed three consecutive local runs. R09 shared gameplay remains failed and R01 awaits the original editable study. [Results](qa/phase-07/RIDER.md#07-p23).

**07-P22** · The [repair checkpoint](qa/phase-07/RIDER.md#07-p22) preserves the candidate and the observed results for rider contact, room delivery and shared gameplay. Scope is Phase 07 on TEST.

**07-P21** · Checked 2,306 locally available Git blobs against the editable study A and review archive digests, along with available project files and GitHub release assets. The original source is still pending. The new source verifier accepts an original Blender file or its review ZIP. [Evidence and recovery command](qa/phase-07/RIDER.md#07-p21).

**UI-TEST-03** · Implemented [optional auto turn and blue boost](qa/full-ui-v3-2/CONTROLS.md). All 20 scoped test groups passed three consecutive cycles. Check the remote receipt, then wait for owner feedback before further changes.

**UI-TEST-03-QA** · Recorded the [steering and boost baseline](qa/full-ui-v3-2/CONTROLS.md). Implement and verify manual steering by default, optional auto turn and stronger blue boost for TEST.

**UI-TEST-02** · Implemented the [startup, Midnight Circuit, race motion and pause changes](qa/full-ui-v3-2/FLOW.md). All 17 scoped test groups passed in three consecutive runs. Check the remote receipt, then wait for owner feedback before further changes.

**UI-TEST-02-QA** · Recorded the [four-screen baseline and flow checks](qa/full-ui-v3-2/FLOW.md). Verify the revised TEST-only candidate, publish to test, verify website and Android CI and wait for owner feedback.

**UI-TEST-01** · Implemented the [night start screen and five selectable bike editions](qa/full-ui-v3-2/OPENING.md) with 36 finishes. All 12 scoped checks passed in three local cycles. Check the remote receipt for deployment confirmation, then wait for owner feedback. No further changes until the owner responds.

**UI-TEST-01-QA** · Prepared [opening, edition and launch checks](qa/full-ui-v3-2/OPENING.md). The owner requested a clean night start screen and five selectable editions on TEST. Check the final candidate and publish the single owner-authorized preview to TEST, verify the public release, then wait for owner feedback.

**V32-REG** · Registered the [full UI execution order](full-ui-v3-2/01_EXECUTION_ORDER.md) as a supplement, with [verification](qa/full-ui-v3-2/README.md). Verify independent recovery of the registration. Deliver only the owner-requested opening menu preview on TEST and stop for feedback.

| Phase | Scope | Implementation | Verification | Owner acceptance and next action |
| --- | --- | --- | --- | --- |
| 000 | Project memory and recovery | Implemented | PASS for the [document and recovery checks](qa/PHASE_000.md) | Historical setup. V3 recognizes this preparation milestone. |
| 00 | Technical audit and cross-platform engine evaluation | Implemented | PASS for the [audit deliverables](qa/PHASE_00.md). Product failures remain open in the [register](KNOWN_DEFECTS.md). | **Accepted by the owner on 29 December 2026 as a technical audit only.** [00-R1](TECHNICAL_DECISIONS.md) registered at 00-G. |
| 01 | [Baseline reconciliation](super-master-v3/phases/phase-01.md) | Complete | [01-E](qa/phase-01/REPORT.md) and both CI runs verified | Owner accepted the baseline only on 29 December 2026. |
| 02 | [Defect instrumentation](super-master-v3/phases/phase-02.md) | NOT READY. 1,501 passed, 2 failed, 1 blocked, 3 untested. | [02-R](qa/phase-02/CLOSURE.md) | Obtain separate SAVE-01 authorization, original archive, reference stack and installed Android device. Retest all gates. |
| 03–06 | [Roadmap](super-master-v3/README.md) | Deferred | UNTESTED | No acceptance granted |
| 07 | [Rider contact repair](qa/phase-07/RIDER.md) | 07-P24 · NOT READY | Fourteen of sixteen groups have passed. R09 failed and R01 is pending. | Complete the shared gameplay and web regressions. Check any recovered editable study A by digest. |
| 08–80 | [Roadmap](super-master-v3/README.md) | Not started | UNTESTED | Separate authorization required |
| Final release | Website and store validation and release | Not started | BLOCKED pending platform evidence and authorization | No release approved. |

## Development gates · 00-H · 29 December 2026

The [80 linked specifications](super-master-v3/README.md) and [CSV](super-master-v3/PHASE_INDEX.csv) preserve the starting roadmap. V3 identifies 000 and 00 as accepted preparation milestones. Phase 00 acceptance covers the audit alone. Registration grants no product acceptance. Track actual progress here and retain the original package unchanged.

| Gate | Scope in the [technical standards](super-master-v3/standards/TECHNICAL_STANDARDS.md) | Status |
| --- | --- | --- |
| V | [Motorcycle](super-master-v3/phases/phase-17.md), [rider](super-master-v3/phases/phase-28.md) and [animation](super-master-v3/phases/phase-45.md) | UNTESTED |
| M | Dynamics, sharp turns and [full recovery](super-master-v3/phases/phase-58.md) | UNTESTED |
| R | Hero circuit and [complete race flow](super-master-v3/phases/phase-77.md) | UNTESTED |
| P | [Expansion and optimization](super-master-v3/phases/phase-78.md), [independent QA](super-master-v3/phases/phase-79.md) and [verified TEST release](super-master-v3/phases/phase-80.md) | UNTESTED |

No content expansion until the hero gates pass. Independent human art and animation review is required. Missing mandatory evidence means **NOT READY**. Numerical budgets remain proposals. Follow the [execution protocol](super-master-v3/standards/EXECUTION_PROTOCOL.md) and stop for owner review after each phase.

The [technical findings](qa/TECHNICAL_00.md), [runtime evidence](qa/EVIDENCE_00.md) and [00-F TEST recheck](qa/phase-00/TEST_RECHECK.md) retain their original status. The earlier [Phase 01 audit](../bike-racing/qa/phase-01/README.md) and [inspector](../bike-racing/qa/phase-01/inspection.md) belong to a previous numbering scheme. The owner accepted package registration 00-H and authorized V3 Phase 01 only on 29 December 2026.

Follow the [phase continuity protocol](PROJECT_MEMORY.md). Keep implementation, verification, owner acceptance and deployment separate. A failed mandatory check remains FAIL. A missing prerequisite is BLOCKED. A check with no result is UNTESTED. Document any inapplicable check with a reason. Stop for explicit approval at the end of every phase.
