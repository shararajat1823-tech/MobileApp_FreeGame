# Phase 19 — Human high-density mesh

**Status:** specification only; NOT AUTHORIZED. **Prerequisite:** owner-accepted Phase 18 plus all relevant earlier gates and available licensed inputs. **Scope:** Moto Apex only. **Historical coverage:** original v2 phase(s) 06; the new numbering and stop rules supersede historical sequencing.

## Mission and implementation slices
1. Sculpt coherent human anatomy with muscle volumes and realistic hands/feet.
2. retopologize deformation loops around shoulders, hips, elbows, knees and digits.
3. retain editable source.

For each slice, identify the current function/asset path, its inputs/outputs and transform ownership, record a baseline, implement the smallest compatible change, test it in isolation and in the existing game, then checkpoint. Use the technical requirements below only where applicable to this phase; defer other work to its assigned phase. Do not implement a later phase merely because it appears in historical context.

## Phase-specific acceptance checklist
- [ ] Inspect wireframe and neutral silhouette.
- [ ] no unintended nonmanifold geometry or primitive limbs.
- [ ] test deep tuck and squat.
- [ ] report source/runtime counts separately.
- [ ] Relevant regressions pass: existing route, race state, saved progress, Android bridge/offline behavior, input and unrelated games; no production change.
- [ ] Raw evidence and before/after comparison attached, with explicit status for every mandatory criterion; owner review required.

## Technical detail inherited from original directive
The following detailed source requirements are retained for traceability and implementation context. Apply only the subset matching this phase's mission; historical phase numbers, continuation instructions and old dependencies are superseded. The complete source is preserved verbatim in `reference/ORIGINAL_MASTER_V2.txt`.

Phase 06 — Photorealistic 4K human characters
Original coverage: 4–5, 25C, 26. Goal: lifelike rider anatomy and high-quality racing gear, not capsule mannequin.
- Source approved original/licensed anatomically proportioned rigged human with high-quality deformation topology; select body and helmet proportion for chosen bike. Validate mesh deformation around shoulders, elbows, hips, knees and fingers. Use a full-face helmet with separate visor and shell, suit protection, gloves, boots, knee sliders, seams/stitching, material grain, fabric folds and separate gear.
- Hero textures: 4K suit and body/helmet sets where visibly justified, 2K gloves/boots or optimized atlases; proper micro normals and wear. If face is visible, require anatomically correct skin/eyes and facial rig where applicable; use believable skin shading supported by engine. Helmet stays on for podium if no suitable face; never show blank head/mannequin. Do not inflate texture sizes by upsampling.
- Set bind pose, skeleton hierarchy, root, pelvis, spine, neck/head, shoulders, arms/hands/fingers, thighs/shins/feet. Export GLB with skin weights; verify no detached garment, normal flips or major stretching. Optimize skinned LOD with consistent appearance and rig mapping.
- Fit suit/helmet on rider and establish seated neutral pose. Test off-bike standing and walking previews before adding variants. Record rider heights and rig scale.
Acceptance/test: 360° real-time closeups including hands/boots/suit/visor, realistic proportions and surface detail, bent-joint tests and silhouette; no capsule/stick/mannequin, floating or severe intersections. Inspect 4K map content and dimensions; review rig and license. Phase BLOCKED if suitable asset absent.
Evidence: actual engine rider turntable, seated pose and deformation close-ups; texture/triangle/bone counts; licenses and LOD comparison.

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
