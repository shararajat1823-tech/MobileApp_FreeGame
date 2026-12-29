# Phase 69 — Cameras

**Status:** specification only; NOT AUTHORIZED. **Prerequisite:** owner-accepted Phase 68 plus all relevant earlier gates and available licensed inputs. **Scope:** Moto Apex only. **Historical coverage:** original v2 phase(s) 20; the new numbering and stop rules supersede historical sequencing.

## Mission and implementation slices
1. Build chase, cockpit, trackside, crash and cinematic modes with damped motion, collision avoidance and reduced-motion option.

For each slice, identify the current function/asset path, its inputs/outputs and transform ownership, record a baseline, implement the smallest compatible change, test it in isolation and in the existing game, then checkpoint. Use the technical requirements below only where applicable to this phase; defer other work to its assigned phase. Do not implement a later phase merely because it appears in historical context.

## Phase-specific acceptance checklist
- [ ] Both actors visible during crash/recovery.
- [ ] no camera clipping, excessive roll or cuts hiding defects.
- [ ] all modes tested.
- [ ] Relevant regressions pass: existing route, race state, saved progress, Android bridge/offline behavior, input and unrelated games; no production change.
- [ ] Raw evidence and before/after comparison attached, with explicit status for every mandatory criterion; owner review required.

## Technical detail inherited from original directive
The following detailed source requirements are retained for traceability and implementation context. Apply only the subset matching this phase's mission; historical phase numbers, continuation instructions and old dependencies are superseded. The complete source is preserved verbatim in `reference/ORIGINAL_MASTER_V2.txt`.

Phase 20 — Professional cinematic cameras
Original coverage: 13, 25E–H, 27. Goal: communicate speed and weight without hiding problems.
- Create director for chase/close-follow, first-person rider/cockpit, helmet, trackside, low wheel, crash, cinematic replay and garage cameras. Use correct asset anchors, target offset, velocity lookahead, corner anticipation, critically damped spring or stable frame-rate-independent interpolation; e.g. exponential smoothing using 1-exp(-k*dt). Cap FOV change/rotation; subtle suspension input; horizon stabilization independent from full bike lean. Reduced-motion disables shake/strong FOV effects.
- Ray/sphere-cast between subject and camera to prevent clipping into scenery/rider; shorten arm smoothly and restore, avoid near-plane interference. First-person visor/cockpit view should not clip face/helmet; keep visibility and race context. Boost FOV smooth, no fake speed motion. Crash camera tracks both independently sliding subjects using bounds or safe framing, never covers up fall or recovery.
- Manage camera switching, replay timelines, interruptions, pause/resume, restart, orientation/mobile HUD; interpolation uses sim time for gameplay. Preserve user camera choice across appropriate screens.
Acceptance/test: each camera at idle/high speed/turns/boost/collision/recovery, tunnels/barriers, camera switching, FPS changes; no clipped objects, jumps except deliberate cuts, excessive horizon roll, motion sickness cues or abrupt zoom. Verify collision avoidance and reduced-motion; quantify FOV range and camera penetration events.
Evidence: unedited multi-camera lap and crash montage, camera config, collision tests and frame timing.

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
