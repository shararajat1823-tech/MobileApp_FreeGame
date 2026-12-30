# Moto Apex opening screen and five bike editions

## Owner scope

The owner authorized a single TEST-only change followed by a review stop. The later direction specifies a red night scene, a clean starting screen, no grey boxes or circular paint swatches, and five bikes with different bodywork, patterns and finishes. Keep the [80-phase roadmap](../../full-ui-v3-2/01_EXECUTION_ORDER.md), [07-P20 issues](../phase-07/RIDER.md#07-p20), 02-R and 00-R1 open. This is a limited visual preview. It grants no phase acceptance or production permission.

The [registration](README.md) was recovered independently at `934195b22dc5eaa5184958f213624553d2997fe7` from a new single-branch full-history clone. Both the remote verifier and the offline package check with ten negative controls passed. This first QA checkpoint stores the checks before the site update. The game at the registration checkpoint does not yet include the new screen.

## Rerunning the preview tests

Use Node with Playwright and a locally available Chrome channel on the revised TEST checkout. Run from the root with a fresh external `OUT` directory and `NODE_PATH` pointing to existing tooling if required. The staging directory below is local only. Never upload it to Pages.

```sh
D=docs/aaa-motorcycle/qa/full-ui-v3-2
export PLAYWRIGHT_CHANNEL=chrome
node tools/build-site.mjs web local-probe "$OUT/stage" web 934195b
node "$D/menu.cjs" "$OUT/layout" "$OUT/stage/test" --pit
node "$D/fleet.cjs" "$OUT/bikes" "$OUT/stage/test"
node "$D/launch.cjs" "$OUT/views" "$OUT/stage/test"
MOTO_RACE_DIR="$OUT/stage/test" node tests/web/velocity-browser.test.cjs
node tests/web/velocity-browser.test.cjs
MOTO_INSPECTION_DIR="$OUT/ride" node tools/bike-audit/vela/ride.test.cjs "$OUT/stage"
node tests/web/velocity-handling.test.cjs
node --test tools/bike-audit/diagnostics/checks.test.cjs tests/web/pwa-contract.test.js tests/web/arcade.test.cjs tests/web/firebase-peer.test.mjs tests/web/voice-codec.test.mjs
node -p "require('./package.json').scripts.lint" | sh -e
node -p "require('./package.json').scripts.typecheck" | sh -e
git diff --check
```

Repeat with new output directories. [Layout](menu.cjs) checks compact and expanded menus, navigation, controls, focus, reduced motion, paints and camera presets. [Fleet](fleet.cjs) hashes unobstructed WebGL crops, drives touch and keyboard, compares both Lance collections plus four new sets and tests cycling and reloading. The [Ultra and launch test](launch.cjs) selects Ultra through Settings. It checks both the WebGL drawing buffer and raw screenshot size at each view. Then it starts each bike and checks movement and persistence. Replace the staged TEST directory with `--public` for read-only GET requests to the public TEST app in isolated browser contexts. Use public checks only after verifying the release SHA.

For the additional WebKit layout check, use a temporary copy of menu.cjs with the Playwright browser destructuring set to `{webkit:chromium}`, `chromium.launch()` without the Chrome channel, and the version field named `report.webkit`. Run `--layout --pit`. This tests WebKit layout and panel navigation. The Chrome touch driver uses CDP. No physical iPhone or Android performance claim.

## Findings before final validation

- Prior Chrome launch baseline had a 1 px overlap at 320×568 and dropped keyboard focus after repaint. The first intermediate menu also overlapped at 568×320. Adjusted the responsive layouts and focus restoration.
- An intermediate studio failed to launch because a light was out of scope. Passed the light explicitly and verified real bike rendering. The earlier studio passed three local cycles and was superseded before publication when the owner sent the night reference.
- The first night layout passed 138 checks. Seven checks then rejected the newly requested finish arrows as unexpected controls. The compact layout now requires both arrows and tests forward, reverse and wraparound in addition to the original cases.
- The first five-bike run failed 22 of 266 checks. Finish selections persisted but the cached shadow still belonged to the previous bodywork. Invalidate that shadow on edition changes. The next run passed, followed by a single first-frame mismatch during concurrent testing. Wait for the same post-layout browser frames used after interactive changes, preserve exact image comparisons and log buffer dimensions.
- The initial Ultra harness read uppercase rendered text rather than the underlying setting. Reading the actual value fixed the test. Ten front and rear views measured 3840 × 2160 and all five editions entered moving races on the first corrected run.
- Before the Escape fix, the Chrome menu passed three times. WebKit reported 18 of 52 failures after tapping Setup left keyboard focus outside the panel. Close the visible panel in the existing game key handler. Repeat every scoped suite on the corrected candidate.

Large PNGs and browser traces stay outside Git. Device emulation cannot establish phone clarity, frame pacing, thermal behavior or rider clearance. Preserve all older open issues. No claim of full project regression success.

## UI-TEST-01 · 31 December 2026

The new launch screen runs on TEST when the detailed bike loads. Select a bike and finish with the arrows beside their names. Ride Setup exposes the rest of the menu. Race selection and saved progress still belong to the original tune. Lance retains Classic and Lance collections with six finishes each. Strada, Vortex, Marina and Phantom each have six including contrasting graphics. The five share a frame, existing animations, contact points and handling. The added panels and graphics travel into solo racing. Multiplayer synchronization was outside this preview.

### Local verification

All 12 scoped groups passed on each of three repeats of the same source. See [hashes and raw view dimensions](local-results.json). Chrome 159.0.8154.113 and WebKit 26.0 ran headless on macOS 26.6. Node v24.24.0 ran the build and checks above. The staging label uses the registration base. Its hash identifies the candidate with the new code. The public build label changes when GitHub assigns the release SHA.

| Group | Result per cycle |
| --- | --- |
| Chrome menu | 142 checks including 17 viewport sizes |
| Chrome editions | 266 checks including 36 finishes, navigation and persistence |
| WebKit layout | 52 checks after the Escape fix |
| Ultra and race | 10 unscaled front and rear stills with matching 3840 × 2160 buffer and PNG at 1920 × 1080 DPR 2, plus 5 moving starts and reloads |
| Staged race | Three laps, finish, retry and cleanup |
| Fallback race | Three laps, finish, retry and cleanup |
| Portrait ride | Quay, rider, acceleration and shaders |
| Handling | 1,440 steering cases |
| Node tests | 26 passed |
| Lint | Passed |
| Type check | Passed |
| Site build | Reproducible staged index |

This measures desktop output dimensions. Frame rates at Ultra, real phone performance, visual parity with the reference, and phase acceptance remain unverified. Stop after publication for the owner's review.
