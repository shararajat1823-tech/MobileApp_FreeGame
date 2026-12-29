# Phase 64 — Lighting shadows reflections

**Status:** specification only; NOT AUTHORIZED. **Prerequisite:** owner-accepted Phase 63 plus all relevant earlier gates and available licensed inputs. **Scope:** Moto Apex only. **Historical coverage:** original v2 phase(s) 11; the new numbering and stop rules supersede historical sequencing.

## Mission and implementation slices
1. Use linear PBR/IBL, exposure and tone mapping, grounded contact shadows and controlled reflection probes.
2. scale shadow tiers.

For each slice, identify the current function/asset path, its inputs/outputs and transform ownership, record a baseline, implement the smallest compatible change, test it in isolation and in the existing game, then checkpoint. Use the technical requirements below only where applicable to this phase; defer other work to its assigned phase. Do not implement a later phase merely because it appears in historical context.

## Phase-specific acceptance checklist
- [ ] Neutral and race views with effects off/on.
- [ ] no crushed blacks or bloom masking.
- [ ] verify shadow stability and frame cost.
- [ ] Relevant regressions pass: existing route, race state, saved progress, Android bridge/offline behavior, input and unrelated games; no production change.
- [ ] Raw evidence and before/after comparison attached, with explicit status for every mandatory criterion; owner review required.

## Technical detail inherited from original directive
The following detailed source requirements are retained for traceability and implementation context. Apply only the subset matching this phase's mission; historical phase numbers, continuation instructions and old dependencies are superseded. The complete source is preserved verbatim in `reference/ORIGINAL_MASTER_V2.txt`.

Phase 11 — Cinematic lighting and shadows
Original coverage: 2, 12, 19. Goal: natural atmosphere, weight and reflections under neutral lights.
- Use directional sunlight, sky/HDR environment appropriate to scene, calibrated exposure and filmic tone mapping; linear/sRGB correct, avoid double tone map. Reflection probes/IBL and contact shadows; use cascade/partitioned shadow maps if supported, bias, near/far distances, PCF or appropriate filtering to avoid acne/float.
- Evaluate ambient occlusion, local reflection detail, physically appropriate highlights, optional SSR only on supported quality; use subtle effects not fake gloss. Shadow budget per preset (4096 proposed Ultra, lower tiers). Use baked static environment lighting when sensible while keeping moving bike/rider correct. Garage lighting distinct but same material calibration.
- Test daylight, cloudy, sunset, optional night later; avoid crushed black rider, oversaturated paint, bloom that hides texture, shadow swimming on fast camera. Ensure tire contact shadow aligns with geometry and ground.
Acceptance/test: matched actual screenshots in neutral/day/sunset; visible tire contact and rider shadow, moving reflections, no acne/peter-panning at normal view, no flickering during orbit; verify Low preset remains readable. Profile GPU cost with lights/shadows off vs on.
Evidence: RAW 4K close-up and race crops, shadow settings, before/after video orbit, GPU/CPU delta.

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
