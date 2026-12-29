# Phase 80 — Verified TEST release

**Status:** specification only; NOT AUTHORIZED. **Prerequisite:** owner-accepted Phase 79 plus all relevant earlier gates and available licensed inputs. **Scope:** Moto Apex only. **Historical coverage:** original v2 phase(s) 30; the new numbering and stop rules supersede historical sequencing.

## Mission and implementation slices
1. Verify deployment mapping, authorized test build and exact deployed SHA.
2. smoke web and approved beta packages.
3. prepare rollback and store submission checklist.

For each slice, identify the current function/asset path, its inputs/outputs and transform ownership, record a baseline, implement the smallest compatible change, test it in isolation and in the existing game, then checkpoint. Use the technical requirements below only where applicable to this phase; defer other work to its assigned phase. Do not implement a later phase merely because it appears in historical context.

## Phase-specific acceptance checklist
- [ ] Local/remote/deployed alignment, actual test URL and build IDs.
- [ ] owner acceptance separate.
- [ ] production/store submission requires separate approval.
- [ ] Relevant regressions pass: existing route, race state, saved progress, Android bridge/offline behavior, input and unrelated games; no production change.
- [ ] Raw evidence and before/after comparison attached, with explicit status for every mandatory criterion; owner review required.

## Technical detail inherited from original directive
The following detailed source requirements are retained for traceability and implementation context. Apply only the subset matching this phase's mission; historical phase numbers, continuation instructions and old dependencies are superseded. The complete source is preserved verbatim in `reference/ORIGINAL_MASTER_V2.txt`.

Phase 30 — Independent QA, remediation and test deployment
Original coverage: 10, 19–24, 26–29. Goal: independent critical verification and safe release to existing test branch.
- Switch to independent tester perspective; use clean reproducible environment and pinned commit/build, run full regression suite, all critical scenarios below. Play complete races locally and (when authorized and accessible) test environment. Verify before/after actual gameplay, at normal and slow motion, not only unit tests or stills.
- Review art at native 4K on capable device: hero motorcycle and human closeups/turntable, material readability under neutral light, road and environments, animation contacts, both corner directions, weight transfer, mechanical synchronization, crash categories, constrained ragdoll, full walk/lift/remount, boost correct exhaust across models, AI behavior, cameras, weather, audio and complete intro-to-podium.
- Validate every bike/livery in race and garage, each track full race/lap, supported cameras/controls/presets, win/loss/DNF, replay, loading errors, focus/background, orientation and repeated sessions. Inspect unrelated games, nav/auth and browser console, CI build checks. Pairwise combinations except full critical path coverage across all bike geometries and all tracks.
- File defects with severity, steps, expected/actual, capture, commit/seed/device and owner; critical/high defects block release; fix within scope and rerun affected tests plus baseline regression. Medium/low disclosed. If no visual recording ability, do not pass motion gate. Record PASS/FAIL/BLOCKED/UNTESTED separately from code status.
- Verify git status/diff and commit on existing test branch per §0.2. Push only if permitted; validate actual test deploy mapping and logs, compare commit/build ID, smoke same phase scenarios. Report local/remote/test SHA, URL if verified and deployment status. No production deploy or merge without explicit authorization.
Acceptance/test: all mandatory gates V/M/R/P verified or release remains blocked, full race recording and test matrix, no unresolved critical/high defects, accurate delivered asset counts and benchmark results. Deployment claim requires evidence; production unchanged. Never label prototype AAA if actual art/motion fails.
Evidence: final report template below, QA acceptance matrix, before/after captures, raw benchmark and real video, regression/deployment receipts, known issues.

## Applicable permanent standards
Read `standards/TECHNICAL_STANDARDS.md` in full, especially the geometry, contact, physics, device and licensing gates applicable to this phase. Record exact measured values rather than asserting target compliance.

## Mandatory execution protocol (applies to every phase)
1. Recover context: read root/scoped AGENTS.md, CLAUDE.md, existing PROJECT_MEMORY, TECHNICAL_DECISIONS, CURRENT_TASK, LIVE_CHECKPOINT, HANDOVER, KNOWN_DEFECTS, prior phase briefs and QA. Review actual changes since the last accepted phase. Verify test branch, origin, clean checkout and remote alignment; run `node docs/aaa-motorcycle/qa/verify.mjs --remote` after reviewing it. Stop on conflict or absent explicit authorization. Never repeat verified work unnecessarily.
2. Identify actual implementation paths and existing interfaces before editing. Keep game UI and logic in `web/index.html` per repository rules; logical module names are responsibilities, not permission to split files. Preserve #velocity-x, bridge, saves, signing, offline Android bundles and unrelated games. Use a scoped reversible change; no new dependencies, installations, purchases or engine migration without approval.
3. Capture baseline using the relevant fixed seeds, camera, device, quality and input traces. Define test IDs and expected outcomes before implementation. Record asset source, license, scale, version and hashes. If a required tool, asset or device is missing, report exact blocker and do not substitute fake final art.
4. Implement only the authorized phase and its smallest safe slices. Save checkpoint after each separable change and meaningful test, before risky operations or interruption. Keep CURRENT_TASK, LIVE_CHECKPOINT and HANDOVER fields consistent; update progress, changelog, decisions and defects. Stage named paths, inspect diff and secrets, fetch again, push only authorized test changes, verify remote SHA and receipt. Never force push or overwrite another session.
5. Run actual game and applicable existing build/lint/test commands discovered from repository. Compare baseline and candidate under identical conditions. For motion capture uninterrupted normal and quarter-speed footage or timestamped frame sequences; include player/AI where relevant. For art capture neutral studio orthographics, wireframe, closeups and race views. Inspect actual output, correct defects, rerun. No concept image, compilation or polygon count alone passes a visual gate.
6. Report per criterion PASS/FAIL/BLOCKED/UNTESTED (N/A only justified), implementation state, exact commands, expected/actual, raw measurements, evidence paths/checksums, device/browser, build SHA, regressions, changed files, remaining defects and next action. Separate local, pushed, deployed TEST and owner accepted states. Stop at phase end even if all checks pass. No next phase without explicit owner approval.

## Deliverables and stop
Save a phase QA report under the existing QA structure, with a criterion-by-criterion table, evidence index, changed paths, license delta, benchmark delta, checkpoint ID and verified remote SHA. Update existing project memory rather than creating a competing tracker. Stop for owner approval. If blocked, identify the exact missing input and safe next action; do not advance automatically.
