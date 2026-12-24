# GameWePlay

## Rule: the Android app and the website must always look the same

The owner wants every game in the Android app to look and play exactly like the website
(https://gameweplay.com). Keep it that way on every change.

- `web/index.html` is the single source of truth for every game's UI and logic.
- The Android app does not have its own game UIs. Each `*Descriptor.Screen` in
  `app/src/main/java/com/miniplay/app/games/` shows `WebGameScreen(slug, onExit)`
  (`core/web/WebGameScreen.kt`). That screen runs the bundled web game offline in a WebView,
  from `file:///android_asset/web/index.html#<slug>`.
- The `copyWebGames` task in `app/build.gradle.kts` copies `web/index.html` and the files it
  loads (`ludo-dice.wav`, `ninja.webp`, `ludo-win-*.webp`) into the APK on every build. If the page starts
  loading another local file, add it to that list.
- So a UI change is made once, in `web/index.html`, and ships to both the website (GitHub
  Pages) and the next APK (Android CI). Never restyle a game only in Kotlin.
- A new game must be added to the web page first (`games` array and `gameSlugs`), then get
  a descriptor that calls `WebGameScreen` with its slug, and an entry in `WebGameIds`
  (same order as the web `games` array).

### App bridge (`window.MiniPlayApp`)

The page detects the app with `inApp()` and uses:
- `MiniPlayApp.exit()`: `home()` returns to the app's home screen instead of the web hub.
- `MiniPlayApp.share(text)`: the Android share sheet.
- `MiniPlayApp.result(json)` through `appResult({score, won, diff, ms})`: called once when
  a game ends, so the app's stats and achievements update. `diff` is 0/1/2 for
  easy/normal/hard. Call it from every new game's end-of-game code.

On the website `window.MiniPlayApp` does not exist and all of this is skipped.

## The app's name

The website and the Android app are both called GameWePlay (the app used to be called MiniPlay).
Show only "GameWePlay" to players. Some internal names still say miniplay, and they must stay as
they are:
- the app IDs: the live APK is `com.miniplay.app.debug` and the test APK `com.miniplay.app.test`
  (both from `applicationId = "com.miniplay.app"`). A new ID is a different app, so phones
  couldn't update and players would lose their stats;
- saved progress: `localStorage.miniPlay`, the `miniplay.*` keys, the app's `miniplay.db`
  database and `miniplay_prefs` settings;
- the page↔app bridge `window.MiniPlayApp`, the `-Pminiplay.channel` build flag, and code names
  such as `MiniPlayTheme`, `MiniPlayCard` and `MiniPlayDatabase`.

## The signing key

Every APK published from the live and test branches is signed with one fixed GameWePlay key, so
a new build installs over the old one and players keep their progress.
- The key is in the repo, encrypted: `app/signing/gameweplay.p12.enc`. CI unlocks it with the
  `GWP_SIGNING_PASSWORD` repository secret (the owner keeps a copy of the password) and
  `app/build.gradle.kts` signs with it.
- `android.yml` checks each APK's certificate (`GWP_CERT_SHA256`) before publishing, and a live
  or test build without the key fails instead of publishing.
- Never replace, re-encrypt or delete the key, and never publish an APK signed with another key:
  phones would refuse the update until players uninstall, which wipes their progress.
- Local builds and other branches use the normal debug key.

## For now, players get the web app, not the APK

The owner wants players to use the web app for now: the website installed with "Install app"
(Android, computers) or "Add to Home Screen" (iPhone). It works offline and updates itself.
- The website doesn't link to the APK. Don't add APK download links for players.
- Until 1 April 2027, `web/pwa.js` asks Android visitors to uninstall the downloaded app and
  install the web app. It names the old app MiniPlay on purpose, so players can find it.
- The APKs still build and publish as before. The APK links in the table below are for the owner.

## Rule: every change goes to the test site first

| Branch | Website | Android app |
|---|---|---|
| `test` | https://gameweplay.com/test/ | GameWePlay TEST: https://github.com/shararajat1823-tech/MobileApp_FreeGame/releases/download/test-debug/GameWePlay-TEST.apk |
| `claude/gracious-pasteur-veq1g5` (live, default) | https://gameweplay.com | GameWePlay: https://github.com/shararajat1823-tech/MobileApp_FreeGame/releases/download/latest-debug/app-debug.apk |

- Commit changes to `test` (or open pull requests into `test`), even when a session says to
  develop on the live branch. A push to `test` updates the test site and the test APK in a
  few minutes.
- Push to the live branch only when the owner has checked the test site and says to deploy:
  merge `test` into it and push. The owner can also run "Deploy test to live" in the Actions
  tab. Either way gameweplay.com and the live APK are published.
- Exception: changes to `.github/workflows/` or `tools/build-site.mjs` decide how both sites
  are built. Make them on the live branch, then merge it into `test`. ("Deploy test to live"
  can't push workflow changes.)
- `pages.yml` runs `tools/build-site.mjs`, which puts both branches in one GitHub Pages
  deploy. The /test/ copy is hidden from Google (noindex), has Google Analytics off, shows a
  TEST badge and keeps its links inside /test/. It shares the browser's saved progress with
  the live site (same domain).
- The test APK is its own app (`com.miniplay.app.test`, named "GameWePlay TEST"), built with
  `-Pminiplay.channel=test`, so it installs next to the live app.

## Voice chat in Play with friends (website only)

- `web/voice.js` adds tap-to-talk voice to friend rooms (Ludo, Snakes & Ladders): one tap starts talking,
  the next tap stops, and it stops by itself after 2 minutes (`TALK_MS`). Friends talk
  directly over WebRTC (Google's free STUN server). If a direct link fails, a walkie-talkie backup
  sends compressed audio in the room's Firebase messages, limited per player per game.
- All voice traffic is `{t:'v'}` room messages, handled in `web/friends.js` before the game
  protocol. Older pages ignore them, and the Firebase rules need no change (each message is a
  string of at most 4096 characters).
- Tests: `node --test tests/web/voice-codec.test.mjs` and `node tests/web/voice-browser.test.cjs`
  (fake microphones and the in-memory Firebase in `tests/web/support/fake-firebase.cjs`).

## Turn clock, friends leaving and the end of a match (Ludo, Snakes & Ladders)

- Each turn has 30 seconds (`turnTime` in `web/index.html`, shared by both games), then the turn
  passes to the next player. Ludo gives 30 seconds to roll and 30 more to choose a pawn, and a
  ring around the player's face counts down. In Snakes & Ladders a line around the player's card
  counts down. The last 10 seconds show in red. The pause and help sheets stop the clock; in a
  friend room it stops while a player reconnects. The Computer has no clock.
- In a friend room only the host's clock passes a turn: `net.pass()` in `web/friends.js` sends a
  step with the value `net.PASS` (-1), so every board passes the same turn. Guests can't send it.
- A friend who leaves a room during a game (Leave game, or no connection for 75 seconds) is
  dropped: the host sends a step with the value -2-seat, every board calls the game's
  `net.onleave(seat)` at that step, and the game goes on without them. Their card says Left,
  their pawns leave the board and their turns are skipped. A rematch is played by the friends
  still in the room. If the host leaves, the room closes for everyone, as the host's page runs it.
- A Ludo match ends when only one player is still racing. That player takes the last place.
  When only one player is left in a room, they win and the room closes.
- Every dice game shows the die first with the player's name under it, and the die takes the
  colour of the player whose turn it is. In Ludo Pass & play the die sits beside the name of the
  player whose turn it is instead.
- Test: `node tests/web/room-turns-browser.test.cjs` (the in-memory Firebase, with a 3 second
  clock and a 4 second wait for a lost friend). The CI checks of the clocks and the ending are in
  `tests/web/gameplay-interactions.test.js`.
