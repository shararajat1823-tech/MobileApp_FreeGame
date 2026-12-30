# Screen journey and state contracts
Proposed navigation, reconcile with real route/state inventory before edits. Each arrow requires a test and a valid return path.

```text
GameWePlay entry -> Moto Apex opening -> Main menu
  -> Mode / difficulty -> Garage / bike -> Rider / gear -> Track / conditions
  -> Race summary -> Loading -> Grid / countdown -> Active race
  Active race <-> Pause / settings
  Active race -> Crash / recovery -> Active race
  Active race -> Finish -> Results / podium -> Replay -> Results
  Results -> Retry / rematch -> Loading
  Results -> Garage / main menu -> Exit to GameWePlay
  Any load failure -> Error / Retry / Back -> last safe screen
  Multiplayer -> room/ready -> race -> results/rematch or disconnect/reconnect
```

Not a requirement to introduce new modes, routes, economy or replay tools where absent. If an existing flow differs, preserve its behavior and document the proposed transition before implementation. Use existing state owners, route hashes, IDs, bridge events and race lifecycle. Do not duplicate state machine or persist ephemeral UI state as game progression. UI observes authoritative state; only existing commands modify it. Use single event submission for result and exit; avoid duplicate listeners and held input. On back/cancel/restart, release input, cancel pending requests and dispose only owned resources. Persist selection and settings with existing storage conventions; keep SAVE-01 and cross-tab risks tracked.

| Shared state | Required UI |
|---|---|
| First visit | Clear entry and supported default selection |
| Returning | Valid saved choice, recover if unavailable |
| Loading | Real progress or indeterminate, cancel/retry |
| Offline | Available cached content, honest online-only labels |
| Missing asset | Retry or existing stock fallback, no blank scene |
| Context lost | Accessible recovery/back, preserve valid saves |
| Disabled/unavailable | Reason, not fake interactive controls |
| Pause/modal | Focus return, input release, correct clock ownership |
| Crash | Non-obstructing real recovery state indication |
| Finish | Exactly one result event; no duplicate rewards |
| Multiplayer reconnect | Existing room state and explicit exit |
| Native back/background | Correct app lifecycle/bridge, no stuck throttle |
| Reduced motion | Skip decorative sweeps without changing race state |

Prototype-only concept UI may show future screens with obvious labels; do not ship fictitious data or dead buttons. Formal acceptance requires real working screens in actual staged game.
