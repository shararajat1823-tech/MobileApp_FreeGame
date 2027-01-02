# GameWePlay motorcycle project memory

**07-P24** · The rider, private-room, and shared-game repair candidate is now present in the normal source tree. Local Chromium verified the staged lazy load, asset digest, both race views, braking, offline relaunch and Quay acceleration. [Verification record](qa/phase-07/RIDER.md#07-p24).

**07-P23** · P4 rider recovery and R08 handling and four-player recovery passed three consecutive local runs. R09 shared gameplay remains failed and R01 awaits the original editable study. [Results](qa/phase-07/RIDER.md#07-p23).

**07-P22** · The [repair checkpoint](qa/phase-07/RIDER.md#07-p22) preserves the candidate and the observed results for rider contact, room delivery and shared gameplay. Scope is Phase 07 on TEST.

**07-P21** · Checked 2,306 locally available Git blobs against the editable study A and review archive digests, along with available project files and GitHub release assets. The original source is still pending. The new source verifier accepts an original Blender file or its review ZIP. [Evidence and recovery command](qa/phase-07/RIDER.md#07-p21).

**UI-TEST-03** · Implemented [optional auto turn and blue boost](qa/full-ui-v3-2/CONTROLS.md). All 20 scoped test groups passed three consecutive cycles. The [V3.2 companion](full-ui-v3-2/00_START_HERE.md) adds 18 UI work orders to the existing 80 phases. The supplied 07-P18 notes are historical. [07-P20](qa/phase-07/RIDER.md#07-p20) remains the repair record. Preserve 00-R1, 02-R, all deferred phases, the locked Lance asset, zero-failure rule and production hold. No Phase 08, UI-A or UI-B approval. No automatic continuation after this review. Check the remote receipt, then wait for owner feedback before further changes.

**UI-TEST-03-QA** · Recorded the [steering and boost baseline](qa/full-ui-v3-2/CONTROLS.md). The [V3.2 companion](full-ui-v3-2/00_START_HERE.md) adds 18 UI work orders to the existing 80 phases. The supplied 07-P18 notes are historical. [07-P20](qa/phase-07/RIDER.md#07-p20) remains the repair record. Preserve 00-R1, 02-R, all deferred phases, the locked Lance asset, zero-failure rule and production hold. No Phase 08, UI-A or UI-B approval. No automatic continuation after this review. Implement and verify manual steering by default, optional auto turn and stronger blue boost for TEST.

**UI-TEST-02** · Implemented the [startup, Midnight Circuit, race motion and pause changes](qa/full-ui-v3-2/FLOW.md). All 17 scoped test groups passed in three consecutive runs. The [V3.2 companion](full-ui-v3-2/00_START_HERE.md) adds 18 UI work orders to the existing 80 phases. The supplied 07-P18 notes are historical. [07-P20](qa/phase-07/RIDER.md#07-p20) remains the repair record. Preserve 00-R1, 02-R, all deferred phases, the locked Lance asset, zero-failure rule and production hold. No Phase 08, UI-A or UI-B approval. No automatic continuation after this review. Check the remote receipt, then wait for owner feedback before further changes.

**UI-TEST-02-QA** · Recorded the [four-screen baseline and flow checks](qa/full-ui-v3-2/FLOW.md). The [V3.2 companion](full-ui-v3-2/00_START_HERE.md) adds 18 UI work orders to the existing 80 phases. The supplied 07-P18 notes are historical. [07-P20](qa/phase-07/RIDER.md#07-p20) remains the repair record. Preserve 00-R1, 02-R, all deferred phases, the locked Lance asset, zero-failure rule and production hold. No Phase 08, UI-A or UI-B approval. No automatic continuation after this review. Verify the revised TEST-only candidate, publish to test, verify website and Android CI and wait for owner feedback.

**UI-TEST-01** · Implemented the [night start screen and five selectable bike editions](qa/full-ui-v3-2/OPENING.md) with 36 finishes. All 12 scoped checks passed in three local cycles. The [V3.2 companion](full-ui-v3-2/00_START_HERE.md) adds 18 UI work orders to the existing 80 phases. The supplied 07-P18 notes are historical. [07-P20](qa/phase-07/RIDER.md#07-p20) remains the repair record. Preserve 00-R1, 02-R, all deferred phases, the locked Lance asset, zero-failure rule and production hold. No Phase 08, UI-A or UI-B approval. No automatic continuation after this review. Check the remote receipt for deployment confirmation, then wait for owner feedback. No further changes until the owner responds.

**UI-TEST-01-QA** · Prepared [opening, edition and launch checks](qa/full-ui-v3-2/OPENING.md). The owner requested a clean night start screen and five selectable editions on TEST. The [V3.2 companion](full-ui-v3-2/00_START_HERE.md) adds 18 UI work orders to the existing 80 phases. The supplied 07-P18 notes are historical. [07-P20](qa/phase-07/RIDER.md#07-p20) remains the repair record. Preserve 00-R1, 02-R, all deferred phases, the locked Lance asset, zero-failure rule and production hold. No Phase 08, UI-A or UI-B approval. No automatic continuation after this review. Check the final candidate and publish the single owner-authorized preview to TEST, verify the public release, then wait for owner feedback.

**V32-REG** · Registered the [full UI execution order](full-ui-v3-2/01_EXECUTION_ORDER.md) as a supplement, with [verification](qa/full-ui-v3-2/README.md). The [V3.2 companion](full-ui-v3-2/00_START_HERE.md) adds 18 UI work orders to the existing 80 phases. The supplied 07-P18 notes are historical. [07-P20](qa/phase-07/RIDER.md#07-p20) remains the repair record. Preserve 00-R1, 02-R, all deferred phases, the locked Lance asset, zero-failure rule and production hold. No Phase 08, UI-A or UI-B approval. No automatic continuation after this review. Verify independent recovery of the registration. Deliver only the owner-requested opening menu preview on TEST and stop for feedback.

**07-P20** · Lance is playable on TEST at 7a9e7a0. Twelve of sixteen groups passed. P4, R08 and R09 failed, R01 remains blocked. No phase acceptance. [07-P brief](phases/phase-07-P.md) · [QA and reproduction](qa/phase-07/RIDER.md) · [07-O](qa/phase-07/LANCE.md). Owner permits a labelled TEST-only preview of the locked bike with disclosed open checks after playable verification, plus the single shared WebKit layout fix. The zero-failure acceptance rule, 00-R1, 02-R and other holds still apply. No phase acceptance, Phase 08 or production work. Review the TEST preview with the owner. Recover the exact original A source or agree on a separately approved replacement. Resolve posture, multiplayer timing and shared regression findings before claiming full verification.

**S07 Vela · 07-O · Lance TEST preview.** TEST e6d2f8a and Android TEST passed. Ten preview groups passed, three local cycles. No new regression detected. Physical phone checks remain blocked. Keep 07-N and earlier defects open. [Design and checks](qa/phase-07/LANCE.md). Preserve [02-R](qa/phase-02/CLOSURE.md) and 00-R1. No earlier gate accepted, no 08 or production deployment. Stop at the TEST preview. Keep device, rider, performance and prior gates open. Await separate owner authorization.

**Open checkpoint 02-R · NOT READY. 1,501 passed, 2 failed, 1 blocked, 3 untested.** Both complete browser suites passed three consecutive Windows pairs. SAVE-01 and exact raw reproduction failed. Android hardware untested. Obtain separate SAVE-01 authorization, original archive, reference stack and installed Android device. Retest all gates. [Closure](qa/phase-02/CLOSURE.md)

**Historical · 30 December 2026 · 02-O · NOT READY.** [Regression remediation](qa/phase-02/CLOSURE.md) supersedes the prior hold for a decision. Both full suites failed in three pairs. SAVE-01 reproduced on the unchanged product. No authority for shared save repairs, gameplay work, production or Phase 03. The permanent gate below applies. See [handover](HANDOVER.md) before attempting further work.

## Zero-failure gate for all 80 phases

**30 December 2026 · owner directive at 02-J.** Phase 02 remains open for regression verification only. This permanent rule supersedes any earlier suggestion that a mandatory failure or missing test may be waived for progression. Retain the original specifications and instructions.

1. Define the mandatory cases and criteria. Implement only the authorized slice, run every mandatory case, diagnose every failure with evidence, correct within scope, retest affected cases and rerun all applicable complete regression suites. Repeat until all pass on three consecutive runs after the last correction. Any failure or interruption breaks the sequence.
2. Require 100% mandatory passes, zero failures, skips, new regressions, hidden defects, fabricated results or unauthorized production changes. Preserve all attempts including interruptions, exact conditions, before/after results and negative controls. Distinguish detected game defects and expected negative results from failed acceptance checks. Never weaken a check, drop functionality, inflate timeouts to pass, conceal performance, alter clocks to hide failures or reduce quality without approval.
3. When prerequisites are missing, document the exact hardware, permission, license, input or authorization needed and the remaining risk. Record BLOCKED and UNTESTED separately. Preserve findings until fixed and retested. Request separate authority before out-of-phase repairs. Save a verified GitHub test checkpoint for each recoverable change and test cycle, including blockers. Keep project memory, active task, handover, checkpoint, progress, defect register, QA and changelog current. Verify recovery.
4. Begin every completion report with the GitHub test branch status, actual TEST website deployment status, Android CI outcome, total mandatory cases, executed, passed, failed, blocked and untested counts, regression results, consecutive successful runs, production status and phase approval readiness. Define the counting unit and keep prior attempts visible. Distinguish branch pushes, Android builds and website publication.
5. No approval request or advancement with mandatory gaps. Even after passing all gates, stop for explicit owner acceptance and authorization of the next phase. No implicit continuation.

**30 December 2026 · 02-I.** [Phase 02 closure review](qa/phase-02/CLOSURE.md) and [traceability matrix](KNOWN_DEFECTS.md) supersede the original validation-guard and local-tool results. Owner acceptance pending. Read the live checkpoint and receipt before resuming. Stop here until the owner decides on Phase 02. No Phase 03 authorization.

**29 December 2026 · 02-A.** The owner accepted Phase 01 as a technical baseline after verification of 01-E and Android CI and explicitly authorized Phase 02 defect instrumentation only. See the [scope and evidence plan](qa/phase-02/SCOPE.md). Earlier stops are historical. Keep open failures, 00-R1 and all phase gates. Stop for review before Phase 03.

Start here for any account working on Moto Apex (route `velocity-x`). Shared state lives in [MobileApp_FreeGame on test](https://github.com/shararajat1823-tech/MobileApp_FreeGame/tree/test). A fresh authorized checkout with full history is sufficient. No chat transcript, machine path, private key or account token belongs here.

## Current decision and boundary

**00-G · 29 December 2026.** The owner accepted Phase 00 as a technical audit only. [Decision 00-R1](TECHNICAL_DECISIONS.md) retains Three.js as the primary candidate pending controlled benchmarks, establishes a Blender-compatible production direction and keeps iOS evaluation separate. Preserve the existing website, Android integration, saves and unrelated games. The pending-review text in the [dated audit](qa/PHASE_00.md) records its original delivery status. The [owner approval](CONVERSATION_CONTEXT.md) supersedes that review request while preserving the findings.

**00-H · 29 December 2026.** The owner supplied the complete [Super Master v3.0 roadmap](super-master-v3/README.md) for documentation-only registration. This fulfills the wait recorded at [00-G](https://github.com/shararajat1823-tech/MobileApp_FreeGame/commit/aaad9147355810f430744ada626835c106d0a26c). The owner subsequently accepted registration at 00-H. Every phase needs its own authorization before execution and owner acceptance at its end.

**29 December 2026 · Phase 01 only.** The owner authorized [baseline reconciliation](super-master-v3/phases/phase-01.md) with an [evidence supplement](qa/phase-01/SCOPE.md). Read [current task](CURRENT_TASK.md) for the active boundary. Phase 02 required separate authorization, now recorded above.

## Registered development package

- [Roadmap and all 80 individual specifications](super-master-v3/README.md) · [CSV index](super-master-v3/PHASE_INDEX.csv) · [First brief](super-master-v3/phases/phase-01.md) · [Last brief](super-master-v3/phases/phase-80.md). Use [phase progress](PHASE_PROGRESS.md) for live status. Keep the supplied initial states intact.
- Read the [execution protocol](super-master-v3/standards/EXECUTION_PROTOCOL.md) and [technical standards](super-master-v3/standards/TECHNICAL_STANDARDS.md) in full. Apply both alongside 00-R1, the protected integration rules and the checkpoint procedure below. Preserve all substantive [V2 requirements and Appendix A](super-master-v3/reference/ORIGINAL_MASTER_V2.txt). V3 supersedes the old numbering, kickoff and automatic continuation instructions.
- [Registration instructions](super-master-v3/REGISTER_PACKAGE.md) · [Start template](super-master-v3/START_PHASE_TEMPLATE.md) · [QA template](super-master-v3/QA_REPORT_TEMPLATE.md) · [Baseline and sources](super-master-v3/reference/BASELINE.md). A template never grants authorization. The dated audit records remain authoritative for measurements.
- [Verify the package](qa/README.md) against the [supplied checksums](super-master-v3/SHA256SUMS.txt) after recovery. If a specification is missing, altered or conflicts with approved scope, stop and resolve it with the owner. Never reconstruct or silently change a specification.

## Current records

- [Owner scope and standing rules](SUPER_MASTER_DIRECTIVE.md) · [Phase briefs](phases/README.md) · [Technical decisions](TECHNICAL_DECISIONS.md)
- [Defects and verification gaps](KNOWN_DEFECTS.md) · [Asset and license register](ASSET_LICENSE_MANIFEST.md) · [QA guide](qa/README.md)
- [Last remote verification receipt](qa/REMOTE_RECEIPT.md) · [Phase 000 evidence](qa/PHASE_000.md) · [Phase 00 audit as delivered](qa/PHASE_00.md)

## Resume before editing

1. Read the root [AGENTS.md](../../AGENTS.md), [CLAUDE.md](../../CLAUDE.md) and any instructions under your target path. Check `git rev-parse --show-toplevel` and `git status --short --branch --untracked-files=all`. In nested clones, check the exact root. Inspect fetch and push destinations privately and redact credentials. Both must identify `github.com/shararajat1823-tech/MobileApp_FreeGame`.
2. Only use the existing `test` branch tracking `origin/test`. For a new environment use `git clone --config core.autocrlf=false --branch test --single-branch https://github.com/shararajat1823-tech/MobileApp_FreeGame.git` in an empty location. Do not switch a dirty checkout, touch production or discard unpushed work. A missing remote branch, unexpected remote, detached head or conflicting instructions require resolution first.
3. Run the following at the repository root. Fetch updates tracking data. It does not integrate files. If network or permissions fail, label the remote state unverified. Do not publish on a stale assumption.

```sh
git branch --show-current
git rev-parse --abbrev-ref --symbolic-full-name '@{upstream}'
git fetch origin test
git rev-parse HEAD origin/test FETCH_HEAD
git rev-list --left-right --count HEAD...origin/test
git log -6 --oneline origin/test
git log -1 --format=%H origin/test -- docs/aaa-motorcycle/LIVE_CHECKPOINT.md
```

4. The counts are local-only then remote-only. At `0 0` check that HEAD, origin/test and FETCH_HEAD agree. If only behind and clean on test, use `git pull --ff-only origin test` and recheck. If ahead, diverged, dirty or another session is active, inspect `git diff`, `git diff --cached` and `git log --left-right --oneline HEAD...origin/test`. Preserve work. Stop conflicting edits and coordinate ownership. Use `git show origin/test:docs/aaa-motorcycle/LIVE_CHECKPOINT.md` to inspect remote state without overwriting anything.
5. After verifying the source and reviewing the script, run `node docs/aaa-motorcycle/qa/verify.mjs --remote`. It prints the server tip and the full SHA of the latest saved checkpoint. If the script or network is unavailable, verify the same facts via Git and an authorized GitHub connection. A receipt can be older than a push. Use current Git history and inspect any intervening commits.
6. Read [current task](CURRENT_TASK.md), [checkpoint](LIVE_CHECKPOINT.md), [handover](HANDOVER.md), [progress](PHASE_PROGRESS.md), [owner context](CONVERSATION_CONTEXT.md) and [change history](CHANGELOG.md). Check intervening commits, decisions, defects, asset obligations and applicable phase and QA records. Treat a stale checkpoint or a mismatch with code as a finding. Verify affected claims and resume only the first unfinished authorized action. A pending brief is a stop, even if older records propose a next step.

## Permanent phase continuity protocol

Apply this protocol to every future development phase and account handoff.

1. **Recover context.** Follow the remote checks above. Read the owner-supplied package and applicable brief, previous phase instructions, dated approvals, implementation history, tests and evidence. Review the actual changes since the last verified checkpoint.
2. **Reconcile scope.** Preserve approved [technical decisions](TECHNICAL_DECISIONS.md) and [quality objectives](SUPER_MASTER_DIRECTIVE.md). Identify incomplete requirements, open defects and missing evidence. Compare the new brief with existing work to avoid contradictory or duplicate implementation. Surface unresolved conflicts before acting. Never invent missing instructions.
3. **Work within authorization.** Confirm the phase and its scope are explicitly authorized. Save small, continuous, remotely verified checkpoints using the procedure below. Keep the latest decision, scope, evidence and next action recoverable from GitHub.
4. **Report outcomes separately.** Record implementation progress, verification, owner acceptance and deployment independently. Use PASS for verified results, FAIL for observed failures, BLOCKED for missing prerequisites and UNTESTED where no test ran. Label estimates as estimates. Carry unresolved findings forward with their evidence.
5. **Stop at every phase boundary.** Deliver results, limitations and the verified remote SHA. Wait for explicit owner approval. Record the date, scope and source before marking a phase accepted. Neither implementation completion nor passing checks grant acceptance or permission to start the next phase.

## Save small recoverable changes

- Use one writer at a time. Record the phase, short subtask, scope, new instructions and observed remote base before a substantial edit. Save after a separable change, after meaningful testing, before a risky step, before an account switch and when pausing. For long tasks split the next verifiable slice early. A time or quota warning is a reason to checkpoint immediately, even mid-phase.
- Update CURRENT_TASK and LIVE_CHECKPOINT together. Keep the four single-line fields `Phase:`, `Checkpoint:`, `State:` and `Next action:` identical in both and in HANDOVER. In LIVE_CHECKPOINT put the full verified base after `Last confirmed remote SHA:`. Use the same checkpoint ID in CHANGELOG and an exact phase row in PHASE_PROGRESS. Give each checkpoint a unique ID. Record done, partial, untested, exact changed paths, decisions, commands, expected and observed results, errors, blockers, evidence, last confirmed remote SHA and **one exact next action**. Update HANDOVER and PHASE_PROGRESS at milestones, and CHANGELOG for each checkpoint. Record decisions, defects, licenses and QA when affected. Separate implementation from verification. Do not hide a failed test. A partial checkpoint must be safe on TEST. Keep unsafe work isolated from runnable paths and record how to recover it safely.
- Review `git status --short --branch -uall`, file contents, sizes, licenses and test results. Stage named paths only. Inspect `git diff --cached --stat`, `git diff --cached` and `git diff --cached --check`. Exclude secrets, unrelated files, local captures and unlicensed sources. Commit a small coherent unit with the phase and checkpoint ID. Never wait for phase completion.
- Fetch again before publishing. Require the remote to equal the recorded base. Check `git log --oneline origin/test..HEAD` for unexpected commits. With authorization, push only `git push origin HEAD:refs/heads/test`. A connected GitHub account may submit an equivalent reviewed tree on the verified parent and advance **test only** with the expected old SHA and force disabled. Compare file trees and fast-forward only a clean checkout. No force push, automatic conflict resolution, destructive reset or branch deletion.
- On a race or rejected update, preserve work and report the competing head. If write access is unavailable, keep the scoped diff and test evidence, mark it **local only**, and use the supported review path targeting `test` with owner approval. Never create a new branch or route changes to live to bypass access. An unmerged review is a separate recovery source. Give its URL and required approval explicitly.
- Fetch and verify after publication. Compare the intended SHA, `git rev-parse origin/test` and `git ls-remote origin refs/heads/test`. Inspect the remote checkpoint and changes. Record the confirmed SHA in the next checkpoint and give it to the owner. At handoff or closure, update `qa/REMOTE_RECEIPT.md` with the verified checkpoint ID, full SHA and observed results in a separate receipt-only commit. Verify that commit too. Never create another receipt for a receipt. Distinguish local, pushed, CI, deployed TEST and approved release. A commit cannot contain its own final SHA. The path-specific log above identifies the latest checkpoint commit, even after a receipt-only commit. Always inspect newer remote commits too.

## Interruption cases

| Last surviving state | Safe continuation |
| --- | --- |
| Local edits or unpushed commit only | Preserve and inspect the original checkout if available. Another machine cannot retrieve these from GitHub. Establish what was lost before repeating work. |
| Remote checkpoint marked partial | Confirm the content and recorded test results, address outstanding failures and follow its next action. Keep unfinished scope visible. |
| Push succeeded, receipt missing or older | Read the checkpoint at the SHA resolved from origin/test. Compare later commits, verify the change and record the missing receipt after confirmation. |
| Remote changed under a second account | Stop concurrent edits. Fetch and inspect changed paths, owners and intent. Agree who continues. Never force the remote back to a previously observed SHA. |
| Published change needs rollback | Preserve evidence. With explicit approval, use a reviewed revert on test, retest and checkpoint the result. |

## Scope and boundaries

The owner wants a high-fidelity motorcycle game for web, Apple App Store and Google Play. These are targets. The current approved workflow is TEST first. Keep the existing application and all other games working. No engine migration or production release without explicit approval. See [existing racing notes](../VELOCITY_TEST.md) and [historical audit](../bike-racing/qa/phase-01/README.md). Those records predate the new roadmap.

The protocol relies on a session actually saving its work. No background daemon, periodic job or chat synchronization is installed. Abrupt loss can destroy everything since the last remote save. Keep important reasoning, reproducible evidence and the next action in the repository, excluding private conversation content.

## 02-P · Accelerated regression review

**30 December 2026 · Phase 02 only.** GT 610 available. Cache installation failed on the default profile and succeeded under a short temporary path. SAVE-01 remains open. [Evidence](qa/phase-02/CLOSURE.md#02-p--accelerated-regression-review) · [attempt log](qa/phase-02/windows.json) · [defects](KNOWN_DEFECTS.md) · [gate](PROJECT_MEMORY.md#zero-failure-gate-for-all-80-phases). Preserve 00-R1. No Phase 03 or release. Finish the baseline and three consecutive current browser pairs on Windows, then verify remaining gates.

## 02-Q · Accelerated regression review

**30 December 2026 · Phase 02 only.** Baseline and first two accelerated pairs passed. Separate SAVE-01 regression added. Archive and Android hardware remain unavailable. [Evidence](qa/phase-02/CLOSURE.md#02-q--accelerated-regression-review) · [attempt log](qa/phase-02/windows.json) · [defects](KNOWN_DEFECTS.md) · [gate](PROJECT_MEMORY.md#zero-failure-gate-for-all-80-phases). Preserve 00-R1. No Phase 03 or release. Finish the third pair and independent checks. Keep SAVE-01 open pending owner authority.

## 02-R · Accelerated regression review

**30 December 2026 · Phase 02 only.** Both complete browser suites passed three consecutive Windows pairs. SAVE-01 and exact raw reproduction failed. Android hardware untested. [Evidence](qa/phase-02/CLOSURE.md#02-r--accelerated-regression-review) · [attempt log](qa/phase-02/windows.json) · [defects](KNOWN_DEFECTS.md) · [gate](PROJECT_MEMORY.md#zero-failure-gate-for-all-80-phases). Preserve 00-R1. No Phase 03 or release. Obtain separate SAVE-01 authorization, original archive, reference stack and installed Android device. Retest all gates.
