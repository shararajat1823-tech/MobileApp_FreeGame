# MiniPlay / GameWePlay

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
