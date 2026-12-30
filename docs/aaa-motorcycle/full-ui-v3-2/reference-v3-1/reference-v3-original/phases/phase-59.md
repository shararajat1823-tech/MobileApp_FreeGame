# Phase 59 — Boost and exhaust

**Status:** specification only; NOT AUTHORIZED. **Prerequisite:** owner-accepted Phase 58 plus all relevant earlier gates and available licensed inputs. **Scope:** Moto Apex only. **Historical coverage:** original v2 phase(s) 18; the new numbering and stop rules supersede historical sequencing.

## Mission and implementation slices
1. Preserve energy state machine and torque ramp.
2. attach flames to named outlets with airflow, audio, rider tuck and FOV.
3. pool effects.

For each slice, identify the current function/asset path, its inputs/outputs and transform ownership, record a baseline, implement the smallest compatible change, test it in isolation and in the existing game, then checkpoint. Use the technical requirements below only where applicable to this phase; defer other work to its assigned phase. Do not implement a later phase merely because it appears in historical context.

## Phase-specific acceptance checklist
- [ ] Every outlet and livery.
- [ ] simultaneous touch steering/boost.
- [ ] depletion/crash/pause extinguish.
- [ ] zero steering-only falls.
- [ ] Relevant regressions pass: existing route, race state, saved progress, Android bridge/offline behavior, input and unrelated games; no production change.
- [ ] Raw evidence and before/after comparison attached, with explicit status for every mandatory criterion; owner review required.

## Technical detail inherited from original directive
The following detailed source requirements are retained for traceability and implementation context. Apply only the subset matching this phase's mission; historical phase numbers, continuation instructions and old dependencies are superseded. The complete source is preserved verbatim in `reference/ORIGINAL_MASTER_V2.txt`.

Phase 18 — Boost, exhaust fire and realistic surface VFX
Original coverage: 14, 28–29. Goal: premium visually plausible arcade boost with correct mechanics and emissions.
- Define READY → ACTIVATION → RAMP_UP → ACTIVE → RAMP_DOWN → COOLDOWN/DEPLETED → RECHARGE; configure capacity, energy consumption per sim second, torque multiplier, safe speed limit, recharge delay/policy. Authoritative physics tick determines delivered boost, energy and intervention; repeat presses cannot bypass capacity. Preserve steering/brakes and simultaneous touch input. Brake/traction limits torque; release/depletion/crash/pause/finish ends VFX/audio cleanly; reset documented rules.
- Per model, validated local exhaust anchor(s) with orientation and scale; support single/dual/side/under-seat. Transform using actual bike and component pose. Emit compact animated blue-white core, orange flicker edges, taper, turbulence, airflow trailing, optional restrained heat distortion/local light and nonidentical dual flicker. Scale from delivered boost/throttle/RPM; flames originate inside outlets, never from arbitrary transform. Arcade effect, not claimed reality of sustained exhaust flames.
- Sync rider tuck, arms, RPM/load, suspension, wheels and actual acceleration, subtle camera FOV, wind/engine/boost audio and HUD energy/recharge. Respect reduced-motion, flash reduction and quality settings.
- Implement pooled contact effects: smoke when slip sufficient, sparks when metal contact and sliding, dust/gravel when surface supports, rain spray later, skid decals along actual contact; cap pool, lifetime, distance and offscreen spawning. No random explosions, effect leakage or oversized rocket jets.
Acceptance/test: every exhaust layout and camera (including replay later), 20 repeated press/depletion/charge cycles, boost full-lock turns no steering fall, braking/collision/pause/restart/finish; energy nonnegative and never above capacity, effect disappears when state invalid; origin matches outlet within asset-specific tolerance (~1–2 cm proposed), no floating or rider clip; measure multiple boosted racers effects cost. Test correct VFX on asphalt/gravel/grass.
Evidence: flame anchor closeup and slow clip, state/energy/torque trace, input multi-touch video, pooled counts and frame times, VFX origin demos.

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
