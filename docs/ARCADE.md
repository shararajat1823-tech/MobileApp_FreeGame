# GameWePlay design and release plan

## Current architecture

The browser and bundled Android games share web/index.html. Kotlin owns the app shell and the existing result bridge. Browser progress uses stable numeric game IDs and per-game local storage. The Pages builder combines an unchanged production checkout with an isolated test path, offline cache and analytics switch. Firebase authenticates room members anonymously. The host controls turns, disconnects and the end of a match. Voice travels over WebRTC with room message fallback.

## Design system

One system, twelve personalities. The shared part lives at the end of web/arcade.css ("Game platform layer"). What belongs to one game lives in that game's block in web/index.html. A rule never names two games.

### Tokens

`play()` writes the game's slug to `<main data-game>`. The palette in arcade.css follows it, so the game, its dialogs, the opening, the result card and the friend room share the same colours. Every palette has a dark and a light version, and every text pair passes 4.5:1.

| Token | Use |
|---|---|
| `--gwp-bg`, `--gwp-glow` | page background and the soft light at the top |
| `--gwp-surface`, `--gwp-raised` | panels, and keys or tiles on a panel |
| `--gwp-ink`, `--gwp-muted` | text and secondary text |
| `--gwp-accent`, `--gwp-on`, `--gwp-deep` | main button: face, text and lower edge |
| `--gwp-text` | the accent as text or icon colour |
| `--gwp-good`, `--gwp-bad`, `--gwp-gold` | outcome colours, always with an icon or words |
| `--gwp-line`, `--gwp-edge`, `--gwp-shade`, `--gwp-focus` | borders, top light, shadow, focus ring |

Boards and pieces may use fixed colours of their own, because they are the game's artwork. Everything around the board uses tokens. Canvas code reads tokens with `getComputedStyle(main)` and redraws on the `gwp-theme` event.

### Screen frame

```html
<div id="…" class="gwp-game"><section class="gwp-shell gwp-wide">
 header  gameHead(title, headButton(class, icon, label) …)
 <div class="gwp-stats">statTile(class, icon, label, value) …</div>
 <div class="gwp-stage">board <div class="gwp-toast msg" aria-live="polite">…</div></div>
 <div class="gwp-controls"><div class="gwp-row">.gwp-btn …</div><button class="gwp-btn primary">…</button></div>
</section></div>
```

- The stage takes the space that is left. Size the board with container units, `min(100cqw, 100cqh * columns / rows)`, never with a guess at the height of the rest of the page.
- `gwp-wide` puts the board beside the controls on computers and on phones held sideways.
- One main button per screen. Settings that are changed rarely go into a `gwp-sheet` dialog.
- Icons come from `boardIcon(id)` / `gwpIcon(id)`. No emoji in controls.
- Type is Nunito in weights 600, 800 and 900. Nothing below 12px. Touch targets are at least 44px.

### Motion

- The opening plays once when a game is opened, never between rounds.
- Animate `transform` and `opacity`. A dialog that contains the fixed Back button may only fade: a transform moves the button.
- Feedback takes 100 to 300 ms, a celebration under 1.5 s, and input is never blocked by decoration.
- With reduced motion, everything ends in its final state at once.

### End of a game

Every game ends in `showGameResult({game, title, stats, primary, onPrimary, won, badge, note, stars, extra, art})`. Don't build another result dialog.

### Theme and sound

`gwpPrefs` (first script of the page) holds one theme and one sound choice for the hub and all games: `theme()`, `setTheme()`, `toggleTheme()`, `muted(own)`, `setMuted()`. A game's older sound setting counts until the player uses any sound button.

### Hub and profile

- Everything on the hub comes from this browser: saved matches, the profile and the records. No row shows a game twice.
- The profile (`gwp.player.v1`) also holds the day streak (`playDay`, `days`, `bestDays`), each game's winning run (`rounds[i].run`, `.best`) and the score of a result. Older profiles start at 0. New fields must be added to `read()`, which drops unknown ones.

### Friend rooms

New messages are ignored by older pages, so both versions can share a room:

- `{t:'set', ready}` from a guest, and `ready` and `away` lists in the host's `lobby` message. The host may always start.
- Away means that nothing was heard from a page for 12 seconds. It is not a separate message.
- A guest's seat is kept in `sessionStorage` (`gwp.room`) for this tab. A reloaded page joins with round 0, and the host answers with `back` and the `steps` of the match. The game replays them at once: while `net.replaying()` is true it skips waits, animations and sounds.
- `pause` says who is missing and how long the room still waits, `votes` says who hasn't asked for a rematch.
- `reject` has a reason: `full`, `started` or `moved` (the same seat was opened in another tab).

## Release order

1. Capture the original hub at phone, tablet and desktop sizes. Check game order, installation, deep links and room transport.
2. Build shared navigation, artwork, theme controls, search, filters and player progress. Exercise real interactions at the same sizes.
3. Refine game surfaces and private rooms while preserving IDs, protocol, saves and Android result callbacks. Exercise offline activation and gameplay regressions.
4. Publish only to test after validation, verify Pages source revisions and Android CI. Compare captures against the baseline.
5. Account-level features require a backend with identity, access controls, consent for presence and validated match submissions. Keep room standings scoped to participants and browser statistics explicitly local until those services exist.
