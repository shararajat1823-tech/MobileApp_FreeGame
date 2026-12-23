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
  loads (`ludo-dice.wav`, `ninja.png`) into the APK on every build. If the page starts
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
- the app's package ID `com.miniplay.app` (and `com.miniplay.app.test`): a new ID is a different
  app, so phones couldn't update and players would lose their stats;
- saved progress: `localStorage.miniPlay`, the `miniplay.*` keys, the app's `miniplay.db`
  database and `miniplay_prefs` settings;
- the page↔app bridge `window.MiniPlayApp`, the `-Pminiplay.channel` build flag, and code names
  such as `MiniPlayTheme`, `MiniPlayCard` and `MiniPlayDatabase`.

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

- `web/voice.js` adds hold-to-talk voice to friend rooms (Ludo, Snakes & Ladders). Friends talk
  directly over WebRTC (Google's free STUN server). If a direct link fails, a walkie-talkie backup
  sends compressed audio in the room's Firebase messages, limited per player per game.
- All voice traffic is `{t:'v'}` room messages, handled in `web/friends.js` before the game
  protocol. Older pages ignore them, and the Firebase rules need no change (each message is a
  string of at most 4096 characters).
- Tests: `node --test tests/web/voice-codec.test.mjs` and `node tests/web/voice-browser.test.cjs`
  (fake microphones and the in-memory Firebase in `tests/web/support/fake-firebase.cjs`).
