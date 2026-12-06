# Impossible Room — Revision 2

Recoverable starting point: commit `16e80b1`, tag `checkpoint/before-room-revision-2-20261205`.

## Artwork and framing

The source painting is 1500 × 1221. Its central architecture and furniture remain the original image, with horizontal painted surroundings beneath it. The native artwork, SVG lighting, entrance Mirror window and HTML targets use the same camera transform. See [the landscape asset, generation prompt and compositing notes](LANDSCAPE-EXTENSION.md).

Verified landscape overviews at 1440 × 900, 1920 × 1080 and 1366 × 768 show the full original painting with no stretching or architectural cropping. At all three sizes, the six rendered targets fully contain their corresponding SVG object bounds. Window and Door targets were extended to include the full traced surfaces. Portrait checks used 390 × 844 and 320 × 568, keeping the original scene contained and text independently scrollable.

## Navigation

One transactional navigation model controls phase, active/shown chapter, camera target, visited/completed history, canonical frontier, reading position, started state and transition generation. Superseded animation and reading callbacks cannot update a newer transition. The invitation's existing frost/reveal lifecycle remains separate from story navigation.

The only starting object is Mirror, with a shape-conforming silver reflection and halo. The instruction is “Begin with the mirror.” The fixed sequence is Mirror → Desk → Bookshelf → Picture Frame → Window → Door. Reaching the actual end of the content arms further deliberate scrolling; momentum cannot skip chapters.

View Room restores the overview and preserves history. Revisiting resets the reading position while keeping the completed frontier. Resume story returns to the unfinished chapter. Reopening the currently displayed chapter resets its reading without redundant camera travel. Start Again clears the session and restores the initial Mirror. Completion offers View Room, Start Again and Return Home.

## Content

Mirror uses the supplied three-paragraph introduction. Bookshelf contains precisely the four requested groups and 22 listed skills, with all items fitting the 1366 × 768 and larger desktop catalogue. Mobile uses normal accessible reading scroll. Education contains the requested B.Tech description, university, dates and exact GPA values, without a specialization. Desk, Window and Door copy is unchanged. Historical documentation is retained.

## Validation

- `npm run lint`: passed, no warnings.
- `npm run typecheck`: passed.
- `npm test`: 23 passed, 0 failed.
- `npm run build`: passed; static homepage generated successfully.
- Browser: initial Mirror-only activation, all six chapters and final completion, actual reading-end/fresh-scroll progression, overview restoration, revisits, resume, Start Again during camera travel, stale transition cancellation, keyboard entry/progression, both focus-trap directions and Escape return checked.
- Responsive browser: all three requested desktop dimensions, 390 × 844 and 320 × 568 checked. A large mobile-sized scroll gesture reached the end of Bookshelf without advancing; a fresh gesture advanced exactly to Picture Frame.
- Browser Back/Forward and the unchanged My Works, Contact Me and A Bit of Life destinations checked, including their returns to the mountain homepage.
- Pause/resume atmosphere checked. Existing reduced-motion behavior remains supported by the implementation and automated tests; no physical touch device or OS reduced-motion setting was used in this browser run.
- Final browser pass recorded no console errors or warnings. An earlier transient HMR warning during implementation is outside that final pass.

Local evidence is saved in `qa/room-r2-verification.json` and `qa/room-r2-*.jpg` (the existing `qa/` Git ignore is retained). The live tab is left in a fresh full-room overview with the Mirror inviting the visitor to begin. The server continues on `127.0.0.1:3000`.

No homepage, mountain/star engine, other destination, original artwork or crack-and-peel entrance source was changed by this revision. No dependencies, remote pushes or publication were added.
