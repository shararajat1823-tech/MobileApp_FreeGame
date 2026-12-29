# Phase 02 · Reconciliation and mechanics

29 December 2026 · [Protocol and reproduction commands](PROBES.md) · [Model](model.json) · [Tick summary and per-joint maxima](summary.json) · [Mechanical readings](mechanics.json) · [Deployed TEST check](test.json).

The capture and sensor runs used web tree 13b677707507259e931b34ede4198f734595285a. No change to app tree ddff9fe23dc576995253f01e6902fe3a5057c1bb. SHA in each source record names the checked-out parent at launch. Probe code saved in 02-B, mechanics in 02-C. The deployed TEST web release still uses 081902c. Public source hash and 12 assets matched via `node --use-env-proxy docs/aaa-motorcycle/qa/phase-00/verify-test.mjs`. Diagnostics execute off-site in local isolated QA tabs.

## D1, D2 and D4 · Eight paired traces

Numerical export and paired checks **PASS**. 7,786/7,786 player and first AI state rows matched before and after adding sensors. See each pair of SHA-256 values in summary.json. They cover the common input, race, motion and crash fields in the control rows. No comparison of performance or pixels is implied. All observed ticks cover all 12,474 vertices with no missing road samples and an independent ray check on each minimum. Maximum and nearest-rank p95 include every tick from first input through one second after the last seeded actor resumes. This population differs from the historical fall-only one. Depth above the surface is clamped to zero for the statistic. Durations are cumulative.

| Fixture | Ticks | Worst tick · vertex | Region | Peak depth mm | p95 mm | >10 mm ticks / seconds | Max candidate planted drift mm |
|---|---:|---|---|---:|---:|---:|---:|
| Drive | 480 | 371 · 1663 | R toe | 44.57 | 40.69 | 83 / 0.692 | — |
| Sharp | 312 | 94 · 9667 | R toe | 64.31 | 60.64 | 68 / 0.567 | — |
| Impact left | 1,406 | 148 · 8798 | L calf | 253.94 | 161.27 | 237 / 1.975 | 120.84 |
| Impact right | 1,406 | 148 · 9087 | R calf | 256.01 | 161.50 | 244 / 2.033 | 118.12 |
| Wall right | 901 | 144 · 1025 | L toe | 188.55 | 169.71 | 190 / 1.583 | 81.79 |
| Wall left | 901 | 144 · 9681 | R toe | 190.70 | 170.24 | 193 / 1.608 | 84.73 |
| Rear | 1,405 | 167 · 9525 | R foot | 139.62 | 11.79 | 77 / 0.642 | 91.47 |
| Lateral | 975 | 191 · 1025 | L toe | 180.39 | 167.52 | 227 / 1.892 | 105.38 |

The original [M-01 sample](../phase-01/PROBES.md) and both mirrored toe readings matched at the original timestamps and vertices. Proposed maximum clearance flag exceeded in all eight. The mirrored front fixture is 2.07 mm deeper. M-02 persists. All 30 finger rotations stayed within 2.99e−8 rad of bind across the 54-bone rider. Vertex and triangle counts agree with Phase 01. Zero invalid sampled weights, 32,998 measured edges, no imported corrective morph channels. Joint-region counts cover both wrists, elbows, ankles and knees. The [decoded inventory](model.json) records actual map dimensions and channels. Multiple slots can share an image.

Drive p95 wrist and ankle error is below 0.001 mm. At the same time nearest skinned offsets to nominal controls were 32.19 / 29.48 mm for left / right hand and 65.91 / 51.07 mm for the boots. Hip joint to nominal seat p95 was 115.42 mm. These are different questions from [the Phase 01 unsigned nearest-any-triangle search](../phase-01/MEASUREMENTS.md). No anchor certification. No anatomical centre, authored peg marker or verified support load. Foot drift exceeded the 20 mm screening flag during possible support on both sides. Check changes of actual support before classifying individual steps.

## D3 · Mechanical observations

After the numerical export, use the same parent output directory and Linux launch profile.

```sh
D=tools/bike-audit/diagnostics
MOTO_LOW=1 node -r "./$D/linux.cjs" "$D/mechanics.cjs" "$OUT/mechanical"
```

The [mechanical runner](../../../../tools/bike-audit/diagnostics/mechanics.cjs) compares replay against every control row again. Per tick it reads hub rotations, actual world axle separation, the vertically lowest transformed Grip tread vertex on each wheel against the road, relative fork rotation, handlebar target offset, chassis pitch/lean, fork and shock state, slip, assistance, front load, tuck, offset, ragdoll pitch, bank, spin, ground state, separation and restart. Tire readings are single extrema, not a pressure patch. Load ratio is the game's scalar. Tuck and shift are render-side blend channels. Independent handlebar, swingarm and chain rotations stay null because separate transform channels are absent.

- Drive front steering −0.0277 to +0.0380 rad, front and rear spin through 328.77 / 327.47 rad. Axles remained 1,492.42 mm apart in 3D. Static vertical hub offset explains the difference from 1,492.4 mm longitudinal spacing. Relative fork rotation and nominal grip shift were effectively zero despite wheel steering. Fork and shock state ranges −55.26 to +14.87 mm and −41.29 to +6.87 mm. Front load ratio 0.04–0.97. Front and rear tread vertical gaps +0.18 to +25.73 mm and −14.33 to +7.87 mm. Sharp reached 0.994 rad lean.
- Find the nearest point on actual rigid chassis triangles to each nominal IK point. The two wrist sites select Body_Grip, the ankles Body_Alloy and seat Body_Hide. These are inferred sites. Over ten drive scans, nearest hand-group vertex to those grip sites p95 was 23.62 / 21.18 mm, foot groups to alloy 67.49 / 70.35 mm, pelvis to hide 57.79 mm. Fixed anchors cannot establish grasp, peg loading or exact seat contact.
- At stage entry, every 60 ticks and at tick 148, index the three rigid assemblies in local 50 mm cells. Check all 33,458 unique skin edges for segment/triangle crossings. Reject hits within 1 µm of either segment end. Count at most one hit per edge per assembly. 114/237 scans flagged crossings, including all ten drive scans. Lateral peaked at 1,112. JSON examples identify edge, part, triangle and distance along the edge. This is **not penetration depth**. Coplanar, wholly contained or reverse-only intersections may be missed. Unsealed meshes preclude a reliable inside/outside convention.
- All six impact traces traversed phases 0–4 and resumed. Front-left maximum track-frame distance was 11.63 m. Actual world rider pivot to bike origin reached 11.74 m, including height. Rag pitch reached 7.77 rad, peak spin 10.44 rad/s. The left foot stepped 2.894 rad locally at tick 120 during impact. This discontinuity needs review. See the stage timestamps and maximum joint step at each transition. Observing ground recovery, walking or running, gripping, lifting, mounting and ignition establishes sequence coverage only. Timed transitions, support, force, load transfer and natural deformation remain unresolved.

## D6 · Browser contract

```sh
D=tools/bike-audit/diagnostics
MOTO_SLOW_UI=1 MOTO_LOW=1 node -r "./$D/linux.cjs" docs/aaa-motorcycle/qa/phase-01/offline.cjs "$OUT/filecheck"
MOTO_SLOW_UI=1 MOTO_LOW=1 node -r "./$D/linux.cjs" "$D/contract.cjs" "$OUT/contract"
```

**BLOCKED** for the first command on this host. Chromium returned ERR_BLOCKED_BY_ADMINISTRATOR on file navigation. Keep that policy intact. The second [independent browser test](../../../../tools/bike-audit/diagnostics/contract.cjs) used Playwright route fulfilment with the 50 Gradle-listed files, nine embedded WebPs, no network and the existing manual clock. It exercises a different origin. [PASS](contract.json) for #velocity-x, sensors absent, paint written and retained through finish, simulated tap, simultaneous steering and boost, brake, pause, resume, all nine gates, one game 13 result and one exit to a stub. No claim for file-scheme compatibility, native transport, persistence after process loss or physical touch. The optional slower UI preload extends timeouts only.
