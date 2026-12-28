# Inspect the existing Moto Apex models

Open [3D inspection on TEST](https://gameweplay.com/test/?inspect=1#velocity-x). The standard [race link](https://gameweplay.com/test/#velocity-x) keeps its normal introduction and menu. The inspection link requires the Pages TEST environment flag and an explicit query parameter. The separate Quay route takes precedence.

## Visual checks

1. Start in **Full**. Drag to orbit, pinch or use the wheel to zoom. The focused canvas also accepts arrow keys, plus and minus. Use **Reset** to restore the original pose, view, mesh and overlays.
2. Compare **Player** and **AI grid** with **Bike only**. Select **Side** for an orthographic profile. Inspect the silhouette with **Wireframe**. The figures count model triangles before rendering, excluding helpers, ground, shadow passes and culling.
3. Restore **With rider**. Use **Hands**, **Peg** and **Fork** to inspect contact points. Turn on **Skeleton** to follow the joint positions. Compare the lean extremes and full tuck. A matching joint count alone cannot establish correct contact or natural motion.
4. In **Mount**, scrub through the 1.48 s motion. Compare both sides at 0.74 s. Toggle the speed between 1×, 0.5× and 0.25×. Play and pause to inspect boot clearance and the approach to the seat.
5. Scroll the controls on a short display to read the actual WebGL drawing buffer and [art credits](../../../../web/vx-quay-credits.txt). **Race menu** exits inspection, removes the query parameter and loads the normal game.

The viewer uses the race's decoded meshes, cloned materials and bones, joint solver, mount function and environment probe. It uses its own neutral backdrop, cameras and shadows. Poses are driven by the controls. This is a diagnostic view of the existing assets. It cannot validate race dynamics, rider separation, recovery contacts or visual acceptance for later phases. No assets, licensed sources, runtime dependencies or saved data formats were added.

## Staged build results

Chrome on the [baseline Mac](README.md), Playwright touch enabled, DPR 1 and default adaptive density. This test renders on demand except during playback. It measures buffer dimensions and checks interactions. See the baseline report for sustained race frame times.

| Viewport | Canvas CSS pixels | WebGL buffer pixels | Layout |
| --- | --- | --- | --- |
| 1440 × 900 | 1080 × 771 | 1512 × 1079 | PASS |
| 844 × 390 | 552 × 283 | 772 × 396 | PASS |
| 568 × 320 | 308 × 213 | 431 × 298 | PASS |
| 390 × 844 | 390 × 412 | 546 × 576 | PASS |
| 320 × 568 | 320 × 222 | 448 × 310 | PASS |

| Check | Implementation | Status | Observed |
| --- | --- | --- | --- |
| Non-TEST guard | Implemented | PASS | The same query on the local unflagged page opened the ordinary menu. |
| Model counts | Implemented | PASS | Player 245,754 and AI 69,799. The rider added 21,039 triangles and 54 joints to each. |
| Orbit, overlays and poses | Implemented | PASS | Orbit changed the rendered frame. Both sides produced different mid-mount frames. Quarter speed, pause, resume, lean and tuck worked. |
| Profile isolation and exit | Implemented | PASS | The seeded second bike and 1,875 credits stayed intact. Race menu cleared inspection and the speedometer passed 10 km/h. |
| Hardware touch, pinch, Safari and Android WebView | Implemented controls | UNTESTED | The browser tests used emulated touch taps and a mouse drag on the Mac. |

## Repeat

Use the [audit environment](reproduce.md). Keep screenshots outside the checkout. The default local test supplies the environment flag in the test tab. Use the staged directory for the Pages badge and build transforms. The deployed check compares the two inspection source blocks and reads the scoped worker stamp, with service worker interception disabled in the isolated browser.

```sh
export MOTO_INSPECTION_DIR="$OUT/inspection"
node tests/web/velocity-inspection.test.cjs
MOTO_STAGED_DIR="$tmpdir/public/test" node tests/web/velocity-inspection.test.cjs
MOTO_INSPECTION_DIR="$OUT/deployed" MOTO_EXPECT_SHA="$(git rev-parse HEAD)" node tests/web/velocity-inspection.test.cjs --test
node tools/bike-audit/smoke.cjs "$OUT/deployed-race" --test
```

The staged results above are local. After pushing to the existing test branch, verify the worker against that exact commit and run both deployed checks. Pages delivery and Android CI are separate. A successful dispatch by itself does not verify either build.
