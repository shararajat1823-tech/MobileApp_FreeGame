# A2 · Replication of the existing fixtures

29 December 2026 · runner `6cdc98b39d97c6f08eef3e57d14d89c05421137d` · [TEST identity](SCOPE.md) · [source hashes](test-verification.json). Used the [existing mesh probe](../phase-00/mesh-probe.cjs) and [contact probe](../../../../tools/bike-audit/contacts.cjs). No new contact algorithm or in-game instrumentation.

**PASS for replication. FAIL for clearance and grip.** Compare [current mesh](mesh.json) with [the audit](../phase-00/mesh.json). The entire `inventory` and `rider` objects match, including decoded materials, topology, weights, segments and all seven poses. Device caps and extensions differ. The [current handling rows](contacts.json) equal the four [original rows](../phase-00/runs.json), down to the stored precision. The grip and toe problems precede image rendering.

| Drive input for 270 ticks at 120 Hz | Start → final m/s | Peak absolute lean, rad | Peak assistance | Falls |
| --- | ---: | ---: | ---: | ---: |
| Straight, station 12 m | 0 → 27.605 | 0.114 | 0 | 0 |
| Slalom, station 12 m | 28 → 44.657 | 0.666 | 0 | 0 |
| Hairpin approach, station 840.7405 m | 56 → 51.010 | 0.993 | 0.99997 | 0 |
| Brake, station 12 m | 56 → 17.689 | 0.433 | 0 | 0 |

Steering alternates every 45 ticks on slalom and hairpin. These four traces exercise the real `drive` function in isolation. They do not cover the entire handling matrix.

## Signed road clearance

[Per-frame raw minima](contacts.json) cover all 12,474 skinned vertices of the player at 30 samples per simulated second. The probe independently raycasts the worst vertex against the complete asphalt mesh. No samples lacked surface coverage. Calculate depth in mm as `max(0, -1000 × min)`. Use the nearest rank for p95 over all frames while falling. Counts over 10 mm are samples, potentially discontinuous. The [proposed 10 mm maximum flag](../../super-master-v3/standards/TECHNICAL_STANDARDS.md) has no effect on these observations.

| Fixture | Samples | Above 10 mm | p95 depth mm | Peak mm, vertex and location | Race time at peak | Phase 00-F peak mm |
| --- | ---: | ---: | ---: | --- | ---: | ---: |
| Front-left, 43 vs 14 m/s | 321 | 60 | 161.43 | 253.94 · 8798 left calf, slide | 1.358 s | 253.94 |
| Right wall, 10 m/s | 195 | 48 | 170.47 | 188.55 · 1025 left toe, ground recovery | 1.325 s | 188.55 |
| Left wall, 10 m/s | 195 | 48 | 170.99 | 190.70 · 9681 right toe, ground recovery | 1.325 s | 190.70 |

Each trace traversed phases 0–4. A transition to the next state cannot certify contact. The [earlier TEST report](../phase-00/TEST_RECHECK.md) identifies the same vertices' body regions. No fix attempted.

## Reproduction

Linux x86-64, Chromium 156.0.8078.79, Playwright 1.62.1, Three r160 and Mesa llvmpipe. The archived runner loads the freshly verified TEST HTML and 12 dependencies into an isolated tab with service workers blocked. It reuses the [isolated clock](../../../../tools/bike-audit/browser.cjs), selects a 768 × 432 touch viewport and calls the two existing `inspect` functions. In the CPU-only contact pass, replace only `renderer.render` with matrix updates as in [00-F](../phase-00/TEST_RECHECK.md). No timing or image results come from this pass. The real rendering passes are separate.

The standard local entry points below run the same probes. They use the default viewport and include rasterization in the contact run. Allow for slower software rendering. Run from repository root with `OUT` pointing outside the checkout.

```sh
node docs/aaa-motorcycle/qa/phase-00/mesh-probe.cjs "$OUT"
node tools/bike-audit/contacts.cjs "$OUT"
```
