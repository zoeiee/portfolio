# About Me cinematic entry repair

Recoverable starting point: `c730cda`, tagged
`checkpoint/before-cinematic-entry-repair-20261206`.

## Diagnosis

The preceding acceleration had reduced the sequence to about 1.45 seconds.
Its desktop RAF samples already had an 18 ms maximum interval, yet the motion
looked rough. Timing alone did not explain the visual problem.

Paused browser frames exposed the choreography defects: simultaneous bright
radial cracks, flat translated sheets disappearing through opacity, warm light
peaking before the opening, and a camera that moved while the opening was still
closed. By 650–900 ms, most of the landscape was already gone. Six complete
homepage copies (306 descendant nodes), six star canvases and repeated image
composites also made the rendering unnecessarily complex.

## Implementation

- One RAF controller owns the 2.8 second clock, suspension, cancellation,
  preparation, arrival and cleanup. Playback does not set React state per frame.
- The falling star follows one continuous quadratic path into the responsive
  About Me mountain marker. The trail samples the same path as its head.
- Impact starts at 640 ms. Irregular shared cracks grow progressively outward;
  a cached seam map keeps their ink and restrained illuminated edges attached
  to the painted surface during bending.
- Six tessellated sheets curl cylindrically in native WebGL, with perspective,
  surface shading and a subdued linen reverse. They leave through geometry,
  without fading the landscape into the room. Staggered peeling begins at
  980 ms and overlaps the camera travel beginning at 1450 ms.
- The camera uses a quintic acceleration/deceleration curve and one projection
  for foreground geometry and the distant room plane. The far room retains its
  established composition, reaching exactly identity at 2800 ms.
- The original room is cached before travel, with edge-colour overscan to avoid
  exposing a rectangular image edge or repeating room furniture. The original
  HTML artwork takes over at the matching final projection, then the existing
  full-screen fog reveals “Click the glowing object.”
- Both room images explicitly finish decoding before ready. The existing idle
  and intent preload also warms the two painted landscape assets. Preparation
  uses a single temporary homepage copy (51 descendant nodes), one frozen star
  canvas, and cached textures; geometry, masks and image decoding do not run
  inside the animation loop.
- Buffers, three GPU textures, programs, shaders, temporary canvases, RAF and
  visibility/performance listeners are disposed on completion or cancellation.
  Zero-size resize notifications during removal no longer generate infinite
  hotspot dimensions.

The homepage, other three categories, original room artwork, six story chapters,
sparkles, chapter navigation and reading gates are unchanged. Reduced motion
keeps its short non-spatial entry. WebGL-unavailable/context-loss handling uses
prepared CSS 3D folded sheets; that compatibility path has less physical curl.

## Verification

Development browser preview, desktop 1440 × 900 and mobile viewport 390 × 844:

| Runtime sample | Timeline | RAF callbacks/s | Largest interval | Intervals >34 ms | Playback long tasks/frames |
| --- | ---: | ---: | ---: | ---: | ---: |
| Desktop first entry | 2817 ms | 60 | 18 ms | 0 | 0 |
| Desktop repeat | 2817 ms | 60 | 18 ms | 0 | 0 |
| Mobile viewport | 2800 ms | 60 | 18 ms | 0 | 0 |

Preparation took 74 ms on the first desktop sample and 25 ms on the repeated
desktop/mobile samples. First desktop click-to-arrival was 3198 ms, including
development module/setup work; repeat/mobile were 2869/2832 ms. This work happens
before playback, not when the opening reveals the room. Per-frame JS enqueue
cost was 0.2–0.3 ms at p95 in these samples.

The previous accelerated implementation also reported about 60 RAF callbacks/s
with 18 ms maximum intervals. These numbers do **not** establish a GPU FPS gain;
the repair addresses verified motion defects and reduces duplicated DOM work.
RAF is not a presentation-frame counter. Long-task and long-animation-frame
observers were supported and measured playback; they exclude the preflight
preparation window. A full GPU/compositor trace and physical mobile-device
benchmark were unavailable. Mobile measurements used the desktop browser at a
mobile viewport, not a phone GPU.

Visual checks covered meteor alignment, progressive fractures, visible curl
and reverse-side shading, warm opening, camera overlap and final room framing.
The development-only `?inspectEntry=1` number control pauses at an exact timeline
position for repeatable visual inspection; it is absent from production and
normal visits.

Runtime checks covered full fog, keyboard dismissal and Mirror selection,
Mirror-only initial availability, View Room, Start Again, repeat entry, Escape
before preparation, Escape during peeling/gliding, and reduced motion. Active
transition renderers returned from one to zero after cancellation/arrival; home
returned to one original sky canvas and zero entry nodes. The six-chapter
state/reading rules and completion sparkles also pass the existing unit tests.

`npm run lint`, `npm run typecheck`, all 28 tests, production build and
`git diff --check` pass. Local browser captures and the raw runtime report live
in ignored `qa/cinematic-*.jpg` and `qa/cinematic-repair-runtime.json`.
