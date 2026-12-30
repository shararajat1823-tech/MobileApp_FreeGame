# Proposed premium design system
Creative direction: original Moto Apex race studio; dark graphite surfaces, neutral warm garage and high-fidelity 3D backgrounds, crisp off-white text, restrained red-orange accent that complements Lance. Use actual approved assets, not imitation of a licensed game UI. Provide two alternatives (cool titanium/ice and warm graphite/amber) during UI-A. Owner chooses one; lock with versioned screenshots and token file. All colors below are proposals to test against actual backgrounds; adjust to meet contrast.

| Token | Initial suggestion | Use |
|---|---|---|
| canvas | #0B1017 | Behind 3D scene / fallback |
| panel | #151D29 | Menus, dialogs |
| text | #F5F7FA | Main labels |
| muted | #A9B4C3 | Supporting labels |
| accent | #FF784B | Primary action, selected indicator |
| on-accent | #0B1017 | Primary button text |
| border | #344052 | Dividers and outlines |
| success / warning / danger | #76D6A2 / #FFCF70 / #FF8585 | Status with text/icon; not color alone |

Use system or licensed font family, tabular numbers for speed/gear/time; proposed scale 12–14 small, 16 body, 20–24 section, 28–40 hero on responsive layouts. Prefer 4/8/12/16/24/32 spacing, moderate 8–16 px radii, minimal blur and restrained gradients. Avoid heavy glass layers over dynamic scenes. Real bike/rider/track fill main canvas, not a dashboard of giant cards. One dominant action on each screen, secondary actions visually quiet. Keep 2D navigation responsive even while 3D loads.

Desktop showroom: central 3D motorcycle, slim edge navigation and side details, compact bottom livery/Play controls. Phone portrait: full-width scene above compact contextual bottom sheet, no oversized title obscuring model. Landscape gameplay: unobstructed horizon and rider, speed/gear/lap at edges, touch zones separated, boost and brake distinguishable. Portrait gameplay if supported: layout adapts without artificially zooming/cropping bike. Results: strong placement and actual time; compact actions, visual podium background. Do not force portrait or landscape if existing supported behavior differs without approval.

Motion: proposed 120–200 ms interaction feedback, 200–350 ms screen transitions; reduced motion bypasses camera sweeps and decorative animation. No artificial loading delays or cinematic that changes physics/race clock. Use real asset load progress where available; otherwise indeterminate text. Audio respects user setting and playback permission. All actions have default/hover/focus/pressed/disabled/loading/error states. Use semantic HTML, accessible names and keyboard focus; aim WCAG 2.2 AA for menus and readable HUD (4.5:1 normal text, 3:1 large text and non-text essential controls), 44×44 CSS px touch targets where feasible, safe-area env variables, text zoom, visible focus and reduced motion. Validate, not claim, conformance. No global style resets or new frameworks without authorization.

Use scoped tokens and components under the existing Moto Apex root; discover exact selectors from source. Existing web/index.html rule, web/arcade.css boundary, #velocity-x, offline bundle, Android bridge and signing are protected. Do not change other games. Actual game-rendered stills, video and source hashes are needed for approval; concept mockups are only design references.
