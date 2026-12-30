# Live checkpoint

Phase: 07
Checkpoint: 07-P3
State: 07-P · NOT READY · controlled rider repair
Next action: Repair the glove deformation and lift transition, remeasure the entire run and review the matched film.
Last confirmed remote SHA: a6789a9663f2897ce2feade446c8e951af8ae3a3

**07-P3** · All 30 local digit rotations exercised. Riding palm p95 under 6.50 mm on each side. Remount transition and strain failed review. [07-P brief](phases/phase-07-P.md) · [QA and reproduction](qa/phase-07/RIDER.md) · [07-O](qa/phase-07/LANCE.md). Keep Lance, 00-R1, 02-R and the zero-failure rule. No previous gate accepted, Phase 08 or production work. Only TEST may receive a candidate after the mandated checks.

The 54-joint rig had 30 digit chains with no driven local rotations. The wrist was solved to a fixed offset and fixed pitch. Mixed palm and fingertip weights complicate flexion. The candidate rotates in the steering frame, including wrist roll, distinct closure limits, thumb opposition, brake and shift cover, release and regrip. It reuses the original skeleton. See [attempts and ranges](qa/phase-07/07P-gloves.json) and [candidate](qa/phase-07/candidate-07P.json). H1 clipped 15 mm into the grip. H2–H6 explored angle, offset and opposition. H7a adjusted the weighting ramp. A first isolated menu shot hid the rider. Use the race after 520 ticks. Two unversioned baseline harness starts failed the Git check, then the baseline ran against the isolated e9296f2 checkout.

Run `node tools/bike-audit/vela/motion.cjs OUT full --contact` for the unmodified baseline and `node tools/bike-audit/vela/motion.cjs OUT full --articulated` for the isolated patch. Existing defaults retain the static check. contact.cjs projects actual glove vertices in the steering frame against the finite rubber and polyline control geometry. ID 5597 and 7650 track the same two surface points to the upper rubber throughout, independent of wrist targeting. Riding p95 fell from 50.15 and 52.42 mm to 5.55 and 6.50. All 8,570 ticks read 30 local rotations relative to bind. No missing road vertices. H7a shows 1.466 rad across the start of mounting and increased peak near-wrist edge strain. The previous cross-bar transfer needs actual contact checks. No motion sign-off. Source .blend and Blender 4.3.2 not found on this host. Original 07-O exports preserved. Modified eight memory files, this report, two JSON records and two QA scripts. No web publication.

The path-specific commit log on origin/test identifies this checkpoint. The receipt may trail an active repair.
