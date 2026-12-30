# Moto Apex · A / Lance · TEST only

## 07-O1 · Owner decision · 30 December 2026

Owner selected A from [07-N](REVIEW-N.md) and authorized implementation in GitHub test and the playable TEST environment only. Verified remote test aac49552f86dc5cf991d4823c422d9f9ed77defd. Starting web build 600ac36c60b00a3d42f478914b9255e90afdf525. The selected editable file matches [study A](evidence-N.json) SHA-256 f8f463b9b09940268c2dfcae58bb76430d0c2168e9eb2250121eab8e7f1b3270. Keep this file and heavy media local. Retain the original fallback, controls, animations, saves and production. No authorization for B, C, gameplay changes, Phase 08 or previous gate closures.

Repeat [preview checks R01–R09](RIDE.md) three consecutive times for this revision. R10 covers publication, CI, independent recovery and production isolation. Keep failed attempts and separate installed device checks. Prior defects and hardware blocks stand. Production reference 7be03b749a71b583e05019fb57f2e7beb0f2406a, root SHA-256 3711e5e6562e31d392b692b72f3b24379079bdb854e433ac62178098e69985a7.

## 07-O2 · Isolated export

Blender 4.3.2, fresh background process with factory defaults. Open the verified studies/A/Vela.blend and run tools/bike-audit/vela/ride.py with the output path after --. The exporter requires the A design marker, paired apex and intake geometry, or the archived Option 05 source for rollback. Both other studies are excluded.

R01 initial export · 94,230 triangles, 30 batches, 1,146,222 bytes, SHA-256 3dd5ddbf056507eb2d9a4c00c373431eabcea90cfcbbf0d4c1b20a3f67839f52. Compared position, normal, colour and index buffers by group to aac4955. Only Body_Glass, Body_Lamp, Body_Metal, Body_Paint, Body_Trim and Body_Welt differ. All moving groups match. See [07-N](REVIEW-N.md) for editable source locks. Browser testing pending.

## 07-O3 · TEST preview

The TEST loader now requests vx-vela.js?v=3dd5ddbf0565. TEST studio displays Vela Lance. The existing environment gate, AI grid, fallback, gameplay and Android configuration are unchanged. The studio test checks 94,230 bike and 115,269 mounted triangles with 54 joints. The asset test pins the verified SHA-256, scene and batch count. The candidate was staged with the local build ID fdbd82d. Both studio and preview passed, including the standard and missing-pack negative controls, race, camera, braking, cache, offline and portrait Quay. Renamed the extra bike-only capture to avoid overwriting the existing rider view. Full cycles and public verification follow on the release revision.

## 07-O4 · External checks

R10 **PASS** · [GitHub TEST release e6d2f8a](https://github.com/shararajat1823-tech/MobileApp_FreeGame/commit/e6d2f8ae993468a89d7aae9f3d8264200ba462cb) · [TEST workflow](https://github.com/shararajat1823-tech/MobileApp_FreeGame/actions/runs/52809101298) · [Pages](https://github.com/shararajat1823-tech/MobileApp_FreeGame/actions/runs/52809129009) · [Android CI](https://github.com/shararajat1823-tech/MobileApp_FreeGame/actions/runs/52809101312).

The initial poll during publication returned 600ac36. After Pages completed, [TEST](https://gameweplay.com/test/#velocity-x) served the new release, red TEST badge and exact 1,146,222-byte Lance asset. The service worker cached the same bytes. The public ride passed camera, brake, offline reload and portrait Quay. [Inspection](https://gameweplay.com/test/?inspect=1#velocity-x) passed at five viewport sizes including both player counts, handling of the AI model, mount, saved selection and race launch. Inspected the real bike-only front capture. The Android TEST build, certificate check, unit tests and test-debug publication passed. Production publication step excluded by the branch condition. The production branch, service worker release and homepage digest are unchanged.

An independent checkout recovered the release, all 89 registered checksums, 75 protected defect entries and preserved baseline fixtures. Detailed results are in [the ledger](lance-results.json). No connected phone candidates were detected. Keep desktop coverage separate from installed phone and performance checks. Three local cycles still required.

## 07-O5 · Cycle 1

All 13 commands passed, see [attempts](lance-results.json). The same release passed the offline file check and staged negative controls, 90 rig poses, 7 diagnostics, 37 shared tests, interaction and PWA checks, studio, Quay, race, 1,440 handling cases and four-player room. No interruption, failed command or mandatory skip in this cycle. No new regression observed. Continue the same TEST release through three complete local cycles.

## 07-O6 · Cycle 2

All 13 commands passed, see [attempts](lance-results.json). Second complete pass, no changed playable files or test assertions. All local checks repeated, including TEST-only coverage and the production fallback in the local stage. No interruption, failed command or mandatory skip in this cycle. No new regression observed. Continue the same TEST release through three complete local cycles.

## 07-O · TEST delivery

**10/10** scoped preview checks executed and passed. Zero failures, blocked, skipped or untested groups in this scope. R01–R09 passed three consecutive local cycles on the published playable code. R10 passed once externally. Count each group once. The [ledger](lance-results.json) preserves each command result and log digest. The preflight and initial in-progress Pages poll are outside the three runs. No new regression observed.

| Check | Observed result |
| --- | --- |
| R01 | Three identical exports from A and three payload checks including positions, indices, counts and wheel contact |
| R02 | TEST selects the player model. Staged standard channel uses stock. No early Vela request on home or 2048. Blocked request falls back |
| R03 | 90 wrist-target poses per cycle, axles, rotation, steering, suspension, light groups, socket and 54 joints. These checks do not certify hand or foot contact |
| R04 | Mounted race start, input, camera, brake, restart, portrait and landscape checks |
| R05 | TEST Quay uses Vela, rider toggle and acceleration. Standard Quay and failure recovery retained |
| R06 | Lance studio label, bike-only and rider geometry, grid, orbit, mount, responsive sizing, saved selection |
| R07 | PWA updates, offline cache, versioned asset digest and file-layout bridge simulation |
| R08 | Three-lap race, 1,440 steering cases per run, four-player room including reconnect and rematch |
| R09 | Lint, types, 7 diagnostics, 37 web tests, shared gameplay, sound and intro regressions |
| R10 | Public TEST and Android TEST published, signed TEST build verified, production branch and root digest unchanged, independent recovery |

The showroom keeps the existing V4 Street slot and stats. Use **Player → Bike only → Fork** in the TEST inspector for the approved nose. GitHub commits after e6d2f8a contain review records only. The approved editable source and raw captures remain local.

**Phase 07 NOT READY for closure.** No physical iPhone or Android host available. [07-N](REVIEW-N.md) contact, articulation, crash, HUD and performance findings remain open. Preserve the [02-R](../phase-02/CLOSURE.md) result of 1,507 units, 1,503 executed, 1,501 passed, two failed, one blocked and three untested. No global pass, production authorization, acceptance or Phase 08.
