# Defects and open verification

## 2026-12-30 · 02-G · Diagnostic recheck

A-01 (invalid rotations) and A-02 (regressing transitions) reproduced, corrected and retested in the [QA-only changes](qa/phase-02/CLOSURE.md). Installed local lint and type checks now pass. File navigation remains blocked. All product findings remain open.

## 2026-12-30 · 02-F · Defect instrumentation

A-01 and A-02 concern the QA validators. All game, device and license findings remain open. [QA](qa/phase-02/CLOSURE.md).

## 2026-12-30 · 02-E · Defect instrumentation

M-01 and M-02 remain failed. No change to V-01, QA-01 or L-01. Native file navigation and local tooling remain blocked. No physical-device pass. [QA](qa/phase-02/REPORT.md).

## 2026-12-30 · 02-D · Defect instrumentation

Both 60 s runs failed gate progress and isolated profiles exceeded the proposed budgets. Physical devices and GPU timings remain open. [QA](qa/phase-02/EVIDENCE.md).

## 2026-12-29 · 02-C · Defect instrumentation

All fixtures exceeded the road flag. Mirrored front calf reached 256.01 mm. 114 of 237 scans showed intersections. Browser file navigation blocked. [QA](qa/phase-02/MEASUREMENTS.md).

## 2026-12-29 · 02-B · Defect instrumentation

Reproduced M-01 and M-02. Drive and sharp also showed toe clipping. Desktop benchmark failed gate progress under software GL. [QA](qa/phase-02/PROBES.md).

## 2026-12-29 · 02-A · Defect instrumentation

M-01, M-02, V-01, QA-01 and L-01 remain open. Local lint and type checking remain blocked. [QA](qa/phase-02/SCOPE.md).

## 2026-12-29 · 01-E · Baseline reconciliation

[Phase 01 report](qa/phase-01/REPORT.md) delivered for review. Reproduction passed. Grip, road clearance, mechanical motion, framing and the tested desktop frame budget failed. License and device evidence remain incomplete. Preserve 00-R1. No gameplay changes, release or Phase 02 authorized.

## 2026-12-29 · 01-D · Baseline reconciliation

[Measured the unchanged game](qa/phase-01/MEASUREMENTS.md). TEST and local motion matched at 311 samples. Desktop p95 was 50.1 ms. M-02 now includes a roughly 20 mm boot proximity concern. Contact, real devices, licensing and independent visual acceptance remain open.

## 2026-12-29 · 01-C · Baseline reconciliation

[Captured the baseline](qa/phase-01/CAPTURE.md) and [local motion](qa/phase-01/motion.json). All five browser suites passed here. The first concurrent TEST capture lost its WebGL context and is excluded. M-01, M-02 and device and licensing gaps remain open.

## 01-B · 29 December 2026

M-01 and M-02 reproduced [in the cloud](qa/phase-01/PROBES.md). The calf reached 253.94 mm below asphalt and the toes reached 188.55 and 190.70 mm in the mirrored wall events. Zero of 30 finger joints rotated locally in all seven poses. No closure.

## 01-A · 29 December 2026

[Baseline reconciliation](qa/phase-01/SCOPE.md) confirms unchanged product bytes. All prior results retain their scope. Blender 4.3.2 and Java 21 were already present on this cloud host. The earlier host limitations remain historical. Neither availability establishes editable source, motion rights or a usable native build setup.

## 00-H · 29 December 2026 · No status changes

The [V3 baseline](super-master-v3/reference/BASELINE.md) points back to the original evidence. Preserve M-01, M-02, V-01, QA-01 and L-01 below. The [technical standards](super-master-v3/standards/TECHNICAL_STANDARDS.md) set future review criteria. Registration supplies no repairs, license clearances or physical iOS or Android measurements.

## Carried forward at 00-G · 29 December 2026

**No finding closed.** The owner accepted the technical audit only. Retain the [original results](qa/PHASE_00.md), [engineering details](qa/TECHNICAL_00.md) and [00-F replication](qa/phase-00/TEST_RECHECK.md) as the authoritative baseline. The following figures come from those records. No new performance or product testing occurred during registration.

| Area | Recorded evidence and limits |
| --- | --- |
| Motorcycle · verified inventory, visual limits open | [Decoded player and grid meshes](qa/phase-00/mesh.json) contain 186,202 vertices / 245,754 triangles and 52,971 vertices / 69,799 triangles respectively. Each uses 31 meshes, 18 materials and ten 512 × 512 images. Twelve tunes share the base. UV attributes cover 27.2% of player triangles and 12.6% of grid triangles. Material batching limits independent fork, control and drivetrain motion. |
| Rider and grip · M-02 FAIL | 12,474 vertices, 21,039 triangles, three 1024 × 1024 images and 54 bones. None of the 30 finger joints changed local rotation across seven poses. In tuck, 3,030 of 32,998 sampled edges changed length by over 30%. This flags deformation for review. Accurate wrist targets still leave fingers open over the levers. |
| Crash and recovery · M-01 FAIL | All six [impact scenarios](qa/phase-00/runs.json) returned to racing. The left calf reached 253.94 mm (25.4 cm) below the road at 1.358 s in the front-left recheck. The two wall fixtures also showed toe penetration while rising. Ground contact, grip during lift, supported weight transfer, handoff continuity and crash framing still require review. |
| Handling and physics · bounded verification | The [1,440 steering cases](qa/EVIDENCE_00.md) and boost checks passed. Tire forces, suspension, balance and ragdoll coverage remain approximations. Full-body clearance, grounded knee contact and realistic recovery motion have no acceptance result. |
| Desktop · verified configuration only | [Ultra](qa/phase-00/ultra.json) on Apple M5, headless Chrome 159, held 3840 × 2160 for 3,600 of 3,600 samples in 60 seconds at about 60 callbacks/s, optional film pass off. See [all four profiles](qa/EVIDENCE_00.md) for timing and feature differences. Full-effect 4K, upgraded assets and other engines remain untested. |
| Devices and distribution · QA-01 UNTESTED / builds BLOCKED | Touch layout ran on a desktop. Physical iOS and Android performance, thermal behavior, battery use and real controller behavior remain untested. The original host lacked a working local native build setup. iOS packaging, Android store targeting and platform acceptance remain open. |
| Asset production · BLOCKED / L-01 open | The audit environment lacked Blender, approved professional editable source assets and a licensed motion-capture library. [Source, adaptation, performer and distribution rights](ASSET_LICENSE_MANIFEST.md) require verification. The approved workflow grants no license or purchase authority. |

## Original defect register

These are carried forward from the [earlier audit](../bike-racing/qa/phase-01/README.md) and [measurements](../bike-racing/qa/phase-01/measurements.json). No game repair or new technical evaluation occurred in Phase 000. Phase 00 rechecked M-01 and the static finger part of M-02 on the unchanged game. [Contact results](qa/phase-00/runs.json) include a −0.2539 m calf minimum. [Seven diagnostic poses](qa/phase-00/mesh.json) have no finger-local changes. No repair was authorized.

| ID | Earlier observation | Evidence and next verification | Status |
| --- | --- | --- | --- |
| M-01 | Part of the calf reached 25.4 cm below the road during a front impact. | Use the earlier contact probe and six crash scenarios. Measure the skinned surface through separation and both recovery sides. | Open |
| M-02 | Grip closure, elbow pose and the separation camera still need work. | Review hand and peg close-ups plus continuous mount, lift and recovery sequences. | Open |
| V-01 | Repeated scenery, shared rider anatomy and limited material detail remain visible. | Compare matched showroom and gameplay views. Keep Quay-specific assets separate from the main race. | Open |
| QA-01 | Physical Android and iOS performance, gamepad and battery behavior lack sufficient measurements. | Record real device, OS, controls, thermal state and frame times when authorized. Emulation does not prove device acceptance. | Untested |
| L-01 | Source files and independent license evidence for several inherited assets remain incomplete. | See [asset intake](ASSET_LICENSE_MANIFEST.md). | Open |

For a new defect record the affected commit, environment, severity, expected and actual result, precise reproduction inputs, evidence, owner or unassigned status, known workaround, next test and eventual fix and retest SHAs. A closed issue requires observed verification.

## 28 December 2026 · Phase 00 rechecks

Baseline `678a8eb85a7c16bbbd6f4b3fb8182333e2f25d15` on headless Chrome 159, Apple M5. [Commands and environment](qa/EVIDENCE_00.md) · [Detailed findings](qa/TECHNICAL_00.md). All open items are unassigned. No verified workaround, fix or retest SHA.

- **M-01 · High · FAIL.** Expected visible body above the support surface. Front-left at 43 versus 14 m/s reached −253.9 mm at 1.358 s on vertex 8798. Both mirrored wall tests also failed in the rise. Repeat the full-surface probe through all six scenarios after authorization. Check the constrained-to-animated transition before altering global height.
- **M-02 · High · FAIL.** Expected fingers around the grip and a readable rise. Open digits over levers in the inspector, zero changed local finger rotations in seven fixtures. The rider becomes very small early in the front-impact shot. Test actual palm, lever and boot geometry and projected rider size.
- **V-01 · Open.** Repeated trees, barriers and building panels. The same rider silhouette is used across the grid. A neutral profile still shows broad paint highlights and limited material breakup. Repeat at matched viewpoints and zoom.
- **QA-01 · UNTESTED on hardware.** A touch-layout window and simulated gamepad passed on a Mac. There is no physical phone performance result. Store readiness and an iOS shell require separate validation. L-01 remains unresolved.

## 30 December 2026 · Reproduction notes for Phase 02

Reproduce on the unmodified game tree at 1ac4aa46c2d2913a8547087a9f650c120febb917, Linux Chromium 156, using [the per-tick procedures](qa/phase-02/PROBES.md) and [mechanical scans](qa/phase-02/MEASUREMENTS.md). These are unassigned findings. No workaround, fix or retest commit. Review against [the actual evidence](qa/phase-02/REPORT.md) before any separately authorized repairs.

- M-01 · High · FAIL. Mirrored front impact-right tick 148 placed right calf vertex 9087 256.01 mm below asphalt. Sharp tick 94 showed 64.31 mm right toe intrusion with no crash. Proposed maximum flag 10 mm. Check full skin coverage in both cases at retest.
- M-02 · High · FAIL. All 30 digits static. Drive showed rider and bike edge intersections in all ten scans. Left foot changed 2.894 rad at front-left impact tick 120. Check grip geometry, abrupt transitions and candidate support drift with authored contact labels. Do not infer physical load from this screening test.
- V-01, QA-01 and L-01 remain open. File navigation policy, unavailable physical devices, lack of valid isolated GPU timers and software-rendering failure limit performance and platform conclusions. The separate browser bridge check does not resolve native transport.
