# Phase 04 — Asset pipeline

**Status:** specification only; NOT AUTHORIZED. **Prerequisite:** owner-accepted Phase 03 plus all relevant earlier gates and available licensed inputs. **Scope:** Moto Apex only. **Historical coverage:** original v2 phase(s) 04,06,07; the new numbering and stop rules supersede historical sequencing.

## Mission and implementation slices
1. Provision only approved Blender tooling.
2. pin exporter versions.
3. define metre scale, axes, naming, manifests, source storage, deterministic export and glTF validation.
4. test a licensed sample.

For each slice, identify the current function/asset path, its inputs/outputs and transform ownership, record a baseline, implement the smallest compatible change, test it in isolation and in the existing game, then checkpoint. Use the technical requirements below only where applicable to this phase; defer other work to its assigned phase. Do not implement a later phase merely because it appears in historical context.

## Phase-specific acceptance checklist
- [ ] Repeat export with equivalent geometry and transforms.
- [ ] validate hashes, licenses, pivots, skins and texture paths.
- [ ] missing Blender blocks production.
- [ ] Relevant regressions pass: existing route, race state, saved progress, Android bridge/offline behavior, input and unrelated games; no production change.
- [ ] Raw evidence and before/after comparison attached, with explicit status for every mandatory criterion; owner review required.

## Technical detail inherited from original directive
The following detailed source requirements are retained for traceability and implementation context. Apply only the subset matching this phase's mission; historical phase numbers, continuation instructions and old dependencies are superseded. The complete source is preserved verbatim in `reference/ORIGINAL_MASTER_V2.txt`.

Phase 04 — Photorealistic motorcycle geometry
Original coverage: 2–3, 25B, 26. Goal: one production-quality superbike first, not painted cylinders.
- Obtain approved licensed/original hero sport bike GLB or source model; validate redistribution rights and source quality before integration. If unavailable, block final art gate and specify required files. Do not use commercial-game extraction or fake 3D from image.
- Validate wheelbase, wheel diameter, tire width, rake/trail, ground clearance, seat and peg height, tank and fairing shapes in meters against reference dimensions appropriate for fictional design. Check side/front/rear and close views, normals, UV seams, smoothing and mesh intersections. Decimate only noncritical detail, bake normals from high poly.
- Require actual engine, tire sidewall/tread, rims/spokes, brakes/calipers, forks, rear shock, swingarm, chassis, tank, fairings, windscreen, handlebars/levers, foot pegs, exhaust/outlets, chain/sprockets, dash, bolts and panel gaps. Separate wheel/fork/steer/swingarm pivots; create named local anchors: grip_L/R, peg_L/R, seat, exhaust_0..N, lift_L/R grips, camera, brake/dash as applicable. Document axes, scale, rest transforms.
- Apply LOD budgets §0.5 and LOD switching with hysteresis; actual draw distance and projected screen size from profiling. Use same design in garage and race. Collision proxy separate (simple proxy acceptable invisible, not visible geometry). Preload and fail clearly for missing assets.
Acceptance/test: all components visibly present at 4K studio close-up, front/side/rear views, no primitives as final visuals, tire sits on floor, rotation axes correct, no normals/UV flaws; load/render each LOD, silhouette consistent, no popping severe enough to notice; validate anchor IDs and model license. No asset = BLOCKED, not cosmetic success.
Evidence: actual engine turntable and component crops, mesh/LOD stats, asset manifest, scale/calibration and anchor screenshots.

Phase 06 — Photorealistic 4K human characters
Original coverage: 4–5, 25C, 26. Goal: lifelike rider anatomy and high-quality racing gear, not capsule mannequin.
- Source approved original/licensed anatomically proportioned rigged human with high-quality deformation topology; select body and helmet proportion for chosen bike. Validate mesh deformation around shoulders, elbows, hips, knees and fingers. Use a full-face helmet with separate visor and shell, suit protection, gloves, boots, knee sliders, seams/stitching, material grain, fabric folds and separate gear.
- Hero textures: 4K suit and body/helmet sets where visibly justified, 2K gloves/boots or optimized atlases; proper micro normals and wear. If face is visible, require anatomically correct skin/eyes and facial rig where applicable; use believable skin shading supported by engine. Helmet stays on for podium if no suitable face; never show blank head/mannequin. Do not inflate texture sizes by upsampling.
- Set bind pose, skeleton hierarchy, root, pelvis, spine, neck/head, shoulders, arms/hands/fingers, thighs/shins/feet. Export GLB with skin weights; verify no detached garment, normal flips or major stretching. Optimize skinned LOD with consistent appearance and rig mapping.
- Fit suit/helmet on rider and establish seated neutral pose. Test off-bike standing and walking previews before adding variants. Record rider heights and rig scale.
Acceptance/test: 360° real-time closeups including hands/boots/suit/visor, realistic proportions and surface detail, bent-joint tests and silhouette; no capsule/stick/mannequin, floating or severe intersections. Inspect 4K map content and dimensions; review rig and license. Phase BLOCKED if suitable asset absent.
Evidence: actual engine rider turntable, seated pose and deformation close-ups; texture/triangle/bone counts; licenses and LOD comparison.

Phase 07 — Skeleton, retargeting and inverse kinematics
Original coverage: 4–5, 26. Goal: believable physical contacts on bike and ground.
- Map imported bones to canonical names, retain bind/rest transforms, calibrate retarget scale and orientations per model. Define IK targets from bike anchors in world/rig coordinates; use two-bone IK or solver for arms/legs, stable elbow/knee pole directions and joint limits. Pelvis alignment around seat, spine/neck/gaze correction; smooth weight and pole transitions.
- Order evaluation: state-machine base pose → blended/additive reactions → pelvis/spine → hands/feet IK → fingers/gaze → visual validation. IK contacts vary with state (mounted hand/peg, one foot planted at stop, detach on crash); never lock limbs through ejection. On foot, use terrain raycasts and heel/toe contact, pelvis compensation, planted foot lock; don't solve through bike.
- Introduce contact diagnostics: target and achieved wrist/palm/boot points, error in meters, penetration markers, joint bounds. Proposed normal riding contact tolerance: p95 hand/foot positional error ≤2 cm with short transition excursions ≤5 cm; calibrate against exact model anchors and glove/boot thickness. No visible penetration even if numerical target passes.
- Retarget two sample clips and test both steer directions, max lean, seated idle and mount. If model range impossible, adjust anchors/fit/rig rather than stretching bones.
Acceptance/test: solve both hands/feet across steering range and lean sweep with stable limbs, seat grounded; contact tolerance logged at 60Hz, no visible clipping or IK flips; paused/restart no stale transforms; standalone walking contact tested later Phase 17.
Evidence: contact debug overlays and footage at normal/slow speed, rig map and joint limit table, error CSV across poses.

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
