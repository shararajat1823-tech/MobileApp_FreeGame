# Phase 65 — Weather and atmosphere

**Status:** specification only; NOT AUTHORIZED. **Prerequisite:** owner-accepted Phase 64 plus all relevant earlier gates and available licensed inputs. **Scope:** Moto Apex only. **Historical coverage:** original v2 phase(s) 21; the new numbering and stop rules supersede historical sequencing.

## Mission and implementation slices
1. Implement coherent dry/wet and time-of-day states, rain spray, visibility and surface grip changes.
2. synchronize effects and physics.

For each slice, identify the current function/asset path, its inputs/outputs and transform ownership, record a baseline, implement the smallest compatible change, test it in isolation and in the existing game, then checkpoint. Use the technical requirements below only where applicable to this phase; defer other work to its assigned phase. Do not implement a later phase merely because it appears in historical context.

## Phase-specific acceptance checklist
- [ ] Same track dry/wet.
- [ ] spray from contact, wet grip changes measurable.
- [ ] no rain indoors or unreadable HUD.
- [ ] Relevant regressions pass: existing route, race state, saved progress, Android bridge/offline behavior, input and unrelated games; no production change.
- [ ] Raw evidence and before/after comparison attached, with explicit status for every mandatory criterion; owner review required.

## Technical detail inherited from original directive
The following detailed source requirements are retained for traceability and implementation context. Apply only the subset matching this phase's mission; historical phase numbers, continuation instructions and old dependencies are superseded. The complete source is preserved verbatim in `reference/ORIGINAL_MASTER_V2.txt`.

Phase 21 — Weather, lighting variation and atmosphere
Original coverage: 12, 14, 25D. Goal: scene variations with real traction and visibility.
- Provide sunny/cloudy/sunset/night/light rain/heavy rain modes where capability allows. Model weather state as shared timed data (light intensity/color, cloud/fog, wetness, rain intensity, wind/visibility); no merely background tint. Physically plausible night floodlights with sensible shadows; tune exposure transitions, fog distance and sky.
- Wet asphalt uses lower roughness, wetness masks/puddles and appropriate reflections (probe/SSR fallback), tire spray originates from contact and velocity, rain particles scaled with motion/quality. Avoid water everywhere and heavy postprocessing. Wind affects flags/vegetation; subtle heat haze in desert if supported.
- Map surface wetness to lower available friction/appropriate rolling behavior with smooth transitions; AI and assist use same surface estimate; do not allow steering-only falling under rain/boost. Tire braking distance difference measured. Keep HUD/readability and reduced motion.
- Weather config deterministic for replay. If night/rain unavailable, explicitly mark mode blocked/untested and don't advertise visual options.
Acceptance/test: same bike/track under each implemented mode, compare 4K still and motion; rain spray contact correct, wetness changes actual brake corner response, no steering-only crash; exposure stable, camera visibility and AI correct. Performance with weather on/off; disable costly features per tier without removing traction data.
Evidence: matched weather captures, surface telemetry/braking results, mode coverage table, benchmark and limitations.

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
