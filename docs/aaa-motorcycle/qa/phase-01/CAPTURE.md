# A3 · Motion and studio record

**Scope.** The measured source is test commit `cbd5b6b14c9d66e5d6be22b8c58ee3974116dd64`. Same web tree as the [Phase 00 audit](../PHASE_00.md). [Raw data](motion.json) includes the unmodified smoke run, studio envelopes, two-actor timelines, seeds, assets, camera positions and desktop fixture boundaries. Device is Windows, Chrome 159.0.8154.113, ANGLE D3D11, GeForce GT 610, Playwright 1.62.1 and Node 26.15.1. No Mac dependency.

## Repeat from repository root

Use a clean LF checkout with the already available Playwright and Chrome. Set `PLAYWRIGHT_CHANNEL=chrome` and point OUT to a fresh folder outside the repository. Run individually. Scope TEST traffic to the existing read-only browser harness. Keep raw captures outside Git.

```sh
node docs/aaa-motorcycle/qa/phase-00/verify-test.mjs
node tools/bike-audit/smoke.cjs "$OUT/smoke"
node tools/bike-audit/capture.cjs "$OUT/stills"
node docs/aaa-motorcycle/qa/phase-01/views.cjs "$OUT/review" --studio-only
node docs/aaa-motorcycle/qa/phase-01/views.cjs "$OUT/views" --motion-only
node docs/aaa-motorcycle/qa/phase-01/views.cjs "$OUT/test" --test
```

The [driver](views.cjs) reuses the [existing isolated clock](../../../../tools/bike-audit/browser.cjs). For the original local run the studio and motion steps shared a browser with separate tabs. The final studio pass isolated wireframes against a dark background. Neither changes the web app. View numbers are zero-based. The [original fixture definitions](../../../../tools/bike-audit/capture.cjs) define the six approach states.

## Observations

- **Unmodified game.** The plain tab entered via #velocity-x, used the real Shift key at speed, paused and switched preset in the UI. The HUD read 80 with boost active. Ultra at a 3840 × 2160 viewport rendered that size at home, then 2956 × 1663 at a race HUD reading of 70. Dynamic resolution visibly matters. This spot check cannot establish sustained performance.
- **Studio.** Orthographic front, side, rear, detail and wire views use the decoded hero and the mounted rider at 0.25 tuck, with the other subject hidden. These are diagnostic cameras. The rider-only image deliberately lacks a supporting bike. Bounds in world metres are 0.900 × 1.319 × 2.113 for bike and 0.880 × 1.310 × 0.842 for seated rider. Do not use this pose to infer standing stature. Mechanical close-up shows the fork and engine. Fingers stay extended at the controls. The TEST inspector adds aligned hand, skeleton and mounted views.
- **Desktop game.** Fixed 30 Hz camera sampling and 120 Hz simulation. Menu, garage, grid, chase, boost, corner, three laps, gate 9, orbit and podium at 156.375 s race time. Intervening laps advance with real ticks without rendering each frame. Six seeded impact fixtures reached phases 0–4 and resumed riding. The driver asserts both riders where it seeds a pair. Recovery progress passes while physical contact fails. See [probes](PROBES.md).
- **Motion.** Auto, 768 × 432 CSS touch viewport, initial 1075 × 604 buffer, tier 1, film off. Real WebGL canvas frames without the DOM overlay, silent, one per 100 ms of game time. The four clips reset between cases. No interpolated frames. Review the accompanying stills for full HUD. Start uses a boost request and steering reversal. Sharp begins 7 m before peak absolute curvature at 56 m/s with alternating inputs every four samples. Front and wall use the same incoming states as impact-left and wall-right. The engine determines the collision and return. Separate clocked profile results must be used for performance.
- **Review marks.** Start roll spans −0.960 to +0.780 rad with delivery reaching 1. Sharp reaches 0.994 rad absolute lean, 0.9999 assistance and zero falls. Front separation starts at 0, slide at 10, run at 34, grip at 81, lift at 83, mount at 92 and ride at 107. At 44 the camera leaves the runner small in frame. The shorter wall clip walks at 21 and returns by 65. The earlier [TEST review](../phase-00/TEST_RECHECK.md) shows the same order and framing concern. Its separate MP4 was unavailable for pixel comparison.
- **Invalid trials.** One concurrent TEST capture and an overlapping studio attempt reported shader validation and WebGL context loss. The first TEST sequence included blank output. Reject both attempts. No attribution to a specific driver or application cause. Recheck individually and retain only validated captures. See the next checkpoint for the comparison.

Raw media is supplied separately to the owner. Reproduce it from the named drivers if the local archive is unavailable. A still, successful event transition or callback count cannot prove lifelike motion.
