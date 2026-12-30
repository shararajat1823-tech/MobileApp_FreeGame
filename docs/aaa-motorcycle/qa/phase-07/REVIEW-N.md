# 07-N · Vela Option 05 review

30 December 2026. Recovered [07-M](RIDE.md) fcea380a62281930ce5a9898a66a229de00cf980 via receipt 6f948aa92ce09149924e78b1b0bed92e5f95d1fd. TEST web payload 600ac36c60b00a3d42f478914b9255e90afdf525, Vela c54165a3230520417569f17cdbe4f7619f8fd69837783fddb9c2b5b76428b886. No publication authorized.

The owner checked the tail and LEDs, proportions, materials, sharp turns both ways, wheel rotation and suspension. Lock those and the tank. Inspect the nose against reference 05 and compare three editable fronts without selecting one. Inspect grip and posture, acceleration, braking, shifts, crash through restart, boost and device performance. A pending inspection alone says nothing about failure.

## Review register

Freeze the following groups before measurement. Count each once, including unavailable devices. Keep existing 02-R errors separate. A complete evidence group can document a product defect. It does not certify the product.

| Group | Required evidence |
|---|---|
| N01 | Recover 07-M, deployment identity, reference and owner locks |
| N02–04 | A, B and C individually reopenable, locked geometry retained, front, side and three-quarter views from matching cameras |
| N05 | Mounted rider measurements and close views with surface and target distinctions |
| N06 | Drive, shift, brake, steering and wheel observations with matched 1× and ¼× footage |
| N07 | Crash to return, footage and movement defects |
| N08 | Active, inactive and exhausted or denied boost, exhaust and turning evidence |
| N09 | Same-machine timed comparison, actual pixels, loading, responsiveness and sustained data |
| N10 | Physical iPhone run |
| N11 | Physical Android run |
| N12 | Three complete applicable local regression passes, attempts kept |
| N13 | Recoverable Git records and unchanged deployment verification |

Stop at owner selection. Preserve 30 static finger joints, crash defects, physics and original V3.0. No live or TEST release.

## Desktop · N09

[Fourteen trials](desktop-N.json) using the same Chrome 159.0.8154.113 and Direct3D 11 GeForce GT 610 on Windows. New process per trial, blocked random order with seed 7085. Skyline GP, four riders, same seeds and default settings, chase camera and feedback controller. Identical course and starting conditions, not identical paths as steering samples real frame times. Local Playwright route serving repository assets. Default 1280 × 720 viewport, actual 1792 × 1007, full initial tier 2, anisotropy 8. Disable only adaptive resolution to hold the original maximum here. Film-off is a separate explicit diagnostic. No site change. Five-second warmup, 3 × 60 s per cell plus a separate ten-minute full-film race loop each. Stress includes transitions. No renders or other suites scheduled during timing.

| Bike / film | FPS | Frame ms p50 / p95 / p99 | Median draws | Median heap MiB | First draw / asset span ms | Key to tick / callback ms |
|---|---:|---|---:|---:|---|---|
| Previous / on | 20.40 | 50.2 / 50.4 / 67.0 | 92 | 38.37 | 3049 / 266 | 31.8 / 35.8 |
| Vela / on | 21.09 | 50.2 / 50.3 / 66.8 | 91 | 31.87 | 2655 / 224 | 34.8 / 39.1 |
| Previous / off | 32.39 | 33.4 / 33.6 / 50.2 | 91 | 38.41 | 3070 / 256 | 14.8 / 18.7 |
| Vela / off | 33.92 | 33.4 / 33.6 / 33.7 | 89 | 36.79 | 2797 / 233 | 15.3 / 19.5 |

Player geometry 245,754 → 93,554 triangles, 2,954,756 → 1,137,437 bytes. Ten minutes previous 20.836 FPS, first/last minute 20.86/20.90. Vela 21.355 FPS, first/last 21.29/21.30. Both p95 50.3 ms and p99 66.9 ms. Both miss 16.67 ms. No inference of causation, thermal stability, native 4K or performance on other systems. Heap is JS only. Load span covers the bike requests, first draw includes setup. Median of ten synthetic brake inputs per trial taken separately through next post-render callback, excluding physical switch, display scanout and network. GPU allocation, post-close memory, power and temperature unverified. No connected phone identified. Do not substitute browser emulation.

Reproduce with Chrome via PLAYWRIGHT_CHANNEL and compare.cjs with a fresh output directory. Pilot excluded. First summary invocation lacked the audit output argument and was rerun on the original samples. First concurrent capture failed shader validation, with black frames. First A side render reported denoiser memory exhaustion. Discard these outputs and preserve logs.
