# About Me opening — glide and rendering refinement

Recoverable checkpoint: `4b56df3`, tag `checkpoint/before-room-entry-smoothing-20261206`.

The existing strike, six original canvas fragments, warm fracture light and painted room are retained. The opening is now a continuous 1450 ms sequence: a 300 ms moving star, overlapping crack/reveal stages and a softly decelerating peel. The last fragment finishes exactly with the entrance, eliminating the trailing wait.

## Rendering changes

- The main motion uses synchronized Web Animations on transform and opacity. It no longer rewrites inherited peel/crack custom properties across six copies of the scene on every frame.
- The room's initial movement uses a small composited glide. Animated full-viewport brightness filtering was removed.
- Frozen scene copies have paint/layout/style containment. Their star snapshots use one pixel per CSS pixel rather than copying six high-DPI buffers. The original homepage star canvas and its rendering quality are unchanged.
- Room code, both painting images and both local storybook fonts warm during idle time and on About Me focus, pointer intent or touch. Decoded image objects are retained for reuse.
- Empty sparkle surfaces remain 1 × 1 until revealed. Ambient dust is mounted after the fog clears. Room environmental motion stays paused during entry and fog.
- Fog dismissal fades opacity while its blur remains fixed, avoiding a large blur-kernel change every frame.
- Animation completion follows the browser's timeline, rather than a frame-delta cap that could stretch the sequence under load. All animation handles are cancelled on exit/unmount, and visibility changes pause/resume them together.

## Measured development-preview checks

These are requestAnimationFrame timing observations in this machine's built-in browser, not a guarantee of GPU presentation rate on every device. Measurements used the same running development server and warmed local resources.

| Viewport | Previous entrance | Revised entrance | Revised click to arrival | Previous largest frame gap | Revised largest frame gap |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1440 × 900 | 2677 ms | 1450 ms | 1482 ms | 18 ms | 18 ms |
| 390 × 844 | 2820 ms | 1442 ms | 1482 ms | 200 ms | 18 ms |

Neither revised measured run had a frame gap over 34 ms. The previous mobile-sized run had one such gap. No cold-network or physical-phone benchmark was performed. Development-only frame counting writes its results once at completion; production entry requires no per-frame JavaScript style writes.

Native input interrupted an opening during its meteor stage and returned safely to the homepage. The reduced-motion path, exercised through the existing sky pause control, used a 175 ms fade with zero cloned scene nodes. The separate fog dismissal, golden Mirror reveal, Mirror chapter and Escape return were verified afterward. Browser console was clean. The preview was restored to its natural viewport and left on the homepage for replay.

Lint, TypeScript, all 25 tests and the production build passed. A new timing invariant test ensures the final fragment cannot be cut off and that cracking overlaps the peel instead of introducing a pause.

Local evidence: `qa/room-entry-baseline.json`, `qa/room-glide-verification.json`, `qa/room-glide-final-check.json` and `qa/room-glide-in-flight.jpg`. The existing QA ignore remains in place.

The homepage artwork, typography, category locations, other destinations, room artwork, storybook reading views, chapter content and golden-glitter behavior are unchanged. The development server remains on `127.0.0.1:3000`.
