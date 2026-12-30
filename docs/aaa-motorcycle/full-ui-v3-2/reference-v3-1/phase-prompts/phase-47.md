# Phase 47 — Tire grip and slip
Visual-first execution companion V3.1 • Proposal, not owner authorization

## When and why
- Status at roadmap creation: NOT STARTED.
- Formal predecessor: Phase 46.
- Additional technical dependencies: 46. These are explanatory, not a waiver of the original predecessor requirement.
- Reason for ordering: Tire response must use actual drivetrain force before suspension/load transfer calibration.
- Next formal phase: 48. Never start it without approval.


## Copyable authorization (send only when eligible)
I explicitly authorize Phase 47 — Tire grip and slip only, after reviewing and accepting all mandatory prerequisite gates. Apply this companion and the full registered original Phase 47 specification. Use the existing `test` branch only. Follow the visual-first quality and zero-failure contracts. Do not start another phase. If prerequisites or permission are missing, report and stop.

## Implementation slices
1. Model longitudinal/lateral slip and combined grip.
2. define surface interface.
3. test braking, cornering, curb and gravel response with existing road.

## Phase-specific acceptance
Grip behaves continuously, no random velocity changes; controlled comparisons and zero steering-only falls maintained.
In addition, satisfy each mandatory criterion in the registered original phase and the common contract. Do not use a proposed numeric target as an achieved result.

## Required phase-specific proof
Slip curves, braking distance runs, skid/road telemetry.

## Original source of truth
- Registered phase: `docs/aaa-motorcycle/super-master-v3/phases/phase-47.md`
- Local unchanged copy: `../reference-v3-original/phases/phase-47.md`
- Original owner 30-phase brief: `../reference-v3-original/reference/ORIGINAL_MASTER_V2.txt`
- Additional requirements: `../03_VISUAL_AND_PLATFORM_STANDARDS.md`, `../04_ZERO_FAILURE_AND_CONTINUITY.md`

## Execution contract — applies to this prompt in full
1. Before editing: fetch and inspect latest `origin/test`; read root/scoped AGENTS.md, CLAUDE.md, PROJECT_MEMORY.md, CURRENT_TASK.md, LIVE_CHECKPOINT.md, HANDOVER.md, PHASE_PROGRESS.md, TECHNICAL_DECISIONS.md, KNOWN_DEFECTS.md, ASSET_LICENSE_MANIFEST.md, previous actual prompts and QA. Inspect `node docs/aaa-motorcycle/qa/verify.mjs --remote` then run it. Confirm owner authorization, prerequisites, no parallel writer, approved TEST workflow and current route/asset identities. If already accepted, do not redo: verify references and stop unless a new gap is authorized.
2. Read the original registered V3 phase file in full plus its technical standards, execution protocol and original V2 appendix. This companion supplements, never weakens, the original. Any discrepancy or earlier phase not accepted is a hold, unless an explicit, recorded owner exception allows only the stated scope. No phase is authorized by this archive itself.
3. Identify actual code, editable asset and runtime paths, ownership, inputs/outputs and integration contracts. Keep game UI/logic in `web/index.html` under repository rules; preserve #velocity-x, Android bridge/offline bundles, signing, saves and other games. Reuse validated work. Define test IDs and expected outputs before edits; capture matched baseline. Work in isolated disposable clone/local stage for risky changes; publish only authorized recoverable paths to `test` following existing safeguards.
4. Implement in small slices. For each slice: inspect references and licenses, implement one coherent change, validate real exports or runtime behavior, inspect negative controls, compare matched evidence, record defects, checkpoint. Do not use placeholder shapes, artificially subdivide, substitute scripted showcase driving, move goalposts, or silently expand scope. No new dependencies, purchases, installations or engine migration without approval.
5. Zero-failure rule: run every applicable mandatory acceptance and regression test; diagnose each failure, fix its actual cause within authorized scope, rerun targeted cases then full suites; repeat while meaningful work remains. Following final correction, three consecutive complete passing regression cycles on the same candidate. Zero failed, skipped or concealed mandatory cases; no weakened assertions, inflated timeouts merely to pass, hidden quality reductions, manipulated clocks, fake captures or false status. Preserve all failed attempts. Expected negative controls and correctly detected future-phase defects are separate from current-phase failures. If mandatory hardware, archive, asset rights or owner scope is unavailable, mark BLOCKED/UNTESTED and stop affected work with exact owner action; never declare unconditional acceptance or automatically advance. No endless blind retries.
6. Use actual game-rendered evidence: identical camera, input seed, resolution, quality, hardware/browser and sample interval. For visual phases supply original/exported wireframes, orthographic and three-quarter views, material crops and actual race views as applicable; for motion supply continuous normal and quarter-speed footage with frame/tick linkage. Technical evidence: per-criterion actual vs expected, units, methods, raw data, hash, device, code/asset SHA. A render or polygon count alone never proves realism. Independent human art review and owner approval remain separate gates. Cloud software rendering, emulation and real physical devices must be labeled separately.
7. After each meaningful implementation and test slice, and before an interruption, update current task, live checkpoint and handover consistently; also update progress, decisions, defects, license manifest and changelog as applicable. Keep exact next action, modified paths, commands/results, blockers and baseline/candidate SHAs. One writer only, fetch before push, no destructive Git, no secrets, no overwrite. Verify remote persistence and fresh-checkout recovery. Large editable sources/evidence in approved durable accessible storage, not a temporary conversation; record SHA-256, size, storage access and reproduction. A local file is not remotely recoverable by default.
8. Run original required suites plus relevant new tests: 1,440 steering cases, zero steering-only falls, 720 positive and 720 negative boost cases, six recovery state progressions, seven diagnostic tests, complete browser/PWA/gameplay and configured shared Node/lint/type/build/Android CI as applicable. Keep Phase 02 outstanding global failures separate; no global zero-failure claim until all global gates pass. Run WebKit/Chromium where required, installed mobile where applicable. Preserve all historical defect assignments.
9. If authorized to publish, require prepublication checks, then use only existing TEST workflow; verify actual deployed build SHA, asset payload, cache/service worker and public gameplay plus Android TEST CI/build. Do not confuse GitHub push and deployed site; no production/store submission. If required postpublish check fails, hold acceptance and follow approved rollback protocol. No unapproved preview or phase transition.
10. Final response starts with simple GitHub TEST / actual TEST website / Android CI / mandatory total / executed / passed / failed / blocked / untested / three consecutive runs / global gate / production / owner acceptance readiness. Include exact denominator and no double counting. Add root causes, changed file register, baseline vs candidate, evidence links, licensing, device limitations, last remote SHA and exact next authorized action. Stop for owner approval.

---
## Full original V3 phase specification (verbatim text, also preserved separately)

# Phase 47 — Tire grip and slip

**Status:** specification only; NOT AUTHORIZED. **Prerequisite:** owner-accepted Phase 46 plus all relevant earlier gates and available licensed inputs. **Scope:** Moto Apex only. **Historical coverage:** original v2 phase(s) 10,13; the new numbering and stop rules supersede historical sequencing.

## Mission and implementation slices
1. Compute longitudinal/lateral slip and combined grip envelope with surface coefficients.
2. apply bounded assistance and contact normals.

For each slice, identify the current function/asset path, its inputs/outputs and transform ownership, record a baseline, implement the smallest compatible change, test it in isolation and in the existing game, then checkpoint. Use the technical requirements below only where applicable to this phase; defer other work to its assigned phase. Do not implement a later phase merely because it appears in historical context.

## Phase-specific acceptance checklist
- [ ] Sweep dry/wet/curb surfaces.
- [ ] no impossible lateral acceleration or NaNs.
- [ ] record slip and force curves.
- [ ] Relevant regressions pass: existing route, race state, saved progress, Android bridge/offline behavior, input and unrelated games; no production change.
- [ ] Raw evidence and before/after comparison attached, with explicit status for every mandatory criterion; owner review required.

## Technical detail inherited from original directive
The following detailed source requirements are retained for traceability and implementation context. Apply only the subset matching this phase's mission; historical phase numbers, continuation instructions and old dependencies are superseded. The complete source is preserved verbatim in `reference/ORIGINAL_MASTER_V2.txt`.

Phase 10 — Motorcycle physics and handling
Original coverage: 6, 19, 28. Goal: heavy, grounded, responsive motion; no direct mesh teleport.
- Evaluate existing physics implementation and compatible solver (e.g. Rapier/Havok only if justified). Choose fixed timestep (proposed 1/60 s, crash/suspension substeps if needed), interpolation and bounded catch-up; suspend clock on pause/background, avoid huge dt.
- Calibrate mass/inertia/wheelbase/COM, engine torque curve by RPM/throttle, gear ratios/final drive/clutch launch, drag (½ρCdA v²), rolling resistance, front/rear braking force, suspension springs/dampers, geometry. Use units documented by Phase 01 and per-bike configuration. Gravity ~9.81 m/s² in meter scale. Apply forces via contact positions and integrate pose rather than translating mesh.
- Estimate normal loads using weight transfer, spring travel and contact normals; model longitudinal/lateral slip, surface friction, combined traction constraint (e.g. friction ellipse), progressive saturation. Use physically informed countersteer/lean target arctan(v²κ/g) for basic steady flat-road corner approximation, adjusted for grip/bank and filtered by lean-rate/steering limits. At low speed use upright assisted balance and responsive geometry, no divide-by-zero; at high speed limit curvature.
- Distinguish assist intervention from genuine crash cause. Controlled brake/torque moderation for exceeding grip, no steering-only falls. Use collision layers static track, bikes, riders, triggers; continuous collision detection for fast bodies where needed; engine/render separation.
- Instrument speed/RPM, acceleration, gear, front/rear normal forces, slip, steer, lean, compression, torque, assist, collision impulses and crash cause. Tune with straight accel/braking distances, coastdown, constant-radius corner and bumps. Refresh Phase 08/09 with real live signals.
Acceptance/test: frame-rate consistency across 30/60/120 render FPS (same seeded input; proposed final position/speed variation <1% when same physics schedule), acceleration/braking/coasting plausible and no negative/NaN values; no tunneling through representative barrier, no wildly oscillating suspension, lean responds to radius/speed. Record measured parameters not arbitrary stats. Validate animation live.
Evidence: physics config and equations/limitations, trace graphs, straight/corner recordings, solver costs and regression tests.

Phase 13 — Road, terrain and surface physics
Original coverage: 6, 12, 14. Goal: detailed asphalt and materially distinct grip/feedback.
- Author/import 4K tiling asphalt albedo/normal/roughness and macro variation, aggregate grain, rubber buildup, braking marks, patch seams, drains and curbs. Blend macro/micro mapping by world scale; correct anisotropic filtering and mip transitions. Decals conform to geometry, polygon offset where needed; avoid z-fighting and repetitive patterns.
- Assign surface IDs to physics triangles/colliders via metadata: asphalt dry/wet later, curb, gravel, grass, runoff. Configure grip/rolling resistance and suspension responses with sensible relative behavior (e.g. gravel lower traction, not random velocity changes). Surface contact emits distinct sound/VFX event with wheel point/normal/slip.
- Add surface-driven skid marks, terrain dust, gravel and tire deformation where feasible, spatially consistent; high quality and mobile budget, reuse VFX pool (Phase 18).
Acceptance/test: matching close crops and high-speed passes; no blur/tiling pop, decals stay grounded; same brake/turn scenario on each surface produces documented difference, no collision seams or unrealistic bounce. Verify material ID and contact event telemetry.
Evidence: 4K road/curb close-ups and race drive clip, surface data/traction curves, memory/performance report.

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
