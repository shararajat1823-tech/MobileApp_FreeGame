# Phase 68 — Overtake defend and avoid

**Status:** specification only; NOT AUTHORIZED. **Prerequisite:** owner-accepted Phase 67 plus all relevant earlier gates and available licensed inputs. **Scope:** Moto Apex only. **Historical coverage:** original v2 phase(s) 19; the new numbering and stop rules supersede historical sequencing.

## Mission and implementation slices
1. Predict traffic gaps, choose legal alternate lines, avoid fallen actors and rejoin safely.
2. enforce comparable grip/boost rules.

For each slice, identify the current function/asset path, its inputs/outputs and transform ownership, record a baseline, implement the smallest compatible change, test it in isolation and in the existing game, then checkpoint. Use the technical requirements below only where applicable to this phase; defer other work to its assigned phase. Do not implement a later phase merely because it appears in historical context.

## Phase-specific acceptance checklist
- [ ] Dense grid, blocked line, near miss and recovery traffic.
- [ ] no persistent collisions or unfair impossible passes.
- [ ] Relevant regressions pass: existing route, race state, saved progress, Android bridge/offline behavior, input and unrelated games; no production change.
- [ ] Raw evidence and before/after comparison attached, with explicit status for every mandatory criterion; owner review required.

## Technical detail inherited from original directive
The following detailed source requirements are retained for traceability and implementation context. Apply only the subset matching this phase's mission; historical phase numbers, continuation instructions and old dependencies are superseded. The complete source is preserved verbatim in `reference/ORIGINAL_MASTER_V2.txt`.

Phase 19 — Competitive AI and race progress foundation
Original coverage: 11, 18, 25F. Goal: independent opponents using same physics, animation and recovery.
- Generate racing line from track spline with braking zones, curvature, apex, exit, grip, elevation and boundaries; sample lookahead and estimate safe target speed based on lateral grip. Use path following and speed control (PID or appropriate controller with saturation) to issue same normalized steer/throttle/brake/boost inputs, not direct position edits.
- Strategic states: GRID, FOLLOW_LINE, PLAN_PASS, PASS_LEFT/RIGHT, DEFEND, YIELD/AVOID, RECOVER, REJOIN, FINISH. Per-racer identity/skill/aggression/risk/reaction time/consistency/braking/cornering. Seed randomness for reproducible test, no fixed formation. Evaluate nearby racer positions and predicted motion, available lane width, overtaking gap, safe braking and obstacle risk. AI crashes physically, uses same ragdoll/recovery; avoids fallen rider/bike and rejoin.
- Create authoritative race progress now: ordered checkpoints, direction-aware crossing, lap count, projected along-track progress constrained to valid corridor/sector, sector/best lap times and ranking. Rank finished racers by validated finish, active by validated laps+progress; handle reversing, shortcuts and off-track without false lap or jumps. DNF/quit final Phase 27.
- Optional difficulty via reaction, precision, target margin and planning, no hidden boosts or teleport. AI boost comparable energy rules. Use configurable opponent count and scalable update rates for planner (physics tick remains fixed).
Acceptance/test: run seeded races with multiple opponents and difficulty levels, at least 10 documented race simulations in hero track; demonstrate side-by-side racing, overtake under braking/straight, defense, avoidance, real crash/rejoin; zero illegal shortcut/reverse laps or unexplained speed cheating. Test checkpoint order, ties and crashes; compare player/AI physics configs. Log behavior decisions.
Evidence: actual AI overtaking/avoidance/recovery footage, path debug, lap/position test traces, race outcomes and difficulty data, CPU cost.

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
