# Phase 02 · Per-tick diagnostic protocol

Opt in by launching the [QA runner](../../../../tools/bike-audit/diagnostics/diagnose.cjs) from the repository root. Use an empty OUT outside the checkout. This environment already had Playwright, Chromium and Mesa. The Linux preload selects the existing distro Chromium, uses two llvmpipe threads, extends selector waits for slow shader compilation and seeds a disposable Low (1) profile with Auto throttle. Omit the preload and MOTO_LOW for normal Playwright defaults. Record differences in source.json. No listener, storage key, dependency, asset, toggle or instrumentation is shipped to players.

```sh
D=tools/bike-audit/diagnostics
node --test "$D/checks.test.cjs"
MOTO_LOW=1 node -r "./$D/linux.cjs" "$D/diagnose.cjs" "$OUT/ticks"
node "$D/export.cjs" "$OUT/ticks"
MOTO_LOW=1 node -r "./$D/linux.cjs" "$D/capture.cjs" "$OUT/media"
```

## Procedure

[Manual browser](../../../../tools/bike-audit/browser.cjs) loads the actual #velocity-x document and assets from web in an isolated tab. [Replay](../../../../tools/bike-audit/diagnostics/replay.cjs) starts a race, advances through countdown for 520 ticks and sets the same [six initial conditions](../phase-00/runs.json). Drive requests gas, boost, left then right and braking. Sharp starts 7 m before peak curvature at 56 m/s and alternates every 48 ticks. Four racers, Skyline GP, 768 × 432 CSS, DPR 1, seeds 3275/3316/3357/3398. One frame per 1/120 s, no dropped simulation ticks. Read the actual elapsed clock. Preserve matrix updates but suppress rasterization on numerical trials. Control and candidate use fresh tabs, identical scenario order and actor fields. The control omits the sensor. Check each player and first AI state for equality. Retain one second after both seeded actors return. Phase 01 sampled the presentation at 30 Hz. Camera, animation blending and state cadence can differ.

[Probe](../../../../tools/bike-audit/diagnostics/probe.cjs) uses the loaded asset and actual player skin after the game's frame function. Vertex IDs are decoded buffer indices. Model.json (lowercase filename) gives bone order and parent index, surfaces by dominant weight, actual mesh and texture inventory, influence validity and local edge populations. World positions in metres, local normalized quaternions XYZW and angular excursion from a separate bind clone in radians are exported per tick. The 30 digits use the original 0.0001 rad noise floor. Unitless strain is the absolute fractional change in length of each unique indexed edge at least 2 mm long at bind. Joint groups select either endpoint within 80 mm of the bind centre. Over 30% is a comparison flag, never an art verdict. Empty morph target lists cannot rule out procedural correction.

Signed world vertical road gap uses the two triangles per station around the nearest actor station with seam wrapping. Negative means below. Check the worst vertex by independent raycast across the complete asphalt each tick, tolerance 0.01 mm. Unknown coverage blocks clearance conclusions. Calves, toes and boot soles use the same skinned samples. Depth p95 uses nearest rank across the stated population. Counts over 10 mm divided by 120 give aggregate seconds, possibly disjoint.

Palm and boot readings are **nearest skinned vertex** of Hand and Foot+Toe groups to the game's fixed wrist and ankle IK points, in mm. Compare with wrist and ankle joint error. Hip and pelvic surface use the nominal seat point in sprung coordinates. These are reference offsets. The anatomical palm centre, actual contact patch and a load-bearing seat surface have no authored labels. Riding anchors are inappropriate while off the bike. Each candidate planted interval tracks horizontal drift of the same lowest boot vertex from the first phase-2 tick within ±20 mm of asphalt until loss of that band. This is a flag, not a force measurement. Review transition ticks, hip step, maximum quaternion step and bone name with the footage before assigning cause.

[Exporter](../../../../tools/bike-audit/diagnostics/export.cjs) writes JSON summary and flat per-fixture CSV plus bones CSV, keyed by scenario, tick and zero-based bone index. M, Mps, S, Mm, Rad and Px denote metres, m/s, seconds, millimetres, radians and pixels. Counts and ratios are dimensionless. Null and empty CSV mean unavailable or inapplicable. Do not convert to zero. [Negative tests](../../../../tools/bike-audit/diagnostics/checks.test.cjs) cover missing values and coverage, clock and state divergence, invalid pose, CSV and quantiles.

## 02-B · Initial verification

PASS for unit checks and control equality on drive (480), sharp (312), impact-left (1,406). Linux Chromium 156.0.8078.79, Three r160, software GL. Measured M-01 on left calf at 1.358333 s and −253.940877 mm. Local finger excursion ≤2.99e−8 rad on these samples. FAIL for clearance and articulation. Drive and sharp also reached negative right toe clearances of −44.57 and −64.31 mm. Remaining scenarios, export, overlays and regressions pending here. The historical wall-clock benchmark wrote data but the desktop pass failed its gate-progress assertion under software GL. Preserve the failure. Never infer performance from replay.
