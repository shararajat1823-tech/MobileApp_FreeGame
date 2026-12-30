# Lance · offline visual review

The owner requested the clarity, detail and movement suggested by the uploaded garage and track images. Those stills supply visual direction only. The scene keeps the selected 07-O Lance and reconstructs the isolated H40 rider for this study. No imported reference imagery, commercial branding, live account, room, source model substitution or new dependency. The script files in this directory serve QA only. They are not loaded by the game.

## Recover

Use a full verified test checkout. Run the following from the repository root with Git and Node available. Choose a new folder outside the checkout for each build.

```sh
study=docs/aaa-motorcycle/qa/phase-07/study
node "$study/restore.cjs" ../Lance-Studio
```

Open Studio.html inside that new folder in a browser supporting WebGL 2 and gzip DecompressionStream. Leave the credits and scripts together. The helper reads e9296f2, applies the inert rider diff to a temporary copy of index.html, verifies its complete SHA-256, and extracts the renderer helpers and rig. No game startup or checkout edit. See [the instructions and credits](Notes.txt), [media hashes and checks](evidence.json) and [the rider gate](../RIDER.md).

## Verify and capture

Node 24, locally available Playwright 1.62.1, Chrome 159 on macOS 26.6, M5. For the optional movie, use an empty external destination and a local ffmpeg with H.264. These scripts never install packages or connect to a game.

```sh
node "$study/review.test.cjs" ../Lance-Studio
node "$study/showcase.cjs" ../Lance-Studio ../Lance-frames
ffmpeg -framerate 30 -i ../Lance-frames/%04d.jpg -an -c:v libx264 -threads 5 -preset fast -pix_fmt yuv420p -crf 16 -movflags +faststart ../Lance-Motion.mp4
```

The seven shots cover an orbit, brakes, chain, front and rear running views, cockpit and night. This is a silent scripted camera study. The 690 frames at 1920 × 1080 are evaluated at known timestamps for 23 seconds of playback. The real matched before/after rider films and racing diagnostics are tracked separately. The 4K captures used a 3840 × 2160 viewport with device scale 1, Studio.html#capture and the 3D canvas directly. Recreate the six stills in order with review.set for the following inputs. Call document.getElementById('screen').toDataURL('image/png') after each update. Browser, GPU and driver differences may affect pixels.

```json
{
  "Garage": {},
  "Day": {
    "mode": 1,
    "time": 2.58
  },
  "Night": {
    "mode": 2,
    "angle": 0,
    "paint": 2,
    "time": 5.4
  },
  "Cockpit": {
    "mode": 1,
    "angle": 5,
    "paint": 4,
    "time": 4.3
  },
  "Wheel": {
    "mode": 0,
    "angle": 3,
    "paint": 0
  },
  "Chain": {
    "angle": 4,
    "paint": 2
  }
}
```

## Review scope

The warm garage uses instanced tools, tyre racks and cabinets. The pit straight, fencing, crowd and trackside architecture are procedural. Bodywork and glass use a studio lighting probe. Grooves, rotor scoring, projector lenses, mirror stalks, stand, glove accents and a moving 114-link chain are local additions. A reflected camera supplies a reduced-resolution ground reflection and two rear cameras feed the cockpit. All three bikes share the Lance source. The original rig solves hands, lean and tuck. The speed is the derivative of the prescribed distance. A repeating straight and scripted rig signals illustrate motion, without race AI, collision response, steering input or course simulation in this study.

Initial integration caught a reversed material/geometry argument, a view from inside the rider's helmet, a rider occluding the front camera and cropped portrait mirrors. These were corrected and retested. All 17 buttons fit each tested viewport. The 18 location/camera combinations, five paint selections, pause, drag, zoom, rider, orbit and keyboard checks passed at 1440 × 900 and 390 × 844 CSS pixels. The latter was touch emulation with 780 × 1688 render pixels. Observed changing chain matrices, wrist, suspension and speed, with both wheel arcs matching scripted distance at four sampled times. No page errors or network requests during those runs. Desktop captures preceded the final portrait framing and small-layout CSS changes.

The same bike appears in several colours. Professional rider mesh quality, fabric, reflections, real-world lighting, crowd fidelity and natural movement remain below the reference target. The camera cutaway affects the cockpit only. The two levers are still fixed, chain geometry is approximate and other bikes retain the baked chain. Actual phone thermal, Safari, installed app and sustained 4K performance remain unverified. No visual parity or acceptance claim.
