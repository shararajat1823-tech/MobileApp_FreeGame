# Instructions for coding agents

Read CLAUDE.md before changing anything. Its rules apply to every agent, not only Claude.
The main ones:

- Test first, then live. Base every branch on `test` and open pull requests into `test`,
  never into `claude/gracious-pasteur-veq1g5` (the live branch). `test` publishes
  https://gameweplay.com/test/ and the GameWePlay TEST app. Changes reach
  https://gameweplay.com only after the owner has checked them there and deployed them.
- The app is called GameWePlay. Internal names that still say miniplay must stay as they are
  (see "The app's name" in CLAUDE.md): renaming them breaks app updates or wipes saved progress.
- Never replace or delete the app's signing key (`app/signing/`, see "The signing key" in
  CLAUDE.md): an APK signed with another key can't update the installed app.
- For now players are sent to the web app, not the APK: don't add APK download links to the
  website (see "For now, players get the web app, not the APK" in CLAUDE.md).
- The Android app shows the website's games. A game's UI and logic live only in
  `web/index.html`; never restyle a game in Kotlin.

## AAA motorcycle work and account handoff

For Moto Apex, Velocity X or the AAA motorcycle project, follow the rules above and
read [PROJECT_MEMORY.md](docs/aaa-motorcycle/PROJECT_MEMORY.md) before editing.
Verify the repository and the latest remote `test`, then read the current task,
live checkpoint and handover at that revision. Follow the checkpoint procedure
in project memory after each recoverable subtask and before changing accounts.
Keep edits and checkpoints on the existing `test` branch. Never overwrite another
session's work. If the remote moved, preserve local changes and reconcile with the
owner before publishing. Never infer phase approval from a roadmap entry.
