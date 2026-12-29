# Phase 54 — Slide tumble and settle

**Status:** specification only; NOT AUTHORIZED. **Prerequisite:** owner-accepted Phase 53 plus all relevant earlier gates and available licensed inputs. **Scope:** Moto Apex only. **Historical coverage:** original v2 phase(s) 15,16; the new numbering and stop rules supersede historical sequencing.

## Mission and implementation slices
1. Use contact friction, damping and angular momentum.
2. determine settle by velocity/contact windows rather than timer alone.

For each slice, identify the current function/asset path, its inputs/outputs and transform ownership, record a baseline, implement the smallest compatible change, test it in isolation and in the existing game, then checkpoint. Use the technical requirements below only where applicable to this phase; defer other work to its assigned phase. Do not implement a later phase merely because it appears in historical context.

## Phase-specific acceptance checklist
- [ ] Six crash fixtures and repeated crashes.
- [ ] calf penetration <=10 mm target, no routine teleport.
- [ ] record worst frames.
- [ ] Relevant regressions pass: existing route, race state, saved progress, Android bridge/offline behavior, input and unrelated games; no production change.
- [ ] Raw evidence and before/after comparison attached, with explicit status for every mandatory criterion; owner review required.

## Technical detail inherited from original directive
The following detailed source requirements are retained for traceability and implementation context. Apply only the subset matching this phase's mission; historical phase numbers, continuation instructions and old dependencies are superseded. The complete source is preserved verbatim in `reference/ORIGINAL_MASTER_V2.txt`.

Phase 15 — Independent bike and rider crash physics
Original coverage: 7, 10, 14, 28. Goal: impact-dependent non-graphic crashes, not identical falls.
- Implement crash controller evaluating relative velocity, impulse, contact point/normal, orientation, slip and traction state. Thresholds calibrated against mass/impact scenarios; never trigger solely from steering in assisted mode. Gate severe/low-speed cases and prevent multiple detach events per impact.
- State graph RIDING → DESTABILIZE → SEPARATE → IMPACT → SLIDE/TUMBLE → SETTLING → RECOVERY_READY; direction-specific partial animation before detach where appropriate. On release remove grip/seat/peg constraints, transfer rider pose and velocities (linear plus rotational component at body position), simulate bike independently. Preserve momentum and surface-dependent friction/damping; collisions with environment and other racers, filtered to avoid self-explosion. Ragdoll integration Phase 16.
- Low-side: gradual inward fall after non-steering-only genuine traction hazard, natural separation; high-side: slip then abrupt grip recovery under appropriate genuine conditions; front impact: relative momentum carries rider forward; side impact: lateral/angular response; rear: forward/angular response; low-speed balance loss from genuine hazard gradual; high-speed: long slide/appropriate tumble, no cartoon bounce. Use controlled QA injection for scenarios not naturally reachable in assisted mode; clearly label injection vs gameplay.
- Contact-led sparks only scraping metal, dust/gravel by surface, audio contact event; no explosion, no graphic injuries. Camera keeps both bodies visible (Phase 20). Stop boost at crash.
Acceptance/test: at least three repeated trials per category and multiple impact directions/speeds; separate body IDs/trajectories and collisions with momentum transfer, no 90° snap, random launch, teleport, rigid rider or identical sequence; check 60Hz logs, CCD, settling. No steering-trigger regressions.
Evidence: crash recordings normal/slow (front/side/rear/low/high-side/low-speed), impulse/velocity traces, state timeline, test seed.

Phase 16 — Anatomically constrained human ragdoll
Original coverage: 7–8, 10, 27. Goal: natural physical falling, ground contact and pose continuity.
- Build articulated colliders for head/neck, torso segments, pelvis, upper/lower arms, hands, thighs, calves and feet. Assign reasonable proportional segment masses summing to rider mass, center of masses, joint axes and anatomical limits calibrated for the actual rig. Use capsule/convex shapes for invisible physics only; adjust body dimensions and contacts to suit. Adjacent body self-collision filtering, environment and bike collision, solver iteration/damping and restitution tuned to prevent overlap/explosion.
- Transfer animation pose and per-bone velocities at detach; disable animation ownership of dynamic bones, optional partial ragdoll blending only for mild collision reaction. Apply velocity continuity, avoid ragdoll launching from interpenetrating colliders. Track contact normals, body energy and rest orientation. On settle (proposed linear speed <0.15 m/s and angular <0.3 rad/s for 0.5s, tune), choose appropriate get-up pose; smoothly align root, blend motor constraints/animation and re-enable IK.
- Use safe finite-number guards and report solver failure; no invisible routine teleport. Maintain pause/resume and race termination.
Acceptance/test: repeat crash categories at low/medium/high speed and different surfaces; anatomy within joint constraints, no stretch or impossible neck/limb rotation, no unintended tunneling or jitter beyond settling; transfer pose and velocity with no obvious snap. Review at 0.25x, frame sequences and from two angles; stress 30 repeated fall/reset tests, note solver exceptions. Recovery logic final in Phase 17.
Evidence: rig/body/joint map, collision masks, pose transition and telemetry, normal/slow clips, solver costs.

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
