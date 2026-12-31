# GameWePlay · 2048 V4 design review QA

**Status · Owner design selection pending. No candidate release.** The prototype lives outside web/. No edits to shared game code, test assertions, player records, Android, workflows, motorcycle memory or production. The documentation receipts follow the repository's docs-only commit convention to avoid publishing an Android artifact. No new Android CI result is claimed.

## Counting method

This audit ledger counts unique checks at the current design boundary. A layout case is one concept, scene and viewport, including all assertions for that combination. One walkthrough counts as one case per concept. A Node test counts once. Other checks count at command or platform level. Repeating a case does not multiply the total. A suite that times out counts as failed even if its early checks passed. Earlier attempts remain recorded. Full V4 release testing after implementation is a separate obligation.

| Check | Passed | Failed | Blocked | Untested |
| --- | ---: | ---: | ---: | ---: |
| A–E × 16 review scenes × 12 requested CSS viewports | 960 | 0 | 0 | 0 |
| Offline prototype walkthroughs | 5 | 0 | 0 | 0 |
| Existing 2048 Node tests, including 1,024 direction and board combinations within one test | 5 | 0 | 0 | 0 |
| Six shared Node files | 36 | 0 | 0 | 0 |
| Configured lint and type checking | 2 | 0 | 0 | 0 |
| Existing result screens, file compatibility probe and persistent browser restart | 3 | 0 | 0 | 0 |
| Existing complete gameplay and PWA suites on the baseline | 0 | 2 | 0 | 0 |
| Playwright WebKit | 0 | 0 | 1 | 0 |
| Physical Android installed app, iPhone Safari and iPhone home-screen PWA | 0 | 0 | 0 | 3 |
| **1,017 total · 1,013 executed** | **1,011** | **2** | **1** | **3** |

The audited site, recording and earlier CI receipt are separate observations. No full release run passed. Three consecutive focused runs passed after the final review edits. Each covered the 960 layouts, five walkthroughs, one file-based compatibility probe, five Node tests and the persistent-browser restart. [Run 1](qa/review-1.log) · [Run 2](qa/review-2.log) · [Run 3](qa/review-3.log).

### Commands

Run from the repository root with the existing toolchain and Playwright 1.58.2. Browser tests use disposable profiles. Never seed a player's real profile.

```sh
node docs/2048/build.cjs /tmp/GameWePlay-2048.html
node docs/2048/check.cjs /tmp/GameWePlay-2048.html
node docs/2048/compatibility.cjs
node --test tests/web/2048-goals.test.cjs
node tools/bike-audit/diagnostics/saves.cjs restart
npm run lint
npm run typecheck
node --test tests/web/arrow-engine.test.js tests/web/brick-engine.test.js tests/web/climb-engine.test.js tests/web/firebase-peer.test.mjs tests/web/pwa-contract.test.js tests/web/voice-codec.test.mjs
node tests/web/result-screens.test.js
node tests/web/gameplay-interactions.test.js
node tests/web/pwa-browser.test.js
PLAYWRIGHT_CHANNEL=webkit node docs/2048/check.cjs /tmp/GameWePlay-2048.html
```

The configured lint and type checks cover their existing arcade and friends targets. They do not lint the inline game. check.cjs checks the official logo bytes, GameWePlay label, absence of the obsolete name, no storage APIs, button bounds, hit testing, labels, overflow, score and tile fit, goal styles, crown gating, interactive branches and runtime errors. A single 390 × 844 walkthrough per concept checks actions. The full size list is in check.cjs. Narrow devices retain the visible GameWePlay name. The preview uses the real controller icon where space allows.

### Findings, attempts and limitations

- [First review matrix](qa/design1.log) flagged 169 of 960. Causes included a CSS-only brand label in compact layouts, score line-box height, a crowded desktop header, one short tutorial and a vertical-only overlap assertion for side-by-side landscape layouts. Retained the branding and clipping assertions, used a real brand element, corrected sizing and checked actual intersections on both axes against five regions. [Recheck](qa/design2.log) passed all 960 and navigation. Final runs used the refined motion preview.
- Deployed fixture 1 merged into a terminal board. The probe timed out waiting for Keep playing. Game Over was correct. A second fixture with empty slots verified the nonblocking award and Undo. A future results screen should acknowledge the crown on a terminal merge too.
- [Gameplay suite](qa/check7.log) passed the 2048 block then hit the 6,000 ms limit initializing #vx at line 328. [PWA suite](qa/basepwa.log) passed installability then exceeded 30,000 ms waiting for the Quay Ride control at line 96 on the untouched 02c66a6 export. No exposed GPU device was found. That is insufficient to establish the cause. Repeat on a supported accelerated runner and investigate the motorcycle failures separately. Do not edit unrelated games, weaken checks or extend timeouts for this selection.
- The interrupted pre-V4 local draft is excluded. Its earlier PWA attempts on the same Quay action, shared Back tap timeout, auxiliary network friends command failure, WebKit startup failures and compact-screen layout findings do not count as V4 passes. They are preserved in the review archive. No online friend-room tests were added to this scope.
- [WebKit startup](qa/webkit.log) still required libcairo-script-interpreter.so.2, libhidapi-hidraw.so.0 and registered libGLESv2.so.2 after trying the existing local libraries. Use the approved Playwright WebKit runner with its OS dependencies. No validation bypass or new dependencies. Browser file and simulated bridge checks cannot replace an installed Android TEST device or a physical iPhone.
- The file probe checks one mock win report, no duplicate after reload and Undo, the native exit call, legacy restoration and an unrelated score. The restart probe closes a real Chromium profile, reopens it offline under service-worker control, restores scores 4 and 42 in their respective slots and undoes the merge. SAVE-01 remains open. Historical evidence stays in its original register.
- [Performance sample](test-performance.json) from node docs/2048/measure.cjs on the current TEST page used 60 synthetic legal key inputs over 240 animation-frame intervals, all 60 scoring and previous-board checks matched. Average 59.98 callbacks/s, frame p50/p95/p99 16.7/17.2/20.0 ms and input to next animation callback 16.6/17.2/37.6 ms. Synchronous input cost 2.3/3.7/5.5 ms. Load event 3,053.5 ms. The heap changed from 3,133,580 to 2,554,416 bytes, nodes from 351 to 534, layouts rose by 160, style recalculations by 312, long tasks observed 0 and lingering ghost tiles 0. A short run cannot establish leak freedom, hardware rendering or actual presentation latency. The redesign has no performance certification.
- Additional release work after selection includes true save recovery, atomic shared-score review if separately authorized, live preferences and haptics, native reporting, full accessibility and contrast evaluation, rotation, interruption, multi-touch, performance on representative hardware, fresh and updated service-worker profiles, full suite stability, Android CI and owner sign-off. No completion of phases 2048-03 through 2048-15 is implied.
