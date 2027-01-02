# Technical decisions

**07-P24** · The rider, private-room, and shared-game repair candidate is now present in the normal source tree. Local Chromium verified the staged lazy load, asset digest, both race views, braking, offline relaunch and Quay acceleration. [Verification record](qa/phase-07/RIDER.md#07-p24).

**07-P23** · P4 rider recovery and R08 handling and four-player recovery passed three consecutive local runs. R09 shared gameplay remains failed and R01 awaits the original editable study. [Results](qa/phase-07/RIDER.md#07-p23).

**07-P22** · The [repair checkpoint](qa/phase-07/RIDER.md#07-p22) preserves the candidate and the observed results for rider contact, room delivery and shared gameplay. Scope is Phase 07 on TEST.

**07-P21** · Checked 2,306 locally available Git blobs against the editable study A and review archive digests, along with available project files and GitHub release assets. The original source is still pending. The new source verifier accepts an original Blender file or its review ZIP. [Evidence and recovery command](qa/phase-07/RIDER.md#07-p21).

## Established constraints

| Source | Status | Constraint and reason |
| --- | --- | --- |
| Owner and [root instructions](../../AGENTS.md) | Required | Develop on the existing test branch. Use a separate, explicitly authorized production release. |
| [CLAUDE.md](../../CLAUDE.md) and [architecture notes](../ARCADE.md) | Existing architecture | The game lives in `web/index.html`. Android hosts the bundled web game. Keep internal identifiers, the bridge, saves and signing compatible. |
| [Historical baseline](../bike-racing/qa/phase-01/README.md) | Evidence | The earlier game used Three.js r160, WebGL and a 120 Hz race simulation. This observation establishes a comparison point only. |
| Phase 000 | Implemented for continuity | Use Markdown, existing Git history, small commits on test and a read-only Node verification helper. No new service, runtime dependency, background process or CI trigger was introduced. |

## 00-R1 · Three.js and asset production

**Accepted direction · Phase 00 · 29 December 2026 · Checkpoint 00-G.** The [owner’s final approval](CONVERSATION_CONTEXT.md) resolves the proposal recorded on 28 December at 00-E. The approval covers the technical audit and architecture direction only. It authorizes no implementation or experiment.

### Decision

Retain the existing **Three.js architecture as the primary development candidate**, subject to controlled visual quality and performance benchmarks. Preserve the website architecture, `#velocity-x` route, Android WebView and offline bundles, app bridge, identifiers, signing identity, saved progress and unrelated games. Evaluate iOS application integration separately. No iOS container has been selected. Do not migrate to Unity or Unreal Engine at this stage.

Establish a professional **Blender-compatible asset production pipeline** under future authorized work. Develop and validate one premium hero motorcycle, one realistic rider and one high-quality track before expanding the library. The [permanent quality objectives](SUPER_MASTER_DIRECTIVE.md) apply throughout.

### Evidence and tradeoffs

The [five-way comparison](qa/PHASE_00.md) considered the current stack, a native web container, Unity, Unreal Engine and separate web/native clients. Only the current implementation was measured. It already shares the game between the web and Android and preserves offline assets, assisted handling, boost and progression. The team still maintains the custom animation, physics and shader code and must validate it on target devices.

The [desktop Ultra run](qa/EVIDENCE_00.md) sustained a 3840 × 2160 drawing buffer on the audited Apple M5 with the optional film pass off. The [rig and road probes](qa/phase-00/TEST_RECHECK.md) exposed static finger joints and road penetration in the skinned geometry before rendering. An engine change alone would leave those problems unresolved. Physical mobile performance, upgraded assets and alternative engine performance remain untested.

### Asset production direction

1. Preserve licensed editable high-density source geometry, scale, references, authorship and export versions. Confirm rights for modification, retargeting, embedding and distribution in the [asset register](ASSET_LICENSE_MANIFEST.md).
2. Prepare optimized runtime meshes and levels of detail with professional topology, UVs and baked PBR materials. Document mechanical pivots and contact anchors, rest poses, skin weights, corrective deformation and motion rights. Keep source and runtime counts separate.
3. Check repeatable Blender-compatible exports against the existing glTF loader, rider contact, silhouette, motion and device budgets. Inspect neutral and race lighting at matching camera positions. Record visible results alongside technical measurements. The pipeline has not been built or provisioned.

### Conditions for reconsideration

Reconsider the engine **only if reproducible measurements demonstrate that the existing architecture cannot meet approved requirements**. Control the assets, poses, input traces, scene, quality settings, devices and sampling windows. Compare visual evidence, contact errors, frame times, memory and actual drawing buffers. Isolate asset, rig and integration defects before attributing a shortfall to the engine.

Running the [proposed benchmark](qa/PHASE_00.md), comparing engines or migrating requires separate owner authorization. Mobile budgets, store packaging, asset procurement and phase-specific acceptance criteria remain open. Preserve the existing implementation as the recoverable baseline and document feature parity, costs and rollback before any approved change. No runtime files changed at registration. There is no engine change to roll back.

## 00-H · 29 December 2026 · Specification references

[Super Master v3.0](super-master-v3/README.md) retains 00-R1. Its [technical standards](super-master-v3/standards/TECHNICAL_STANDARDS.md) define the asset, contact, physics, platform, licensing and evidence requirements. Treat numerical budgets as proposed. Keep the [measured baseline](qa/EVIDENCE_00.md) separate. The [execution protocol](super-master-v3/standards/EXECUTION_PROTOCOL.md) requires explicit authorization for each phase. No new engine, tool, benchmark or platform decision was made at registration.

## Record future decisions

Give each record an ID, date, phase, question, options compared under the same criteria, measured evidence, tradeoffs, consequences, rollback approach, affected files, status and approval source. Link the checkpoint and QA result. Use proposed, accepted, rejected or superseded explicitly. Never turn a suggestion into an approved decision by copying it into a handover.


## 07-A · isolated design authorization

30 December 2026. Owner explicitly authorized Phase 07 offline motorcycle source ahead of 06 acceptance, including the portable Blender 4.3.2 tool. This exception only changes work order. Keep 02-R open, 03–06 deferred and 08 held. All zero-failure and review gates remain. Preserve 00-R1, Three.js and runtime paths. Use TEST-only source checkpoints with CI skip markers to avoid APK publication. No distribution or store submission. See [control sheet](qa/phase-07/DESIGN.md).

## 07-P1 · Scoped contact work

Owner authorized road clearance and finger articulation only. Both failures verified against 07-O. See the [owner exception](phases/phase-07-P.md) and [technical details](qa/phase-07/RIDER.md). No change to motorcycle design, engine or gate ownership.

## 07-P2 · Scoped contact work

Ground solver replay reduced the worst penetration from 256.015 mm to 3.538 mm. Grip, visual and regression gates remain open. See the [owner exception](phases/phase-07-P.md) and [technical details](qa/phase-07/RIDER.md). No change to motorcycle design, engine or gate ownership.

## 07-P3 · Scoped contact work

All 30 local digit rotations exercised. Riding palm p95 under 6.50 mm on each side. Remount transition and strain failed review. See the [owner exception](phases/phase-07-P.md) and [technical details](qa/phase-07/RIDER.md). No change to motorcycle design, engine or gate ownership.

## 07-P4 · Scoped contact work

Road peak 4.875 mm. Both working palms below 6.14 mm p95 during lifting. Three-run regression and surface review pending. See the [owner exception](phases/phase-07-P.md) and [technical details](qa/phase-07/RIDER.md). No change to motorcycle design, engine or gate ownership.

## 07-P5 · Scoped contact work

Rise support tightened after reviewing the footage. All 8,570 road samples meet the peak limit. Three new runs started on H20. See the [owner exception](phases/phase-07-P.md) and [technical details](qa/phase-07/RIDER.md). No change to motorcycle design, engine or gate ownership.

## 07-P6 · Scoped contact work

Helmet crossings during lifting found and corrected in the registered snapshots. Additional wrist, boot and recovery checks remain open. No playable publication. See the [owner exception](phases/phase-07-P.md) and [technical details](qa/phase-07/RIDER.md). No change to motorcycle design, engine or gate ownership.

## 07-P7 · Scoped contact work

H26 reduced peak skinned penetration to 6.362 mm with 30 moving digit joints and six recovery returns. This is an isolated reconstruction only. See the [owner exception](phases/phase-07-P.md) and [technical details](qa/phase-07/RIDER.md). No change to motorcycle design, engine or gate ownership.

## 07-P8 · Scoped contact work

H28 resolves transient glove entry and reduces cuff stretch. The deployable game remains at 07-O. Three runs are required on this new candidate. See the [owner exception](phases/phase-07-P.md) and [technical details](qa/phase-07/RIDER.md). No change to motorcycle design, engine or gate ownership.

## 07-P9 · Scoped contact work

H32 plants both palms during the prone rise. The release stays on hold for same-build regressions, verified source export and visual review. See the [owner exception](phases/phase-07-P.md) and [technical details](qa/phase-07/RIDER.md). No change to motorcycle design, engine or gate ownership.

## 07-P10 · Scoped contact work

H32 recorded and timed on Apple M5. The 17 traces and 972 matched frames verify the repair locally. No TEST release. See the [owner exception](phases/phase-07-P.md) and [technical details](qa/phase-07/RIDER.md). No change to motorcycle design, engine or gate ownership.

## 07-P11 · Scoped contact work

H40 protects the free elbow through stabilizing and mounting. Ground depth is 6.362 mm with 30 active finger joints. The zero-failure release gate is still closed. See the [owner exception](phases/phase-07-P.md) and [technical details](qa/phase-07/RIDER.md). No change to motorcycle design, engine or gate ownership.

## 07-P12 · Scoped contact work

H40 is independently recoverable from e158c46 and verified locally. H passed 21/23 commands. Shared voice release and WebKit menu layout failed. See the [owner exception](phases/phase-07-P.md) and [technical details](qa/phase-07/RIDER.md). No change to motorcycle design, engine or gate ownership.

## 07-P13 · Scoped contact work

I completed 19/23 commands. Voice passed this time. WebKit and three Chrome timeouts remain recorded. The release is blocked. See the [owner exception](phases/phase-07-P.md) and [technical details](qa/phase-07/RIDER.md). No change to motorcycle design, engine or gate ownership.

## 07-P14 · Scoped contact work

H40 is on hold. Nine of 16 required groups passed, five failed and two are blocked. No complete passing run. See the [owner exception](phases/phase-07-P.md) and [technical details](qa/phase-07/RIDER.md). No change to motorcycle design, engine or gate ownership.

## 07-P15 · Scoped contact work

Offline Lance visual study ready for owner review. The H40 rider gate remains closed at 9 passed, 5 failed and 2 blocked. See the [owner exception](phases/phase-07-P.md) and [technical details](qa/phase-07/RIDER.md). No change to motorcycle design, engine or gate ownership.

## 07-P16 · Lance integration

Owner requested resolving the failed and blocked checks and integrating the 3D study bikes into the actual Moto Apex game on TEST. See the [owner exception](phases/phase-07-P.md) and [technical details](qa/phase-07/RIDER.md). Retain the base Lance, current engine and release gates.

## 07-P17 · Lance integration

Integrated the locked Lance with Moto Apex in an isolated candidate. Owner authorized a marked TEST-only preview with disclosed open cases after gameplay checks and the single shared WebKit container fix. See the [owner exception](phases/phase-07-P.md) and [technical details](qa/phase-07/RIDER.md). Retain the base Lance, current engine and release gates.

## 07-P18 · Lance integration

Owner-authorized TEST visual preview of Lance in Moto Apex with rider corrections and six new finishes. Playback verified locally. Production, acceptance and Phase 08 remain on hold. See the [owner exception](phases/phase-07-P.md) and [technical details](qa/phase-07/RIDER.md). Retain the base Lance, current engine and release gates.

## 07-P19 · Lance integration

Verified the deployed Lance TEST preview and Android CI at 7a9e7a05b224b0f4b99fb70000ee5a0e002b5228. No production change. Acceptance remains open. See the [owner exception](phases/phase-07-P.md) and [technical details](qa/phase-07/RIDER.md). Retain the base Lance, current engine and release gates.

## 07-P20 · Lance integration

Lance is playable on TEST at 7a9e7a0. Twelve of sixteen groups passed. P4, R08 and R09 failed, R01 remains blocked. No phase acceptance. See the [owner exception](phases/phase-07-P.md) and [technical details](qa/phase-07/RIDER.md). Retain the base Lance, current engine and release gates.

## V32-REG · Owner scope

The owner chose the V3.2 order, then requested one immediate UI change on GitHub test and the TEST site for individual review. Keep registration documentation-only. The following implementation is a narrowly scoped exception for the Moto Apex home screen using the existing live 3D preview. It does not accept a phase or grant permission for another screen. Preserve existing modes, saves, offline behavior, shell and the remaining UI gates. Stop after the TEST deployment check.

## UI-TEST-01-QA · Owner scope

The owner extended the single-screen preview to include five bikes and their own paint patterns. Preserve the locked Lance chassis. Use original add-on bodywork on the same mounts and keep existing performance profiles and purchases. No general phase expansion.

## UI-TEST-01 · Owner scope

The owner authorized this one TEST and GitHub test preview. Remove grey boxes and colour circles from the launch screen. Use chevrons, original night scenery, distinct 3D bodywork and named finishes. Keep existing rider anchors, tunes and saved unlocks. Store edition and per-edition paint with the existing tune. No production authorization.

## UI-TEST-02-QA · Owner scope

Owner reports slow startup, poor Midnight Circuit preview and race animation, and requests a better pause interface. This authorizes another limited TEST preview.

## UI-TEST-02 · Owner scope

Owner requested faster loading, better Midnight Circuit graphics and animation in the preview and race, and a redesigned pause screen. TEST preview only. Keep existing controls, routes, saves and rider assets. No phase advancement.

## UI-TEST-03-QA · Owner scope

Owner explicitly wants Auto turn OFF by default and strong blue exhaust boost, published to GitHub test and the TEST site.

## UI-TEST-03 · Owner scope

Owner explicitly requested manual steering by default, optional auto turn and much stronger boost with blue fire. Publish to GitHub test and verify the TEST website. Keep throttle, ABS and auto braking separate.
