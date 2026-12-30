# S07 Vela / 01 • design control

30 December 2026 · offline source study · fictional unbranded race motorcycle. Working name and palette provisional. The first form study will be compared to the finished source pass from the same camera. No imported bike, image or track. The owner authorized isolated 07 work before 06 acceptance. 02-R remains open with both failures, missing archive and three untested Android checks. 03–06 deferred. No 08 work, new game assets in the runtime, engine change, signing change or release.

## Datums before modelling

Use metres, Blender right-handed X forward / Y left / Z up. Rear contact is (0,0,0). Future glTF Y-up basis (X,Z,−Y), apply once to the root and all axes together. All dimensions below in mm except angles. Proposed active geometry at static sag, no rider or deformation.

| Design feature | X | Y | Z / value |
|---|---:|---:|---:|
| Rear axle, tyre R329 × 200 | 0 | 0 | 329 |
| Front axle, tyre R302 × 120 | 1445 | 0 | 302 |
| Swing pivot | 568 | 0 | 446 |
| Steering ground strike | 1545 | 0 | 0 |
| Seat contact | 420 | 0 | 830 |
| Foot contact | 456 | ±230 | 386 |
| Grips | 1055 | ±302 | 873 |
| Ground clearance, sprung components | | | 135 minimum |
| Target bounds, no stand | 2076 long | ≤760 wide | 1150 ±80 high |

Rake 24° from vertical. Trail 100. Column x(z) = 1545 − z tan(24°). Parallel slider x(z) = 1445 + (302 − z) tan(24°). Perpendicular offset = 302 sin(24°) − 100 cos(24°) = 31.480. Front leg spacing 222. Horizontal seat-to-bar run 635, grip rise 43 and lateral offset 302. Visual reference from the side with rider's left on view (nose to image left), front, rear and overhead at one common scale. A double blade nose around a central duct, deep scallops below the tank shoulders, a tapered saddle and a split rising rear with a recessed lamp define the silhouette. Warm vermilion over graphite, porcelain racing inserts and gold fork sleeves. Clay pass under the same lights.

## Frozen source checks • 25 unique cases

Measure evaluated geometry in world space at rest unless stated. Test each item separately. Retain failures and inspect the worst deviations. Require three consecutive complete clean runs after corrections. Supplementary debugging probes and comparisons do not earn passes.

| ID | Requirement |
|---|---|
| G01 | Both tyre minima within ±0.5 mm of zero |
| G02 | Axle spacing derived from tyre bounds 1445 ±0.5 mm |
| G03 | Both outer radii ±0.5 mm |
| G04 | Both axial widths ±0.5 mm |
| G05 | Fork tubes and steering axis 24° ±0.1° from upright |
| G06 | Derived ground trail and perpendicular offset ±0.5 mm |
| G07 | Saddle upper surface at contact 830 ±3 mm |
| G08 | Both peg surfaces 386 ±1 mm |
| G09 | Lowest sprung surface ≥135 mm |
| G10 | Overall length ±5 mm, width and height per table |
| G11 | Grip centres, reach and peg spacing ±1 mm |
| G12 | Symmetric tyre profiles, fork pair and main tank transverse envelope within 0.5 mm |
| G13 | Wheel pivots at mesh centres ±0.5 mm. Turn each through a full revolution in 30° samples. No axial drift or caliper following spin |
| G14 | Steering sweep ±18° every 3°, front compression 0–65 mm by 5 mm along slider. Tyre gap to sprung body ≥5 mm at sampled poses, fender travels with wheel |
| G15 | Rear travel 0–55 mm by 5 mm via swing pivot. Tyre gap to sprung body ≥5 mm at sampled poses. Restore neutral |
| G16 | Grips, seat, lift, pegs, brake, outlet, display within 4 mm of intended surface or documented action centre. Camera at authored sightline |
| G17 | Every evaluated motorcycle mesh closed with paired, oppositely oriented edges and outward volume |
| G18 | No degenerate faces (<1e−12 m²) or duplicate faces/identical world-space meshes |
| G19 | All visible components assigned resolved local materials, no missing libraries or external textures |
| G20 | Reopen saved source in a fresh process, matching inventory, transforms (1e−5 matrix units) and base/evaluated counts. Editable moving assemblies |
| G21 | Full bike in frame at all full-object views, orthos at same scale. Excludes purposeful close crops |
| V01 | Inspect matched study, studio views, clay, wire and three detail crops for clipping, missing surfaces, symmetry and highlights. Record visible defects |
| V02 | Continuous 360°, evenly spaced frames and readable encoded movie or complete ordered sequence |
| V03 | Inspect moving clearances beyond tyre/body tests including controls, brake, linkage and panel contacts throughout range. Unresolved conflicts fail |
| V04 | Originality/provenance, dimensions, rig inventory, commands, source and evidence hashes recoverable |

Physical visual clearance beyond finite samples, independent art review, on-device benchmarks, runtime integration and phase acceptance are separate. Keep full acceptance on hold. The 2–10 M source range is a proposal. Do not inflate topology to reach it. Final UVs, baking, production engineering, LODs, runtime rig and rights clearance for shipment remain future work.
