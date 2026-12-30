# Moto Apex · Phase 02 defect instrumentation

> **02-I review · 30 December 2026 · HOLD.** See [final acceptance criteria and assessments A and B](CLOSURE.md#02-i--final-acceptance-review). The corrected guards and reruns supersede the 02-E false-pass and tool-availability results. Native verification and owner approval remain open. See [open assignments](../../KNOWN_DEFECTS.md). The delivery matrix below records the original assessment.

Phase: 02
Checkpoint: 02-E
State: Diagnostics implemented and exercised. Open failures and coverage gaps remain. Owner acceptance pending.
Next action: Await explicit owner review of Phase 02 and separate authorization before Phase 03.

**30 December 2026 · TEST only.** The [owner authorization and prerequisites](SCOPE.md) establish acceptance of [Phase 01](../phase-01/REPORT.md) as a technical baseline. Both final Phase 01 Android CI runs succeeded. This delivery implements [the registered mission](../../super-master-v3/phases/phase-02.md) in isolated test tools. It changes no product bytes. [00-R1](../../TECHNICAL_DECISIONS.md), Three.js, application identity, the offline bundle, saves and other games remain unchanged. No installation, new asset, license change, engine migration or production release. No Phase 03 work.

## Original decision at 02-E

**Ready for owner review of the diagnostic tools. Hold Phase 03.** The instruments reproduced the accepted defects and exposed additional clearance problems during ordinary riding. All six forced crash cases resumed racing, yet the worst calf sample exceeded the 10 mm screening level by 246.01 mm. The same evidence cannot certify realistic movement or safe contact. Real devices and independent human review are outstanding. This is not a product quality sign-off.

### Evidence index

- [Setup, sensors, units and replay commands](PROBES.md) · [measurements, method limits and mechanics commands](MEASUREMENTS.md) · [timing, footage and playback guide](EVIDENCE.md)
- [Hierarchy, geometry, maps and skin](model.json) · [all eight comparisons and transition times](summary.json) · [mechanical traces and example crossings](mechanics.json) · [frame coverage](frames.json)
- [Timing on desktop](profile-desktop.json) · [simulated touch](profile-touch.json) · [bridge contract](contract.json) · [public TEST identity](test.json)
- [Archive file hashes](media.sha256) · [full changed-file register](#changed-file-register) · [remote verification receipt](../REMOTE_RECEIPT.md)

### Acceptance matrix

Results distinguish the ability to measure a defect from its presence in the game. Failure to meet a proposed engineering target does not authorize a repair.

| Test | Expected check | Actual | Status |
|---|---|---|---|
| Prerequisites | Owner baseline approval, verified 01-E, CI, V3, prior QA and standards | Parent 1ac4aa4, receipt and Android CI for 44be699 and 1ac4aa4 verified. 89 supplied digests and manifest matched | PASS |
| D1 · Reproduce M-01 | Preserve 253.94 mm and identify vertex, time and side | Left calf 8798 at 1.358333 s, 253.940877 mm. Both wall toe readings reproduced | PASS |
| D2 · Reproduce M-02 | Inspect all 30 local digit rotations | Zero changed over 7,786 ticks at 0.0001 rad threshold | PASS |
| D1–D3 · Measurement coverage | Posed skin, contacts, deformation, mechanics and crash traces | Full player skin with ray check per tick. 54 joint transforms, eight local strain groups, target offsets, tread, suspension, tilt, separation, candidate support intervals, stage changes. 237 sampled intersection scans | PASS |
| D4 · Sampling and exports | 120 Hz simulation ticks, machine-readable values and units | Eight JSON and CSV trace sets with 7,786 ticks in total, 420,444 bone rows, separate mechanical CSV. All control rows matched. Empty values remain unavailable | PASS |
| D4 · Off by default | No diagnostics on the user route or Android bundle | Web and app Git trees identical. Only explicit local QA commands create the inspector. No shipped hook or URL flag | PASS |
| D4 · No false pass | Reject incomplete coverage, timing divergence, invalid poses and mismatched controls | Four unit tests passed including negative cases. Data verification checks the historical failures. Candidate drift and anatomical anchors remain qualified | PASS |
| D5 · Raw evidence and before/after | Matched controls, runtime images and both playback speeds | Separate control and sensor telemetry, 260 matched raw/overlay pairs, 258/258 common state samples. Two extra frames outside the comparison window. Both videos decoded | PASS |
| D5 · Timing diagnostics | Observe actual buffer, intervals, heap, simulation, submission, calls, geometry and loader | Two isolated windows with 12 resource entries each. CPU renderer, Low preset. No physical GPU inference | PASS |
| D6 · Browser regressions | Route, input, pause, save, gates, result and exit, unrelated games | Offline browser stub passed including one result and one exit. All 1,440 handling cases and seven shared Node files passed. Shared tests ran before and after. Verified unchanged runtime trees | PASS |
| D6 · Native file launch | Direct bundled file navigation in this environment | ERR_BLOCKED_BY_ADMINISTRATOR. Simulated offline HTTP origin checked separately | BLOCKED |
| D6 · Local lint and types | Existing npm commands | Missing project ESLint and TypeScript executables. No install | BLOCKED |
| D6 · Remote continuity | Verify each parent, remote alignment and clean independent recovery | See [receipt](../REMOTE_RECEIPT.md) for the verified SHA and final-state checks. 02-C and 02-D independently recovered before closure | PASS |
| Phase review | Explicit owner approval for acceptance and next phase | No Phase 02 acceptance or Phase 03 authorization | BLOCKED |

### Product and coverage findings

| Area | Measurement and target comparison | Status |
|---|---|---|
| Rider and motorcycle geometry | Same 12,474 / 21,039 rider and 186,202 / 245,754 bike vertices / triangles. 54 bones and no invalid sampled weights. Numeric replication only | PASS |
| Road and rider intersections | Peak penetration 256.01 mm mirrored front. Drive and sharp 44.57 and 64.31 mm vs 10 mm flag. Rider edges intersected rigid triangles in 114/237 scans including all ten drive scans | FAIL |
| Grip and joint deformation | Static fingers. Drive hand / boot skin to nominal left targets p95 32.19 / 65.91 mm despite sub-0.001 mm joint solve error. Left foot changed 2.894 rad at impact tick 120 | FAIL |
| Planted feet and grip certification | Candidate drift 81.79–120.84 mm vs 20 mm flag across crash cases. No authored palm/peg and support labels or measured pressure. Cannot certify 10 mm anchor and 20 mm contact targets | BLOCKED |
| Motion coverage | Six fixtures, both fall sides, paired AI state, phases 0–4, separation, slide, ground recovery, walk or run, lift, restart and rejoin | PASS |
| Realism and articulation | Timed recovery, small rider in separation view, grouped steering, fork and drivetrain. No independently measurable swingarm or chain channels. No corrective morph channels on this skin | FAIL |
| Wall-clock performance | Desktop and simulated touch 60 s runs failed sector progress. Separate software GL checks gave 1.002 and 1.437 callbacks/s. p95 1,716.5 / 2,016.6 ms vs 16.67 ms proposed. Different host and effects prevent a Phase 01 hardware comparison | FAIL |
| GPU and devices | No valid isolated GPU query, dedicated GPU comparison, physical iOS or Android, installed bridge transport, gamepad hardware, thermal soak, battery or sustained full-effect 4K trial in this phase | UNTESTED |
| Other coverage | Independent human art, deformation and recovery assessment, calibrated physical load and collision impulse, every possible pose intersection, repeated stress trials, and persistence after real app termination | UNTESTED |
| Licensing | Existing credited runtime assets only. Verify editable source, modification, retargeting, performer, embedding, motion-library and redistribution rights before new asset work | BLOCKED |

The [open register](../../KNOWN_DEFECTS.md) and [licensing record](../../ASSET_LICENSE_MANIFEST.md) retain the earlier V-01, QA-01 and L-01 findings. No closure or visual improvement claimed. The earlier 4K, hardware and browser results retain their original scope.

### Implementation and fault locations

Source locations refer to unchanged [web/index.html](https://github.com/shararajat1823-tech/MobileApp_FreeGame/blob/1ac4aa46c2d2913a8547087a9f650c120febb917/web/index.html). The instrumentation makes each finding inspectable without changing simulation or transform ownership.

- Lines 11891–11949 and 14236–14267 group the bike and animate hubs or chassis independently of detailed mechanical linkages. 15471–15483 uses scalar spring states. Relative fork rotation stays effectively zero through steering.
- Lines 11952–12062 solve the wrist and ankle to nominal coordinates. Finger-local changes are absent. Pose-dependent edge flags near knees, elbows, wrists and ankles require anatomical review. A nearest surface point is not proof of a wrapped grip.
- Lines 15637–15760 separate the bike and rider and constrain limb nodes. Those constraints do not bound every skinned vertex. Lines 15761–16039 combine elapsed-time stages, ragdoll targets, gait, attachment and camera. The transition and drift traces identify where to inspect the handoff.
- Lines 16114–16216 set actual buffer dimensions and drain fixed steps with an elapsed-time clamp. Very slow frames can advance much less game time than wall time. The captured movie clock must never be used for FPS.

### Remote lineage

Each entry is a verified remote test commit. The receipt-only commit follows the final checkpoint. Resolve that commit separately with Git history.

| Save | SHA | Purpose |
|---|---|---|
| 01-E receipt | 1ac4aa46c2d2913a8547087a9f650c120febb917 | Owner baseline and CI prerequisite |
| 02-A | ba823ac0886a872fa38419caf3e60171c4b0a962 | Scope, decisions and test expectations |
| 02-B | 79ec77f386e32d062e987446eb82dc016760bcb7 | Isolated probes and exports |
| 02-C | d9c736a7a3e113dca8945c2e241999e5c8464230 | Paired tick, mechanical and browser evidence |
| 02-D | 0be75cc815676aff91c9a7dd56f9ca83e7068de5 | Visual checks, performance and recovery validation |

No website deployment. The public TEST release stayed at test-081902cc545b3494839bf27b78c6a29f01a31686-7be03b7. The verification receipt identifies 02-E. Use the branch history for later commits.

### Regression commands and limits

```sh
node --test tests/web/{arcade.test.cjs,pwa-contract.test.js,firebase-peer.test.mjs,voice-codec.test.mjs,arrow-engine.test.js,brick-engine.test.js,climb-engine.test.js}
MOTO_APEX_CSV="$OUT/handling.csv" MOTO_LOW=1 MOTO_SLOW_UI=1 node -r ./tools/bike-audit/diagnostics/linux.cjs tests/web/velocity-handling.test.cjs
node --test tools/bike-audit/diagnostics/checks.test.cjs
node tools/bike-audit/diagnostics/verify.cjs
node docs/aaa-motorcycle/qa/verify.mjs --remote
git diff --exit-code 1ac4aa46c2d2913a8547087a9f650c120febb917 HEAD -- . ':!docs/aaa-motorcycle/**' ':!tools/bike-audit/**'
```

The existing handling program completed all ten circuits across twelve setups. Zero steering-only falls. Boost requested and actual nonzero delivery agreed in all 1,440 trials. Controls and result tests refer to [the exact browser contract](MEASUREMENTS.md). The prior room, Quay, inspection and full browser runs in [Phase 01](../phase-01/MEASUREMENTS.md) remain historical. They were not repeated in full for this QA-only change. The [evidence guide](EVIDENCE.md) explains why the two failed timing assertions remain visible even though race progression passed under the fixed simulation clock.

### Changed-file register

All paths below are relative to repository root, including the closing receipt. No product or dependency changes. The dated checkpoint IDs resolve the order of modifications.

```text
docs/aaa-motorcycle/CHANGELOG.md
docs/aaa-motorcycle/CONVERSATION_CONTEXT.md
docs/aaa-motorcycle/CURRENT_TASK.md
docs/aaa-motorcycle/HANDOVER.md
docs/aaa-motorcycle/KNOWN_DEFECTS.md
docs/aaa-motorcycle/LIVE_CHECKPOINT.md
docs/aaa-motorcycle/PHASE_PROGRESS.md
docs/aaa-motorcycle/PROJECT_MEMORY.md
docs/aaa-motorcycle/SUPER_MASTER_DIRECTIVE.md
docs/aaa-motorcycle/phases/README.md
docs/aaa-motorcycle/qa/REMOTE_RECEIPT.md
docs/aaa-motorcycle/qa/phase-02/EVIDENCE.md
docs/aaa-motorcycle/qa/phase-02/MEASUREMENTS.md
docs/aaa-motorcycle/qa/phase-02/PROBES.md
docs/aaa-motorcycle/qa/phase-02/REPORT.md
docs/aaa-motorcycle/qa/phase-02/SCOPE.md
docs/aaa-motorcycle/qa/phase-02/contract.json
docs/aaa-motorcycle/qa/phase-02/frames.json
docs/aaa-motorcycle/qa/phase-02/mechanics.json
docs/aaa-motorcycle/qa/phase-02/media.sha256
docs/aaa-motorcycle/qa/phase-02/model.json
docs/aaa-motorcycle/qa/phase-02/profile-desktop.json
docs/aaa-motorcycle/qa/phase-02/profile-touch.json
docs/aaa-motorcycle/qa/phase-02/summary.json
docs/aaa-motorcycle/qa/phase-02/test.json
tools/bike-audit/browser.cjs
tools/bike-audit/diagnostics/capture.cjs
tools/bike-audit/diagnostics/checks.test.cjs
tools/bike-audit/diagnostics/contract.cjs
tools/bike-audit/diagnostics/diagnose.cjs
tools/bike-audit/diagnostics/export.cjs
tools/bike-audit/diagnostics/linux.cjs
tools/bike-audit/diagnostics/mechanics.cjs
tools/bike-audit/diagnostics/probe.cjs
tools/bike-audit/diagnostics/profile.cjs
tools/bike-audit/diagnostics/replay.cjs
tools/bike-audit/diagnostics/review.cjs
tools/bike-audit/diagnostics/review.html
tools/bike-audit/diagnostics/verify.cjs
tools/bike-audit/measure.cjs
```

### Owner archive

`GameWePlay-Moto-Apex-Phase-02-Evidence.zip` · 143,105,435 bytes · SHA-256 `7790642cd937b892425f3af53401e4e456ad89c4c6009be36a4243602310fe50`. The archive passed ZIP integrity and all 609 source files passed the supplied digest list. It contains 260 original game frames and 260 annotated copies, wire and grip views, both MP4s, local index, raw JSON and CSV, timing and control runs, regression logs and credits. The manifest itself is excluded from its own hashes. From the extracted root run `sha256sum -c SHA256SUMS.txt`. The GitHub copy of the manifest is [media.sha256](media.sha256). Exact media is supplied separately to the owner. Retention outside this workspace in approved durable storage is unverified.
