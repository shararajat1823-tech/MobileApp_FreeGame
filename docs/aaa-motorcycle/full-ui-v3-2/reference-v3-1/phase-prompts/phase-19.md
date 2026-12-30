# Phase 19 — Human high-density mesh
Visual-first execution companion V3.1 • Proposal, not owner authorization

## When and why
- Status at roadmap creation: NOT STARTED.
- Formal predecessor: Phase 18.
- Additional technical dependencies: 18. These are explanatory, not a waiver of the original predecessor requirement.
- Reason for ordering: The approved anatomy provides topology landmarks before detailed hands and rigging.
- Next formal phase: 20. Never start it without approval.


## Copyable authorization (send only when eligible)
I explicitly authorize Phase 19 — Human high-density mesh only, after reviewing and accepting all mandatory prerequisite gates. Apply this companion and the full registered original Phase 19 specification. Use the existing `test` branch only. Follow the visual-first quality and zero-failure contracts. Do not start another phase. If prerequisites or permission are missing, report and stop.

## Implementation slices
1. Sculpt coherent head/torso/limbs and muscle landmarks.
2. retopologize deformation loops at major joints.
3. remove degenerates and intersecting visible surfaces.
4. produce high and low meshes with counted vertices/faces/triangles.

## Phase-specific acceptance
Anatomy, silhouette and pose deformation judged visually; no arbitrary subdivision, primitive assembly or count-only acceptance.
In addition, satisfy each mandatory criterion in the registered original phase and the common contract. Do not use a proposed numeric target as an achieved result.

## Required phase-specific proof
Unclothed neutral anatomy study as appropriate for technical review, suited silhouette, wireframe and bend tests.

## Original source of truth
- Registered phase: `docs/aaa-motorcycle/super-master-v3/phases/phase-19.md`
- Local unchanged copy: `../reference-v3-original/phases/phase-19.md`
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

# Phase 19 — Human high-density mesh

**Status:** specification only; NOT AUTHORIZED. **Prerequisite:** owner-accepted Phase 18 plus all relevant earlier gates and available licensed inputs. **Scope:** Moto Apex only. **Historical coverage:** original v2 phase(s) 06; the new numbering and stop rules supersede historical sequencing.

## Mission and implementation slices
1. Sculpt coherent human anatomy with muscle volumes and realistic hands/feet.
2. retopologize deformation loops around shoulders, hips, elbows, knees and digits.
3. retain editable source.

For each slice, identify the current function/asset path, its inputs/outputs and transform ownership, record a baseline, implement the smallest compatible change, test it in isolation and in the existing game, then checkpoint. Use the technical requirements below only where applicable to this phase; defer other work to its assigned phase. Do not implement a later phase merely because it appears in historical context.

## Phase-specific acceptance checklist
- [ ] Inspect wireframe and neutral silhouette.
- [ ] no unintended nonmanifold geometry or primitive limbs.
- [ ] test deep tuck and squat.
- [ ] report source/runtime counts separately.
- [ ] Relevant regressions pass: existing route, race state, saved progress, Android bridge/offline behavior, input and unrelated games; no production change.
- [ ] Raw evidence and before/after comparison attached, with explicit status for every mandatory criterion; owner review required.

## Technical detail inherited from original directive
The following detailed source requirements are retained for traceability and implementation context. Apply only the subset matching this phase's mission; historical phase numbers, continuation instructions and old dependencies are superseded. The complete source is preserved verbatim in `reference/ORIGINAL_MASTER_V2.txt`.

Phase 06 — Photorealistic 4K human characters
Original coverage: 4–5, 25C, 26. Goal: lifelike rider anatomy and high-quality racing gear, not capsule mannequin.
- Source approved original/licensed anatomically proportioned rigged human with high-quality deformation topology; select body and helmet proportion for chosen bike. Validate mesh deformation around shoulders, elbows, hips, knees and fingers. Use a full-face helmet with separate visor and shell, suit protection, gloves, boots, knee sliders, seams/stitching, material grain, fabric folds and separate gear.
- Hero textures: 4K suit and body/helmet sets where visibly justified, 2K gloves/boots or optimized atlases; proper micro normals and wear. If face is visible, require anatomically correct skin/eyes and facial rig where applicable; use believable skin shading supported by engine. Helmet stays on for podium if no suitable face; never show blank head/mannequin. Do not inflate texture sizes by upsampling.
- Set bind pose, skeleton hierarchy, root, pelvis, spine, neck/head, shoulders, arms/hands/fingers, thighs/shins/feet. Export GLB with skin weights; verify no detached garment, normal flips or major stretching. Optimize skinned LOD with consistent appearance and rig mapping.
- Fit suit/helmet on rider and establish seated neutral pose. Test off-bike standing and walking previews before adding variants. Record rider heights and rig scale.
Acceptance/test: 360° real-time closeups including hands/boots/suit/visor, realistic proportions and surface detail, bent-joint tests and silhouette; no capsule/stick/mannequin, floating or severe intersections. Inspect 4K map content and dimensions; review rig and license. Phase BLOCKED if suitable asset absent.
Evidence: actual engine rider turntable, seated pose and deformation close-ups; texture/triangle/bone counts; licenses and LOD comparison.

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
