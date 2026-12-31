# GameWePlay 2048 · V4 design review

## 2048-01 · Audit

The owner requested a complete redesign, then specified five HTML concepts and a personal design selection before changing the game. This directory is separate from the shipped web bundle. Selection is pending. No development beyond 2048-02 is authorized yet.

| Reference | Verified value |
| --- | --- |
| Source and initial remote test head | [02c66a629e6734f76753236a66cb3c09fe958d7d](https://github.com/shararajat1823-tech/MobileApp_FreeGame/commit/02c66a629e6734f76753236a66cb3c09fe958d7d) |
| [TEST](https://gameweplay.com/test/#2048) on 31 December 2026 UTC | test-ab80937dee272b66b9a856d47dcdb2b631217dd7-7be03b7 |
| Production service worker | 7be03b749a71b583e05019fb57f2e7beb0f2406a |
| Prior CI on that TEST product | [Test website](https://github.com/shararajat1823-tech/MobileApp_FreeGame/actions/runs/52857366487) and [Android CI](https://github.com/shararajat1823-tech/MobileApp_FreeGame/actions/runs/52857366545) both succeeded |
| Game and configuration | web/index.html, web/2048/index.html, web/arcade.css and web/pwa.js. Game index 2 and hash #2048. No production, website, application, workflow or motorcycle edits. |

### Source recovery

Read AGENTS.md, CLAUDE.md and docs/ARCADE.md. Reviewed the supplied instructions, repository history, current CSS and JavaScript, browser tests and Android shell. [PR 26](https://github.com/shararajat1823-tech/MobileApp_FreeGame/pull/26) introduced the selected blue and lavender appearance, crown progression, fast moves and legacy saves. Its commits include 0ef32ed, 353f2b5 and 9fa177f. [PR 27](https://github.com/shararajat1823-tech/MobileApp_FreeGame/pull/27) removed five later brown overrides in 8e9e7c2 and checked the final cascade. Neither PR returned discussion comments. No later matching 2048 rule or helper changes were found between 5b04060 and the audit head. Earlier private prompts and visual references outside these sources were unavailable. The active light home page uses sky blue, dark ink, purple accents and a yellow Play action.

The official Option F controller asset, web/icons/icon-192.png from a81d518, hashes to 2fadaa6aa33526cf86ad390d5285e05535242af20fde0e67f4109fc4e5f61722. Use its actual pixels. The APK copy list includes the Nunito fonts but does not explicitly list this icon. For later implementation verify the icon in the file bundle or embed the existing asset in the game. Avoid changing application IDs, signing or delivery. The separate Android migration notice in the shared website is outside 2048 scope.

### What must survive selection

- Reuse gwp2048Move, gwp2048Hint, gwp2048Milestone and gwp2048Progress. Four directions, one merge per tile, one spawn per valid input, the existing 9 in 10 chance of 2 and 1 in 10 chance of 4. The highest tile drives seven tiers beginning at 2,048. Legendary continues above 131,072. A win does not lock input.
- Retain the game route, WebGameScreen, window.MiniPlayApp.result and exit, com.miniplay.app.test, com.miniplay.app.debug, signing and the existing result latch. Keep miniplay.2048.v1 with cells, score, prev, muted, vibration and reported. The best score lives at miniPlay[2]. Test with disposable profiles only. TEST and production can share an origin.
- SAVE-01 remains open in the motorcycle register. A historical 499 ms Reaction record was lost. Today's 2048 save reads the latest shared map and writes it back with the higher score. Sequential retention of slot 7 in this capture does not establish cross-tab atomicity. No shared persistence change is authorized.
- Preserve reduced motion, Back, Hint, Undo after reload and the full suite assertions. The existing game initializes immediately, plays a skippable opening on a resume, uses one crown silhouette with different finishes and has compact single-row statistics. It lacks a branded continue choice, a separate result summary and a dedicated best-score celebration. Blindly starting after a malformed save can overwrite it. A winning move with no remaining moves opens Game Over before the normal crown note. The result should retain the achieved milestone.

### Deployment observations

[Raw measurements](baseline.json) came from a fresh Playwright Chromium 145.0.7632.6 profile at the actual TEST URL, with service workers blocked to read the deployed page directly. The 390 × 844 board interior measured 350 × 423.1875 CSS pixels. The frame was #C9DDF4, slots #BCD3EC, text #192B54 and Next Goal lavender. At a seeded 18,720 score, two 1,024 tiles merged into 2,048 for 20,768. The browser exposed timelines of 72 ms, 120 ms and 80 ms. Synchronous input processing took 9.9 ms and the next animation frame callback arrived after 10.8 ms on one sample. These are not physical display latency, FPS or percentile claims. The first fixture reached Game Over immediately and timed out looking for Keep playing. A second fixture left space and allowed continuation. Preserve both observations.

### Recovery

Fetch origin test and confirm the head with git rev-parse HEAD origin/test. Inspect git log -1 -- docs/2048 and git diff --name-only 02c66a6..HEAD. Only this directory belongs to this review. Do not import the earlier unapproved local draft or update motorcycle memory. If the remote changes while writing, stop before pushing and reconcile. A documentation-only rollback should revert just these review commits with a new forward commit on test. Do not reset a branch. There is no game release to reverse.
