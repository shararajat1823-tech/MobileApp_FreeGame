# Moto Apex on TEST · Phase 00 recheck

28 December 2026 UTC · Checkpoint 00-F · [Phase 00 report](../PHASE_00.md) · [Test game](https://gameweplay.com/test/#velocity-x)

**The deployed game matches the audited build.** The rider still clips through the road during crashes, and finger joints remain fixed across the tested poses. The recheck covers deployment identity, handling, contact and one recorded recovery. The [original audit](../EVIDENCE_00.md) covers the broader benchmarks.

## What was on TEST

| Check | Result |
| --- | --- |
| Repository | PASS. Clean `test`, GitHub and fetch head agreed at `40f1a09627b4f82dd780d1e9312b7c7840526be7` before this recheck. The verified Phase 00 checkpoint was `da290c289de49a14223729ac2af1a758c1256b64`. |
| Deployed release | `test-081902cc545b3494839bf27b78c6a29f01a31686-7be03b7`. The latest change to `web/` was `081902c`. The web tree was `13b677707507259e931b34ede4198f734595285a`. Documentation commits have their own revisions. |
| Game source | PASS. The TEST flag was present and the race section matched the archived and local SHA-256 `2332a4846a00a97eedf86f5e7f87988ee4d99b8a373a338d6c0ae3b1f8ad81ae`. |
| Assets | PASS. All 12 requested files matched the [archived measurements](test-parity.json) and local bytes. The 24-file local asset inventory also matched the earlier record. |

Run from a checkout of this checkpoint with Node 24. The deployment check only reads public TEST files. It needs no WebGL device, Playwright installation or GitHub credentials.

```sh
node docs/aaa-motorcycle/qa/verify.mjs --remote
node --use-env-proxy docs/aaa-motorcycle/qa/phase-00/verify-test.mjs
node tools/bike-audit/assets.cjs | cmp - docs/bike-racing/qa/phase-01/assets.json
```

The [deployment check](verify-test.mjs) checks the service worker release before and after the comparison. A future change to the audited game or assets should produce a mismatch. Investigate before changing the historical baseline. An unchanged source digest alone cannot establish that players have refreshed their caches.

The initial filename check rejected the bundled Three.js filename. It now accepts the `.min.js` suffix. The final online run passed. Offline fixtures correctly rejected a changed asset byte, a missing TEST flag, a changed source section, a mid-run release change and an HTTP 404.

## Independent measurements

Chromium 156.0.8078.79, Debian 13, WebGL 2 through ANGLE and Mesa llvmpipe, two virtual CPUs. Skyline GP in daylight, V4 Street, four racers, seeds 3275, 3316, 3357 and 3398. Low preset, 768 × 432 touch viewport and drawing buffer, DPR 1, optional film pass off. The test tab used the verified downloaded TEST files, blocked the service worker and external requests, and used the repository's isolated clock hook. No test hooks ship with the game.

| Measurement | Observed |
| --- | --- |
| Four 270-tick handling probes | PASS. No falls on the straight, slalom, hairpin or braking fixtures. At the 56 m/s hairpin entry, assistance peaked at 0.99997 and peak absolute lean was 0.993 rad. |
| Rig and grip | FAIL for grip motion. No finger-local rotation changed across upright, tuck, braking, both leans and both mount poses. In tuck, 3,030 of 32,998 sampled edges changed length by more than 30%. |
| Front impact at 43 versus 14 m/s | FAIL for clearance. Lowest left calf vertex 8798 reached 253.94 mm below the road at 1.358 s of race time during the slide. |
| Right and left wall contacts at 10 m/s | FAIL for clearance. Toes reached 188.55 and 190.70 mm below the road respectively at 1.325 s during the rise. |
| Recovery progression | PASS for progression. All three contact probes reached all five recovery phases. A separate rendered front impact showed the return to riding. |

The [mesh probe](mesh-probe.cjs) used the decoded player, grid bike and rider. The [contact probe](../../../../tools/bike-audit/contacts.cjs) checked the 12,474 skinned vertices at 30 samples per simulation second. It used 321 front and 195 samples per wall side. Every sample had road coverage and its worst vertex was independently ray-tested. The geometry-only run updated world matrices in place of rasterization. It provides no rendering performance data. The [reproduction guide](../EVIDENCE_00.md) lists the standard full-render versions of these probes.

## Supplemental review clip

The separate 15.2 s silent recording uses 152 game screenshots at 10 samples per simulated second, repeated at 30 fps for H.264 playback. The first 3.4 s show Shift boost and steering reversal. Pause froze the simulation across 120 attempted ticks. After restart, the second segment uses the front-left setup from the [capture driver](../../../../tools/bike-audit/capture.cjs). It seeds the incoming positions and speeds. The game determines contact, separation, recovery and rejoin.

| Clip time | Review point |
| --- | --- |
| 3.4 s | Cut to the front-impact fixture |
| 3.5–5.5 s | Separation, impact, slide and settling |
| 5.6–6.9 s | Rise and turn towards the motorcycle |
| 6.9–11.3 s | Run back to the bike |
| 11.6–12.7 s | Grip, lift and stabilization |
| 12.7–14.2 s | Mount, engine restart and rejoin |

The recording decoded to the end. The MP4 SHA-256 is `38a7687c29930b2ce940484ca2c42370cf3a04cd133617d292fe7f474a66dde5`. The supplemental files are supplied separately from Git. They are distinct from the earlier 79-file archive. The clip shows the rider getting small at separation. The independent surface probe measures intersections more precisely than these images.

**Still open.** See [M-01 and M-02](../../KNOWN_DEFECTS.md). No rig repair, performance claim for phones, native store validation, engine change or release approval follows from these checks. The 4K results in the original audit remain specific to the earlier desktop hardware.
