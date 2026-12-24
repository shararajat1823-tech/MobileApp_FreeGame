# GameWePlay design and release plan

## Current architecture

The browser and bundled Android games share web/index.html. Kotlin owns the app shell and the existing result bridge. Browser progress uses stable numeric game IDs and per-game local storage. The Pages builder combines an unchanged production checkout with an isolated test path, offline cache and analytics switch. Firebase authenticates room members anonymously. The host controls turns, disconnects and the end of a match. Voice travels over WebRTC with room message fallback.

## Design system

Use the bundled Nunito family for round display type, system UI for compact text, tabular numerals for scores, a four-pixel spacing scale, 44px touch targets, rounded indigo surfaces and mint actions. Give artwork a quiet edge for text. Limit motion to short transitions on opacity and transforms. Honor reduced motion. Keep game boards independent of hub layout.

## Release order

1. Capture the original hub at phone, tablet and desktop sizes. Check game order, installation, deep links and room transport.
2. Build shared navigation, artwork, theme controls, search, filters and player progress. Exercise real interactions at the same sizes.
3. Refine game surfaces and private rooms while preserving IDs, protocol, saves and Android result callbacks. Exercise offline activation and gameplay regressions.
4. Publish only to test after validation, verify Pages source revisions and Android CI. Compare captures against the baseline.
5. Account-level features require a backend with identity, access controls, consent for presence and validated match submissions. Keep room standings scoped to participants and browser statistics explicitly local until those services exist.
