# Instructions for coding agents

Read CLAUDE.md before changing anything. Its rules apply to every agent, not only Claude.
The main ones:

- Test first, then live. Base every branch on `test` and open pull requests into `test`,
  never into `claude/gracious-pasteur-veq1g5` (the live branch). `test` publishes
  https://gameweplay.com/test/ and the MiniPlay TEST app. Changes reach
  https://gameweplay.com only after the owner has checked them there and deployed them.
- The Android app shows the website's games. A game's UI and logic live only in
  `web/index.html`; never restyle a game in Kotlin.
