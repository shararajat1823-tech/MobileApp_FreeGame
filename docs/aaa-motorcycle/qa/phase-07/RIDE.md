# Option 05 · playable TEST integration

## 07-I · Scope · 30 December 2026

Owner authorized “Implement on TEST” for riding the selected Option 05 motorcycle. This expands the [07-H source](OPTION-05.md) boundary to a playable TEST preview only. Verified origin/test bf08fd77b2f5f1a3c3e1e9f64e5c7e9afafa1a18 before editing. Keep 02-R and 00-R1. No acceptance, production merge, other gameplay changes, SAVE-01 repairs or Phase 08. Keep the Blender file and media local. Publish only the compact derived asset, its rebuild tool and required integration. Respect all previous rights limits.

Use the existing Three.js renderer, rider, material customizations, controls, tracks, grid and saves. Scope the player model to TEST. Preserve the original motorcycle as a recovery path. Maintain the offline cache and test WebView bundle. Use the same on-demand asset loader on the circuit, inspection page and Quay. No new libraries.

### Mandatory preview checks

Count each ID once. Require three uninterrupted successful complete local runs on the same code. Keep every failure. Public and hardware checks are separate.

1. R01 · Generate the asset from the validated revision with metric coordinates, finite indexed surfaces and separate wheel, steering, suspension, light and paint groups. Stay within 120k triangles and below the previous 2,954,756-byte player payload.
2. R02 · Stage both release channels. TEST selects Vela. Ordinary website retains prior motorcycle. Neither home nor another game requests Vela. Failed Vela request uses prior bike.
3. R03 · Original rider, wheel contact and rotation, steering, fork, rear suspension, illuminated bars and exhaust socket on the TEST bike. Original opponent geometry. Distinct paint finishes and no shader errors.
4. R04 · Mounted track launch and control input. Exercise cockpit, braking, return and repeat opening. Test both mobile orientations and inspect a real render.
5. R05 · Quay uses the same selected frame. Verify travel, rider controls and original asset error handling.
6. R06 · Studio hero, grid, rider, orbit, mount and responsive layouts. Assert exact topology counts, 54 joints and unchanged saved progress.
7. R07 · Offline, version isolation and PWA regression. No new dependency for non-racing games.
8. R08 · Existing circuit, handling and multiplayer checks. Preserve the rider and gameplay assertions.
9. R09 · Shared gameplay and web checks, configured lint and types. Watch for regressions and preserve the known [02-R findings](../phase-02/CLOSURE.md).
10. R10 · Verify public TEST marker, optimized bytes, player vehicle and running race, Android CI, independent repository recovery and unchanged production. Real-device performance and installed WebView remain distinct from desktop evidence.

Stop after the scoped TEST preview. Do not infer production, full phase or device readiness.

## 07-J · Isolated export

Existing Chrome inspection passed before changes. Blender 4.3.2, opened source SHA dcdc9e314e55cbb18a27590f9ab72b5a88d65efbb6b39e319448f2ad53d6fa39. [Mobile export](../../../../tools/bike-audit/vela/ride.py) runs in a new read-only source session. Command from the root with explicit local paths follows.

```
blender -b --factory-startup S07-Vela.blend --python-exit-code 1 -t 6 -P tools/bike-audit/vela/ride.py -- vx-vela.js
```

The first export measured 1,119,905 bytes. Aligned normal and colour attributes to four bytes per vertex for WebGL. Final preflight 1,137,437 bytes, 93,554 triangles and 30 draw groups. SHA-256 c54165a3230520417569f17cdbe4f7619f8fd69837783fddb9c2b5b76428b886. Derived directly from the original S07 mesh with fewer subdivisions, fasteners, grooves and small fittings. Flat grouped surfaces carry their original colours. +X forward becomes +Z, +Y left becomes +X, +Z up becomes +Y. Axles straddle the origin at ±0.7225 m. Riding quality and compatibility remain untested here.
