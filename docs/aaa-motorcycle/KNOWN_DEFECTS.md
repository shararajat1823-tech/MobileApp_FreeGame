# Defects and open verification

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
