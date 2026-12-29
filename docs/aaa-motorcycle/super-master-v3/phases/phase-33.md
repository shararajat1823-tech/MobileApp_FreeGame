# Phase 33 — Approach and mount

**Status:** specification only; NOT AUTHORIZED. **Prerequisite:** owner-accepted Phase 32 plus all relevant earlier gates and available licensed inputs. **Scope:** Moto Apex only. **Historical coverage:** original v2 phase(s) 17,26; the new numbering and stop rules supersede historical sequencing.

## Mission and implementation slices
1. Align rider to accessible bike side, plant support foot, grip bars, swing leg over seat and settle pelvis.
2. adapt to seat height.

For each slice, identify the current function/asset path, its inputs/outputs and transform ownership, record a baseline, implement the smallest compatible change, test it in isolation and in the existing game, then checkpoint. Use the technical requirements below only where applicable to this phase; defer other work to its assigned phase. Do not implement a later phase merely because it appears in historical context.

## Phase-specific acceptance checklist
- [ ] Both approach sides where accessible.
- [ ] continuous visible sequence.
- [ ] no bike penetration or airborne support foot.
- [ ] Relevant regressions pass: existing route, race state, saved progress, Android bridge/offline behavior, input and unrelated games; no production change.
- [ ] Raw evidence and before/after comparison attached, with explicit status for every mandatory criterion; owner review required.

## Technical detail inherited from original directive
The following detailed source requirements are retained for traceability and implementation context. Apply only the subset matching this phase's mission; historical phase numbers, continuation instructions and old dependencies are superseded. The complete source is preserved verbatim in `reference/ORIGINAL_MASTER_V2.txt`.

Phase 17 — Human locomotion, lift, mount and rejoin
Original coverage: 9–10, 25F, 27. Goal: one uninterrupted believable interactive recovery, for player and AI, with physical effort.
- Explicit state and entry/exit contracts:
  | State | Entry | Exit/interrupt |
  |---|---|---|
  | Settling | rider/bike separated, dynamic motion | both stable and safe, otherwise wait/replan |
  | Ground recovery | inspect actual face-up/down/side pose | roll/plant palms and blend to kneel; no snap |
  | Kneel/stand | hands/knees supported | stable standing and balance; interruption handled |
  | Locate/approach | compute actual bike position and safe side | navigable path found; avoid obstacles/racing traffic |
  | Walk/run | locomotion clip, root/stride matching | stop at interaction point; replan if bike moving |
  | Approach align | correct side and valid stance | grip and foot targets within tolerance |
  | Grip/lift | both hands valid, planted feet | gradual constrained bike lift, no snap |
  | Stabilize | upright supported bike | suspension settles and stance safe |
  | Mount | accessible seat side | one foot grounded, swing leg, pelvis/seat settle |
  | Restart | grip/peg contacts attached | ignition event, RPM/audio, valid energy/state |
  | Safe rejoin | route clear | controlled acceleration, blend ride |
- Author/license motion for roll, palms push, kneel, stand, walk, jog, start/stop, turning, crouch, grip/lift both sides, mount from accessible side. Retarget to rig, use root motion or stride-synchronized movement, foot IK on terrain, planted foot locking and pelvis correction. Visible heel-toe steps and natural knee/hip/arm/head motion; no foot skating. Proposed planted foot drift ≤2 cm per contact on static level ground; visually inspect uneven ground.
- Plan safe route using track recovery nav areas/obstacle occupancy, actual bike resting position, collision avoidance and replan if moving/blocked. AI avoids crashed bodies. Choose lift based on actual left/right fall orientation and valid lift anchors; solve stance and grips before constraining bike. Gradually apply rotation/translation using joint/servo/interaction constraint coordinated with authored body movement; use feasible speed and gravity/weight cues, bend knees and shift COM; never simply set upright transform. Avoid clipping at hands, wheels or barriers.
- Mount uses leg arc clear of fairing/seat, planted outside foot, pelvis seating, grip and peg IK, restart at event. Safe rejoin with collision risk checks; preserve race positions/checkpoints. Handle pause/resume, restart, finish, another impact and inaccessible states. Document explicit fallback only for unrecoverable location or solver corruption (reason, validation, safe placement, penalties where appropriate); never select fallback for normal cases.
Acceptance/test: uninterrupted normal + slow-motion recordings for face-up/down/side, both lift sides, low/high speed/front/side/low/high-side, uneven surface, obstacle navigation, bike still sliding, repeat crashes, AI recovery, pause/restart mid-lift; proposed zero routine teleport, deadlock, foot skate or hand float; test every bike geometry after Phase 24. Confirm no fake timer-only transitions and actual grip/plant/lift constraints. Record fallback frequency/reason (zero in normal scenarios).
Evidence: state timeline/event markers, path and anchor debug, contact/foot drift telemetry, continuous fall-to-walk-to-lift-to-remount footage, tests for interruption and repeated recovery.

Phase 26 — Race start, grid, launch and cinematic sequencing
Original coverage: 18, 25E, 26. Goal: continuous opening sequence using selected actual assets and fair race start.
- Race session graph: BOOT → GARAGE → CONFIG → LOADING → FLYOVER → GRID_PREP → COUNTDOWN → RACING → FINISH/ABANDONED → RESULTS. Pause overlays suspend fixed clock as appropriate. Keep race initialization idempotent (asset load, spawn grid, reset RNG/timers/clips/replay/boost/AI).
- Use actual track flyover, pit lane, grid and selected models. Animate racers approach/walk, mount with contacts, glove adjust/visor close, hands/feet align, staggered idle, ignition, natural vibrations and suspension settling. Grid personnel/crowd where assets/budget permits. Camera timeline and animation event sync; skip jumps to validated end states without teleporting during active play.
- Starting lights and 3-2-1-GO authoritative sim/session time, audio/HUD synchronized, explicit false start rule (prevent until GO or documented penalties); no race movement prematurely. Launch with clutch/torque, controlled traction, individual AI reaction, rider tuck and real acceleration. Transition to chosen camera smoothly.
Acceptance/test: full intro normal and skipped, pause/background during countdown, repeated start/restart, failed asset load recovery; no duplicate racer or premature start; HUD/audio/camera synchronized, validated grid positions; launch motion physically believable. At least 10 repeated launches, compare race clock and input unlock.
Evidence: continuous menu-to-GO footage with actual model IDs, timeline event logs, state tests and skip equivalence.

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
