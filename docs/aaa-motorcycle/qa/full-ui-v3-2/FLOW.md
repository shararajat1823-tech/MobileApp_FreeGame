# UI-TEST-02 · Startup, circuit preview, race grid and pause

## Scope and baseline

Owner feedback on UI-TEST-01 refers to a slow 7/8 loading screen, weak Midnight Circuit preview and race motion, and a cluttered pause overlay. Keep the existing TEST preview, assists, saves, bike selections and normal controls. Preserve all [prior holds](../phase-07/RIDER.md#07-p20) and wait after this review. No numbered phase acceptance.

Source at a8a8c87af583010ea1e30860e19e914c423db807. Run [flow.cjs](flow.cjs) from the repository root with Playwright on NODE_PATH. Use clean external output directories. The probe isolates Moto Apex and refuses unrelated traffic. Emulate 430 × 932 CSS pixels, DPR 2, Chrome 159, fresh contexts, service workers blocked. Local routing adds 120 ms of latency per asset request. This deliberately reproduces request dependencies without claiming the owner's network or iPhone timings.

```sh
D=docs/aaa-motorcycle/qa/full-ui-v3-2
node tools/build-site.mjs web local-probe "$OUT/before" web a8a8c87
node "$D/flow.cjs" "$OUT/base01" "$OUT/before/test" --before
node "$D/flow.cjs" "$OUT/base02" "$OUT/before/test" --before --load
node "$D/flow.cjs" "$OUT/base03" "$OUT/before/test" --before --load
```

Before the change the first rendered menu replaced the loader at 1269, 1272 and 1281 ms from navigation. In trial one the engine requested assets at 48 ms, the decoder at 198 ms, Lance at 325 ms and the textures at 394 ms. The last completion came at 586 ms. The intro enforces a parallel minimum of 780 ms. The counter only reports completion order. It cannot identify the last asset on the owner's device. The active race showed the reported overlap of Skip and the countdown at 1. This failed the overlap check. Six other flow checks passed. Original frames stay in local QA storage.

## Acceptance checks

Run the script without --before on each candidate to include both layout matrices. Compare median startup times under identical latency. Confirm Midnight uses the real spline and shows the road, city and animated course. Check controls and readability at small phone, tall phone, landscape and desktop sizes. Verify countdown, pause and settings, resume, restart, skip, menu, errors and captures. Retest the [existing menu, five editions and race suites](OPENING.md). Inspect consecutive simulated race frames and public TEST after verifying the release. Keep device and human quality sign-off separate.
