# A3–A5 · Measurement record

Windows, Playwright 1.62.1, Chrome 159.0.8154.113, Node 26.15.1. Use [capture setup](CAPTURE.md) and [commands](SCOPE.md). No changes to the product. Desktop and touch runners identify their Git revisions in [comparison.json](comparison.json). Between them only documentation and QA changed. Phase 00 recorded a different GPU. A direct regression percentage would confound device, quality and platform.

## Repeat and evaluate

Set `PLAYWRIGHT_CHANNEL=chrome` and make the installed Playwright visible to Node. Use fresh output paths outside the checkout. Commands below show POSIX environment syntax. Run browser jobs sequentially.

```sh
MOTO_INSPECTION_DIR="$OUT/inspect" node tests/web/velocity-inspection.test.cjs
node tests/web/velocity-handling.test.cjs
node tests/web/velocity-browser.test.cjs
node tests/web/velocity-quay.test.cjs
node tests/web/velocity-room.test.cjs
node tools/bike-audit/measure.cjs "$OUT/desktop" 60
node tools/bike-audit/measure.cjs "$OUT/touch" 60 --touch
node docs/aaa-motorcycle/qa/phase-01/offline.cjs "$OUT/filecheck"
node docs/aaa-motorcycle/qa/phase-01/proximity.cjs "$OUT/contact"
```

**PASS for execution.** All five browser programs exited 0. See [tests](../../../../tests/web/) and external logs. The earlier software GL timeouts remain part of the record. The first Windows browser tests overlapped other capture work so their runtime is not a benchmark. The timings below ran separately from capture, encoding and each other. 37 of 37 shared tests passed in the seven files from A1. npm run lint and npm run typecheck remain BLOCKED on this host because ESLint and tsc were unavailable. No installs. The verified [TEST package](test-verification.json) and web tree did not change.

**PASS for the browser contract.** [Offline probe](offline.cjs) reproduced the Gradle file list and inline texture map with 50 files and nine WebPs. Chrome offline reported navigator.onLine false. The original file entry loaded and the HUD reached 31. Two tracked AudioContexts ran at 48 kHz. A disposable instrumented copy with an accelerated clock then crossed nine gates, returning exactly one result (game 13, score 3, won true, 156342 ms, difficulty 1) and one exit to a bridge stub. [Android CI 307](https://github.com/shararajat1823-tech/MobileApp_FreeGame/actions/runs/52522325693) passed at 01-C. A stub does not test real native transport, persistence, audio audibility or store acceptance.

**PASS for motion correspondence.** For each of the eight original sequences, derive a transition when the first rider's stage or fallback race state changes. Compare [Phase 00](../phase-00/runs.json) against [this run](comparison.json) by frame, game time to four decimals and label. All 112 transitions and all sequence lengths match, totalling 2,376 sampled states. Both recovery sides and the finish are present. After the failed concurrent attempt, the repeat completed without the harness reporting shader errors. The deployed and local capture tabs matched on all 12 asset digests, race code, simulation time, state, keys, two actors and camera coordinates for every one of 311 rows. All four JSON pairs match. JPEG files differ, so there is no pixel identity claim. Frame sizes matched by index in distribution across the clips. Interleaved camera traces and geometry tests serve different purposes.

**FAIL for contact fidelity.** [Nearest-surface probe](proximity.cjs) assigns each imported vertex to its largest skin weight. It takes the posed world-space hand/finger or foot/toe vertices and searches for the closest point on any triangle of the named Body, Front, Rear or Suspension assemblies. The search bound is 100 mm. No reported minimum reached that cap. In five riding poses the 294 left and 324 right boot samples had minima of 20.742 and 19.782 mm to Body_Alloy. None were within 10 mm. The 476 left and 481 right glove samples approach Body_Onyx within 0.263 mm. [Raw distances and vertex IDs](proximity.json). These are unsigned minima, not signed penetration, anatomical labels, target-specific distances or temporal p95. They can miss a triangle crossing between vertices. The original fixed wrist and ankle solve reports zero target error at the stored precision. It cannot certify the palms around the grips, peg loading or lever reach. The first diagnostic attempt called an unsupported attribute method. The recorded run uses the same Vector4 extraction as the mesh probe.

## One 60-second window per layout

Each session warmed up for five seconds of racing. The [existing benchmark](../../../../tools/bike-audit/measure.cjs) reads actual animation callback intervals and WebGL counters across passes. No manual steps or screenshots while sampling. Statistics use nearest rank and actual elapsed intervals. Buffers below refer to measured frames. Graphics queries sample GPU work intermittently. JS heap excludes much of the texture, native and GPU allocation.

| Measurement | Desktop Auto, film on | Touch viewport Auto, film off |
|---|---:|---:|
| CSS pixels | 1280 × 720 | 844 × 390 |
| Buffer range | 1379 × 776 | 1045 × 483 to 1181 × 546 |
| First draw / ready, ms | 3335 / 3889 | 2977 / 3524 |
| Samples / mean callbacks per second | 1754 / 29.24 | 3535 / 58.92 |
| Interval p50 / p95 / p99, ms | 33.5 / 50.1 / 50.2 | 16.7 / 16.9 / 33.4 |
| Intervals over 33.33 ms | 1576 | 46 |
| Simulation p50 / p95, ms | 0.2 / 0.5 | 0.1 / 0.3 |
| Submission p50 / p95, ms | 1.8 / 3.3 | 2.0 / 3.6 |
| GPU p50 / p95, ms (queries) | 30.174 / 33.514 (58) | 14.371 / 16.058 (117) |
| Draws p50 / p95 | 92 / 136 | 94 / 134 |
| Triangles p50 / p95 | 443984 / 529488 | 444220 / 495862 |
| Geometry / texture objects | 122 / 59 | 121 / 57 |
| JS heap median / peak, decimal MB | 49.60 / 66.00 | 50.00 / 66.28 |

**Inference.** The GPU time relative to simulation and submission points to graphics cost on this GT 610. Film and viewport differ together. No isolated effect attribution. One pass is a baseline. The repeated cold/warm trials, physical devices, thermal and long-run tests in the [standards](../../super-master-v3/standards/TECHNICAL_STANDARDS.md) remain open.

**Evidence.** [File checksums](media.sha256) cover the separate owner archive's source media, timelines, logs, measurements, credits and two MP4s. TEST frame sequences are silent 10 Hz samples at native dynamic sizes. For playback only they were scaled to 1075 × 604 and padded one column for H.264. The 31.1 s and 124.4 s versions contain the same 311 source frames with different timing. Both decoded to the end in Chrome. The normal cut points are 0, 9.2, 11.8 and 23.6 seconds. The historical Phase 00 footage is outside Git. This archive contains new evidence. The archive must be supplied separately for exact pixels.
