# UI-TEST-03 · Steering and blue boost

The owner requested optional automatic turning, off by default, blue exhaust fire and a much stronger speed increase. Publish the verified preview directly to the existing test branch and check the public TEST game. Wait for the owner afterwards.

## Baseline and checks

Start at aed386da95b3f39ab26c9ea5467c5537398f1d1d. The main race uses automatic track-relative steering even on manual throttle. Steering changes lane, bike yaw comes from the road, and lean includes curvature without input. The separate Quay ride has a similar lane model. Nitro has a 6 m/s² contribution before traction limits, a 4 m/s² extra force budget, an 8 m/s threshold and an 81 m/s cap. A brief touch can end before power has built up. Check acceleration against the same bike, circuit and elapsed race time with and without boost. Measure actual speed and inspect rendered exhaust during the burst and after braking.

Verify fresh and pre-existing profiles default to manual steering. Check straight travel without input through a bend, both direction inputs, returning to assisted steering, saved selection on reload, independent auto gas and auto braking, AI, private rooms, collision and replay. Preserve the existing assisted-mode regression assertions and add coverage for the manual default. Inspect phone and landscape pause layouts. Check player, bike variants, keyboard, touch and brake interruption. Record the deployment separately. Existing phase holds remain in force.
