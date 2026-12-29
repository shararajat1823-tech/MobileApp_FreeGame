# Phase 66 — Audio

**Status:** specification only; NOT AUTHORIZED. **Prerequisite:** owner-accepted Phase 65 plus all relevant earlier gates and available licensed inputs. **Scope:** Moto Apex only. **Historical coverage:** original v2 phase(s) 22; the new numbering and stop rules supersede historical sequencing.

## Mission and implementation slices
1. Use cleared engine RPM/load layers, shift, tire, wind, scrape, footsteps, lift and boost sounds.
2. spatial mix and pause lifecycle.

For each slice, identify the current function/asset path, its inputs/outputs and transform ownership, record a baseline, implement the smallest compatible change, test it in isolation and in the existing game, then checkpoint. Use the technical requirements below only where applicable to this phase; defer other work to its assigned phase. Do not implement a later phase merely because it appears in historical context.

## Phase-specific acceptance checklist
- [ ] Event/audio synchronization and no orphan loops.
- [ ] test muted/background/resume and multiple racers.
- [ ] license manifest complete.
- [ ] Relevant regressions pass: existing route, race state, saved progress, Android bridge/offline behavior, input and unrelated games; no production change.
- [ ] Raw evidence and before/after comparison attached, with explicit status for every mandatory criterion; owner review required.

## Technical detail inherited from original directive
The following detailed source requirements are retained for traceability and implementation context. Apply only the subset matching this phase's mission; historical phase numbers, continuation instructions and old dependencies are superseded. The complete source is preserved verbatim in `reference/ORIGINAL_MASTER_V2.txt`.

Phase 22 — Authentic audio and synchronization
Original coverage: 15, 25E–G, 27, 29. Goal: mechanical engine character and sound tied to events.
- Source properly licensed motorcycle audio (start, idle, RPM bands under load/off-throttle, shift, engine braking, exhaust, tire, metal slide/impact, suspension, footsteps, leather/lift, wind, crowd, countdown and finish). Record permissions and provenance. No unauthorized recordings or protected music, no paid assets without permission.
- Layer loops by RPM/throttle/load/gear, pitch within credible ranges and crossfade band transitions to avoid obvious loops. Distinct engine identity per bike, transient shift/start, throttle/off-throttle behavior. Spatial opponent engines with attenuation/panning and optional Doppler. Separate buses master/engine/VFX/crowd/UI/music if original or authorized, volume settings and mute.
- Subscribe to physics/animation event markers (step heel strike, grip/lift, impact, boost, ignition, countdown, finish). Avoid repeated event firing; fade on pause/exit, resume properly after audio unlock/user gesture, mobile interruptions and background. Limit voices, distance cull, clipping prevention.
Acceptance/test: audio-video capture comparing RPM/gear steps, load, coast, shifts, boost, collision intensity/surface, walking/lifting/restart, opponent pass; no monotonous volume-only loop or clipping; proposed sync tolerance for transient events within 80 ms on tested device (measure, report audio latency limits), pause stops relevant sounds, 10 restarts no orphan loops.
Evidence: audio manifest and event map, measured sync examples, actual race recording with sound, voice count/memory and browser limitations.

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
