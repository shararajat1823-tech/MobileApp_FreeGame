# Live checkpoint

Phase: 07
Checkpoint: 07-P5
State: 07-P · NOT READY · controlled rider repair
Next action: Verify the new local runs, film and performance. Resolve the remaining contact, posture and release checks before publication.
Last confirmed remote SHA: c6638dcd982abcca35ed49fff4251ada9ddbc33c

**07-P5** · Rise support tightened after reviewing the footage. All 8,570 road samples meet the peak limit. Three new runs started on H20. [07-P brief](phases/phase-07-P.md) · [QA and reproduction](qa/phase-07/RIDER.md) · [07-O](qa/phase-07/LANCE.md). Keep Lance, 00-R1, 02-R and the zero-failure rule. No previous gate accepted, Phase 08 or production work. Only TEST may receive a candidate after the mandated checks.

H15 passed 19 local commands including 1,440 handling rows but the film showed loss of support during the rise. H16 counter-rotated the sole, exposing a 25.14 mm toe sweep. H17–18 calibrated the sole envelope during the transition. H19 moved the pelvis laterally to improve the early bar reach but inverted the knee by 2.83 rad. Removed that translation. H20 retains gaze blending into the reach and limits the largest measured joint step to 0.489 rad. Across six fixtures the highest minimum surface during Ground recovery fell from over 110 mm in H15 to 10.33 mm or less. All settling endpoints within 5.1 mm. A rear-impact bounce still opens a brief gap. [Measured attempts including preflight](qa/phase-07/07P-support.json). H15 does not count toward the final streak.

Run motion.cjs as in P3, then `node tools/bike-audit/vela/contact.test.cjs OUT` for finite coverage, inherited ground and palm checks and the six working hands through return. Run `node tools/bike-audit/vela/overlap.cjs OUT` independently in both arms on the full motion folder. This script uses the bundled Three.js and the same 30 assemblies. Counts noncoplanar edge/face crossings. Original range reproduced 1,647–1,742 mounted pairs vs H20 at 1,122–1,536. Contact is improved but residual overlaps remain. No Blender regeneration attempted. No asset, license or gameplay rule changes. Modified the [inert web candidate](qa/phase-07/candidate-07P.json), eight memory records, this report, support JSON and two audit scripts only. No web path in this checkpoint.

The path-specific commit log on origin/test identifies this checkpoint. The receipt may trail an active repair.
