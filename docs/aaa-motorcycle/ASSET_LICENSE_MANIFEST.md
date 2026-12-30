# Asset and license register

Phase 000 introduced **no game assets or dependencies**. The inherited [machine-readable inventory](../bike-racing/qa/phase-01/assets.json) records runtime files, hashes, model metadata and available technical details. Keep [the game credits](../../web/vx-quay-credits.txt) with the distribution. The register summarizes those records without independently certifying rights.

| Scope | Recorded provenance | Evidence and outstanding review |
| --- | --- | --- |
| V4 Street and AI bike | Adaptation of Three Cylinder Naked Street Bike by Jamie Hamel-Smith, listed as CC BY 4.0 | Credits include source, license link and modifications. Verify source rights and keep attribution for each target. |
| Helmeted rider | Racer Girl by Peter_D, listed as CC BY 4.0 | Inventory describes the imported rig. Confirm modification, animation and retargeting rights before expanding it. |
| Quay buildings | Five credited creators, listed as CC BY 4.0 | Source URLs and names appear in the credits. Preserve attribution and distinguish Quay from the main race. |
| Lighting and materials | Poly Haven maps and probes listed as CC0 1.0 | Verify each source, export and variant against the credits. |
| Other visuals and sound | Forest atlas described as generated, panorama and spectator recording described as project work, synthesized race audio | Provenance and redistribution evidence need review before additional use. |
| Renderer and loader | Existing bundled Three.js and loader notices | Preserve notices and review licenses when changing distribution. |

## Phase 00 · Audit evidence only

No new playable art or dependency. The [decoded geometry record](qa/phase-00/mesh.json) and [TEST comparison](qa/phase-00/test-parity.json) cover the original files. The separate [evidence archive](qa/PHASE_00.md) includes unedited runtime views, encoded clips and the existing credits. It does not contain source GLBs or third-party reference footage. License clearance for new distributions, editable sources and new capture performances remains open.

## 00-H · Super Master v3.0 registration

Apply the [evidence and licensing requirements](super-master-v3/standards/TECHNICAL_STANDARDS.md#evidence-and-licensing) to future asset intake. [L-01](KNOWN_DEFECTS.md) remains open. No assets were acquired, no rights were granted and no tools were installed.

## Intake record for every new or modified asset

Record asset ID, category, phase, provenance URL or author, license name and version, dated evidence, attribution, modifications and rights for source storage, public repository distribution, embedding, offline use, web, iOS and Android. Record animation and likeness permissions where relevant. Include runtime file path and SHA-256, editable source location if allowed, units, axes, LOD triangle counts, texture sets and dimensions, rig mapping, export tool and version, compatibility tests and acceptance status.

Treat unknown rights as unresolved. Keep restricted source and private contracts outside this repository. Link an authorized evidence reference without credentials. Do not purchase, import or redistribute material while required permissions are missing.


## S07 Vela • VELA-01

30 December 2026. Original procedural offline design by Codex for GameWePlay. Owner supplied optional S07_starter.py (SHA-256 dd5727245ef2ef05f2b3b07a0268de3275604b385c421ef2f27c766694301b6c). Adapted helpers and provisional datums for this work. No imported model, texture, likeness or audio. No separate third-party art license asserted. Source work and scoped test checkpoints authorized. Confirm legal rights and any attribution for public redistribution, embedding, web, offline, iOS and Android separately before shipment. No runtime path, maps, skeletal rig, LOD or compatibility claim. Blender 4.3.2 portable, metres. [Design](qa/phase-07/DESIGN.md).

### VELA-01 • source revision 05 • 30 December 2026

Owner-authorized offline source checkpoint on test. [Rebuild code](../../tools/bike-audit/vela/vela.py) and [review evidence](qa/phase-07/results.json). Blender 4.3.2 (32f5fdce0a0a), Cycles CPU, +X forward, +Y left, +Z up. Saved steering, slider, axle, swingarm and rider references. 93,621 base and 467,657 evaluated polygons. 19 distinct local materials, no image textures. No runtime export or runtime LOD. Source and edits retain the provenance above. Usage beyond the authorized work is unconfirmed.

- Local S07-Vela-Phase-07.zip · 77629812 bytes · SHA-256 b728aef6772193e8be6855d0b284c0e9a7d9762c9349a96f5adea0b8420a704e
- S07-Vela.blend · 1,829,271 bytes · SHA-256 f120c6fcabaae7494892744bb22067d8f4bf0bbf3b6c6155f3908c0a7ccdda82
- The review package includes a size and digest inventory. Keep in owner-approved storage. No remote binary retention claimed. No distribution or phase approval.

### VELA-01 · Option 05 · revision 06 · 30 December 2026

Owner-selected reference (SHA-256 eb44f69c4192b951460ad9fed0b995c358deb595f54521b39850e8b048d61887). Original Blender surfaces, light guides and procedural composite weave by Codex for GameWePlay. No reference image bundled or imported. Same source-only permission and rights limits as 07-E. [Geometry and tests](qa/phase-07/OPTION-05.md) · [Hashes](qa/phase-07/option-05.json). Local S07-Vela.blend · 1,718,557 bytes · SHA-256 dcdc9e314e55cbb18a27590f9ab72b5a88d65efbb6b39e319448f2ad53d6fa39. Local S07-Vela-Option05-r06.zip · 85043353 bytes · SHA-256 318ffa85ccb40979e4b0c6a8ff4b4a4364aa123b4f3cfecffc34bd63dd4ed6e9. Binary storage pending. No runtime export, production license, LOD, game acceptance or deployment.

### VELA-01 · Option 05 TEST ride · 30 December 2026

Owner explicitly authorized the derived web and TEST Android ride preview on test. This expands only the isolated source authorization above. GameWePlay procedural mesh and colours, derived from the identified revision 06 using [ride.py](../../tools/bike-audit/vela/ride.py). No new third-party material, external file, likeness or audio. Retain the existing grid, body fallback, scene, rider and associated credits. [Preview limits and checks](qa/phase-07/RIDE.md). No production rights or unrelated phase acceptance inferred.

- web/vx-vela.js · 1,137,437 bytes · SHA-256 c54165a3230520417569f17cdbe4f7619f8fd69837783fddb9c2b5b76428b886

### 07-P · Local Lance study

Original procedural garage, circuit, review accessories, surface treatment and motion study for GameWePlay. The supplied screenshot references provide visual direction only. The [study](qa/phase-07/study/README.md) reads the existing 07-O Lance pack (3dd5ddbf056507eb2d9a4c00c373431eabcea90cfcbbf0d4c1b20a3f67839f52, 94,230 base triangles) and 54-bone rider from e9296f2. See [input hashes](qa/phase-07/study/evidence.json). No new GLB, baked map, engine, music or third-party asset. Metres, Y up, Z forward. Three.js r160. Original renderer notices and [credits](../../web/vx-quay-credits.txt) retained. The rider adapts [Racer Girl by Peter_D](https://sketchfab.com/3d-models/racer-girl-c64ba6f76a804c7f99563bfcef225f06), listed as [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Additional glove weights, contact poses, garment colour and trim shader, first-person cutaway. Internal visual review only. Existing distribution, licensing and hardware questions stand.

### 07-P18 · Lance TEST race

The locked 07-O base and existing rider, lighting and texture licenses remain unchanged. Runtime adaptations of the project's [original study](qa/phase-07/study/README.md) live in web/index.html. They include the instanced workshop, enamel and tyre shaders, animated chain, rotor, screen, mirrors, paint bank and suit trim. The race reuses one frame design and six extra paint finishes. Original reference images and regenerated Blender exports are excluded from distribution. No additional runtime assets, dependencies or changes to third-party attribution. See [measurements](qa/phase-07/07P-road-rider.json) and [TEST report](qa/phase-07/RIDER.md).

### UI-TEST-01 · Moto Apex night and bike editions

GameWePlay original procedural 3D bodywork, shader graphics and night environment in web/index.html. The references informed the design only. No copied images, new external files, purchases, license grants or third-party changes. The locked Lance base in web/vx-vela.js retains SHA-256 `3dd5ddbf056507eb2d9a4c00c373431eabcea90cfcbbf0d4c1b20a3f67839f52` and the existing rights and restrictions above. All additions use the existing local metric coordinates and rig. Runtime Three.js geometry requires no separate export. The generated light backdrop is 2048 × 1024 and the road texture is 1536 × 1536.

| Edition | Added geometry | Additional triangles |
| --- | --- | ---: |
| Lance | Original panels | 0 |
| Strada | Endurance panels and screen | 6,396 |
| Vortex | Stacked aerodynamic fins | 5,488 |
| Marina | Curved intake panels | 3,600 |
| Phantom | Exhaust and blades | 2,500 |

The [test record](qa/full-ui-v3-2/OPENING.md) and [source hashes](qa/full-ui-v3-2/local-results.json) apply to this TEST preview only. No new independent frame, rider or LOD set.


### UI-TEST-02 · Midnight Circuit and race screens

Original GameWePlay runtime geometry for trusses, edge lights, tower façades and roofs, skyline and wet road shading, signal and menu vector paths, rider pose and camera curves. All changes are authored in web/index.html using the existing Three.js and metre-scale coordinate system. No new imported artwork, audio, skeleton, animation clip, redistribution rights, vendor, exported texture set or third-party dependency. Existing Lance, rider and road material attribution and original source holds remain in effect. Reference screenshots are not distributed. See [scope and evidence](qa/full-ui-v3-2/FLOW.md).

### UI-TEST-03 · Blue boost

New GameWePlay shader and procedural geometry in web/index.html. Two coaxial surfaces use 1,008 triangles per outlet at high detail and 432 at low detail. The sockets attach to the existing sprung rig, including two extra Phantom outlets. No new external meshes, textures, dependencies, audio or licensing changes. [Tests and rendering details](qa/full-ui-v3-2/CONTROLS.md).
