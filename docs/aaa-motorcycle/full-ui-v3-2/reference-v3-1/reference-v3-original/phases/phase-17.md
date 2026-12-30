# Phase 17 — Bike LOD and quality gate

**Status:** specification only; NOT AUTHORIZED. **Prerequisite:** owner-accepted Phase 16 plus all relevant earlier gates and available licensed inputs. **Scope:** Moto Apex only. **Historical coverage:** original v2 phase(s) 04,05,09; the new numbering and stop rules supersede historical sequencing.

## Mission and implementation slices
1. Create separate showroom and race LODs.
2. preserve silhouette, wheel radii, pivots and materials.
3. test transition hysteresis and disposal.

For each slice, identify the current function/asset path, its inputs/outputs and transform ownership, record a baseline, implement the smallest compatible change, test it in isolation and in the existing game, then checkpoint. Use the technical requirements below only where applicable to this phase; defer other work to its assigned phase. Do not implement a later phase merely because it appears in historical context.

## Phase-specific acceptance checklist
- [ ] Compare matched images at transition distances.
- [ ] no visible pop or contact shift.
- [ ] record triangle/draw-call/memory budgets.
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

Phase 05 — Physically convincing motorcycle surfaces
Original coverage: 3, 12, 25B. Goal: real paint, rubber, carbon, glass, leather and metal under changing light.
- Inspect UV sets and choose material slots; author/import physically based maps (base color sRGB, normal/metallic/roughness/AO linear); avoid baking direct lighting into base color. Use ORM packing if engine supports it, validate channel convention. Hero primary maps 4096², smaller trim/secondary; compressed runtime variants.
- Implement paint clearcoat and subtle metallic flakes, natural highlights; metal/brushed exhaust anisotropy approximation where supported; tire roughness and tread/sidewall relief; carbon weave normal/detail; seat leather grain/stitching; windshield/visor transparent/transmission with correct sorting and tint. Physically sensible parameters tuned to reference, no blanket metallic/shiny material.
- Include realistic panel edges, bolts, brake rotor detail, fine wear/micro-scratches and original decals. Keep wear subtle and avoid oversaturation. Use studio HDRI and daylight test rigs; ensure materials respond to moving light/view.
- Layer liveries only on paint/decals, never mechanical parts; define original-number decal UV/offset to avoid z-fighting; precompile/load material variants where appropriate.
Acceptance/test: compare controlled views under white studio and track daylight; paint reflections move naturally, rubber matte, glass transparent without sorting artifacts, metal distinct, 4K crops sharp; six color tests eventually Phase 24; no compression artifacts at typical gameplay distance; record texture budget.
Evidence: material contact sheet, 4K unedited close crops, map dimensions/color spaces, material inventory, actual reflections orbit clip.

Phase 09 — Mechanical bike animation
Original coverage: 3, 5–6, 25E–F. Goal: all mechanical movement matches forces and contact.
- Connect wheel angular velocity to drivetrain/contact solver (rolling reference ω≈v/r, distinguish slip), front steering to real steering angle, fork travel to front suspension, swingarm/shock to rear, chain/sprocket to actual drive wheel rate; preserve wheel contact while forks move. Keep brake discs rotating with wheels, calipers mounted to appropriate fork/swingarm.
- Animate levers, throttle/grip, shift pedal with corresponding IK hand/foot action; synchronize RPM and gear dash with actual signals; local subtle engine vibration (not whole-bike wobble), exhaust movement where appropriate. Use bounded interpolation, stable pivots and rest transforms.
- Validate suspension pivots, fork axis, shock range physically based on asset proportions; no stretches or floating tire. Separate visual spring movement from collision geometry; don't double-apply pitch or roll.
Acceptance/test: wheel revolution vs speed on no-slip straight within proposed 5% tolerance; stationary wheel doesn't spin except driven appropriate slip; brake compression observed and rebounds damped; steer movement correct; slow-motion chain/shifts/lever contacts; compare telemetry across low/high speeds.
Evidence: slow-motion side closeups, wheel/steer/suspension telemetry, anchor/pivot debug captures and animation unit tests.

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
