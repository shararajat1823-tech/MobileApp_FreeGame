# Phase 40 — Knee-down and contact

**Status:** specification only; NOT AUTHORIZED. **Prerequisite:** owner-accepted Phase 39 plus all relevant earlier gates and available licensed inputs. **Scope:** Moto Apex only. **Historical coverage:** original v2 phase(s) 08,14; the new numbering and stop rules supersede historical sequencing.

## Mission and implementation slices
1. Use fitted knee slider geometry, road normal and lean-aware pose.
2. allow contact only when physically reachable.
3. avoid forced knee scrape.

For each slice, identify the current function/asset path, its inputs/outputs and transform ownership, record a baseline, implement the smallest compatible change, test it in isolation and in the existing game, then checkpoint. Use the technical requirements below only where applicable to this phase; defer other work to its assigned phase. Do not implement a later phase merely because it appears in historical context.

## Phase-specific acceptance checklist
- [ ] Measure actual skinned knee/road distance.
- [ ] penetration <=10 mm target.
- [ ] sparks only from valid contact.
- [ ] Relevant regressions pass: existing route, race state, saved progress, Android bridge/offline behavior, input and unrelated games; no production change.
- [ ] Raw evidence and before/after comparison attached, with explicit status for every mandatory criterion; owner review required.

## Technical detail inherited from original directive
The following detailed source requirements are retained for traceability and implementation context. Apply only the subset matching this phase's mission; historical phase numbers, continuation instructions and old dependencies are superseded. The complete source is preserved verbatim in `reference/ORIGINAL_MASTER_V2.txt`.

Phase 08 — Natural human riding animation state machine
Original coverage: 5, 10, 25F, 26. Goal: a living racer with anticipatory movement, not whole-mesh tilt.
- Inventory authored/licensed clips; initial target 40–60 meaningful clips (not duplicate filenames), including idle, ignition, mount, launch, slow/cruise, tuck, acceleration, normal/emergency brake, coast, shifts, left/right entry/deep lean/exit, chicane, knee down, look ahead, traction wobble, impact/ejection, recovery, celebration. Use motion-capture-quality sources where practical. Track clip asset, rig, trigger, duration, root motion, interruption, blending, audio marker and evidence.
- Mounted graph: GRID_IDLE → STARTUP → LAUNCH → RIDE blend tree(speed/throttle/brake). Substates CORNER_PREP_L/R → LEAN_L/R → DEEP_L/R → EXIT → RIDE; reversal via blended neutral crossing, no snap. BRAKE/EMERGENCY_BRAKE, SHIFT overlays, BOOST_TUCK; CONTACT_LOSS → CRASH controller; FINISH → COOL_DOWN. Priority crash > race termination > severe brake > traction > normal riding; no boost override of brake or crash. Idle breathing/head changes additive and subtle.
- Inputs from authoritative physics snapshots: speed, acceleration, lateral acceleration, direction, target/actual lean, steering, torque, brake, RPM, slip, suspension, ground contact. Phase 08 may use deterministic signal harness only until Phase 10 real physics; gate remains provisional until live race test. Typical blend windows 100–350 ms, tune for natural momentum. Pre-position hips/shoulders inward before lean; inside knee opens, outside leg supports, head turns toward curve exit; braking upright with controlled forward weight; acceleration tucks behind screen; hips/spine respond to bumps. Arms stay gripping.
- Add physically driven secondary movement with damped filters, never oscillatory artificial dancing. Use mirrored clips only after retarget check, separate left/right authored clips when asymmetry requires. Check no double root rotation.
Acceptance/test: record idle, launch, three acceleration/braking strengths, both corners at multiple angles, deep lean, S curves, gear shift, boosts and bump responses; no whole-body rigid tilt, disconnected limbs, overexaggeration, discontinuity or repeated loop distract; log state transitions/contact error. Full actual-motion revalidation after Phase 10 and 14; no final PASS for mock harness alone.
Evidence: clip coverage and source/license list, state diagram, before/after normal and slow footage, transition trace, contact telemetry.

Phase 14 — Sharp turns with assisted balance
Original coverage: 6, 28 (overrides all earlier conflicting handling). Goal: zero falls solely from steering in default mode.
- Implement speed-sensitive curvature commands, smoothed input, lean/steer rate limits, automatic upright low-speed balance, grip-aware target and countersteer where supported. Use current available grip (combined longitudinal/lateral) to limit requested curvature and torque.
- If requested acceleration/curvature exceeds traction, smoothly reduce drive torque, apply controlled braking where appropriate, broaden turn radius and recover throttle on exit; no sudden yaw, teleport or rigid rotation. Maintain responsiveness and direction reversal. Never treat steering magnitude or fixed lean threshold alone as crash trigger. Separate optional hardcore mode explicitly selected and documented.
- Preserve boost visuals and controls, cap delivered torque within limits; ensure braking remains functional. Use same physical limits for AI planning. Log cause category for any fall: external collision, distinct genuine hazard, validated hard-mode instability, etc.
- Revalidate rider anticipation, hip/knee/spine lean and contact; camera horizon remains readable.
Acceptance/test: proposed 20 repeated sequences per device/control path covering full left/right lock, repeated hairpins/U-turn, S curves, reversal, corner braking, curbs and all speeds; boost on/off; repeat across all bikes/tracks as added. Required zero steering-only falls in default mode (not zero crashes from real impacts). Verify severe collision can still crash. Inspect footage, telemetry speed/lean/slip/assist/causes, no instability.
Evidence: automated scenario logs + actual keyboard/touch footage (gamepad if supported), cause taxonomy, assist tuning comparison.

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
