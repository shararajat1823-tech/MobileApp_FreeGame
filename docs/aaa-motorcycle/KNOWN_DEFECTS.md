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
