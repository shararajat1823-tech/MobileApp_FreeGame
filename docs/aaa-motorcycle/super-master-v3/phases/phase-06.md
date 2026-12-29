# Phase 06 — Diagnostics and benchmark harness

**Status:** specification only; NOT AUTHORIZED. **Prerequisite:** owner-accepted Phase 05 plus all relevant earlier gates and available licensed inputs. **Scope:** Moto Apex only. **Historical coverage:** original v2 phase(s) 01,29; the new numbering and stop rules supersede historical sequencing.

## Mission and implementation slices
1. Build seeded input replay, fixed camera stations, cold/warm runs, frame timings and contact metrics.
2. establish control and candidate comparisons.
3. isolate changes.

For each slice, identify the current function/asset path, its inputs/outputs and transform ownership, record a baseline, implement the smallest compatible change, test it in isolation and in the existing game, then checkpoint. Use the technical requirements below only where applicable to this phase; defer other work to its assigned phase. Do not implement a later phase merely because it appears in historical context.

## Phase-specific acceptance checklist
- [ ] Three cold launches and three 60s runs.
- [ ] 10-minute stress.
- [ ] output raw samples and hardware metadata.
- [ ] no engine comparison without approval.
- [ ] Relevant regressions pass: existing route, race state, saved progress, Android bridge/offline behavior, input and unrelated games; no production change.
- [ ] Raw evidence and before/after comparison attached, with explicit status for every mandatory criterion; owner review required.

## Technical detail inherited from original directive
The following detailed source requirements are retained for traceability and implementation context. Apply only the subset matching this phase's mission; historical phase numbers, continuation instructions and old dependencies are superseded. The complete source is preserved verbatim in `reference/ORIGINAL_MASTER_V2.txt`.

Phase 01 — Repository audit, baseline and safe test workflow
Original coverage: 1, 19–24. Goal: find precisely why current visuals and motion look basic; establish verified architecture, not guesses.
- Apply branch policy §0.2; read package manifests, lockfiles, routes, existing game entry, build/deploy scripts, CI environment mappings, asset directories, licensing and scoped instructions. Determine repo root and actual install/run commands; run existing tests before editing.
- Trace input → simulation → transform → renderer → HUD, including physics timestep, collision handling, AI, animation, audio and lifecycle. Inventory all existing models by geometry type, triangles, texture dimensions, rig bones, animations and material maps. Identify primitive assemblies, procedural-only humanoids, rigid lean, fake crashes, teleport recovery, missing assets and visible defects with file/line pointers.
- Run actual game locally; capture menu, bike/rider close-up, moving chase camera, corner, boost, crash/recovery, finish. If a feature doesn't exist, record as absent. Capture same baseline in test only if accessible; verify deployment SHA when possible.
- Record device/browser and measured frame times, memory, loading, draw calls. Inventory keyboard/touch/gamepad, existing functionality and regression scope. Identify current scene scale and asset import coordinate conventions; propose compatible module changes and priority.
- Define test scenario seeds and repeatable routes (straight, slalom, hairpin, high-speed braking, six crash scenarios, both recovery sides). Check availability of capture tooling and real devices.
Acceptance/test: branch verified test; no unrelated changes; build/tests results recorded; actual architecture diagram, asset deficit table, screenshots and baseline benchmark with facts vs assumptions; missing tools/assets listed. Do not mark PASS if no game launch evidence.
Evidence: repo/branch/SHA report, baseline captures and metrics, current architecture, before/after comparison setup, risks and dependency decisions.

Phase 29 — Desktop/mobile optimization and stability
Original coverage: 17, 19, 26. Goal: maintain premium visible quality while achieving measured device performance.
- Profile representative actual hardware (at minimum capable desktop and supported mobile; Chrome/Safari/Edge/Android/iOS where available). Measure cold/warm load, CPU/GPU/render/physics/AI, p95/p99 frame times, median/1% lows, heap/texture budget where accessible, draw calls and memory. Use representative multi-opponent race, boost/weather/crash, garage, replay, 10-min stress. Declare what cannot be measured (e.g. GPU memory browser limits); no fabricated device results.
- Optimize by measured bottleneck: KTX2/Basis format selection, geometry compression Draco/Meshopt if supported, texture atlases/shared material, frustum/distance culling, projected-size LOD and hysteresis, instancing for vegetation/crowd/static scenery, light/shadow scalability, particle pools, skinning LOD and planner update budget, async lazy asset load/preload, cache and explicit disposal. Use stable physics clock; quality reduction does not change race outcome or remove mandatory contacts/recovery.
- Proposed budgets: desktop 60 FPS median with p95 frame time ≤20ms in target benchmark; mobile ≥30 FPS median with p95 ≤40ms, aim 60 capable. Set target device/GPU/renderer/preset/resolution based on audit. Report 1% lows and stalls; calibrate cold load/network budget after Phase 01. No 4K promise on low-power device, no downgrade of hero visible geometry to primitives. Thermal sustained testing if real phone available, report emulation separately.
- Add adaptive quality hysteresis, no toggling every frame, preserve texture clarity/LOD silhouette, reduced motion; test unsupported GPU, settings transitions and memory lifecycle. Use selection→race→replay→garage loops, monitor retained resources; proposed no monotonic heap/GPU resource count growth and within 10% settled baseline after 10 cycles (instrumentation permitting).
Acceptance/test: measured results for each device/preset/opponent count, target FPS/frametime thresholds where hardware supports; native 4K tested separately, adaptive mode dimensions reported; 10-minute stress, 10 lifecycle loops, touch multi-input and no regressions/major artifacts. If real devices absent, explicitly UNTESTED on those devices, not PASS from emulation.
Evidence: device/browser matrix, before/after benchmarks with CSV/raw numbers, CPU/GPU traces, resource counts, side-by-side visual tiers, remaining bottlenecks.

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
