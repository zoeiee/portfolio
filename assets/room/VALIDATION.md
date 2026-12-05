# Impossible Room — verification

Verified 5 December 2026 in the built-in browser preview. Preview remains open at `http://127.0.0.1:3000/#about`; the existing `npm run dev` server is listening on port 3000.

## Build checks

Production build, TypeScript, ESLint, all 15 tests, and `git diff --check` pass. Six tests cover the new story sequence, revisits, scroll boundaries, projected targets, shared fractures and exact supplied academic content; the nine existing checks continue to pass.

## Homepage preservation

Twenty-five existing homepage, destination and asset files were compared byte-for-byte with checkpoint `2f74d53` and remain unchanged. Only the existing LandingScene integration is modified. The original artwork and both room copies are identical. The prior galaxy implementation is retained in the recoverable checkpoint/source but is not imported or presented by About Me.

The original three destinations were opened and returned from in the browser. Their original content and transitions remain intact. Both removed homepage captions remain absent. Return restores focus to About Me, resumes the sky, removes room/snapshot nodes, restores body scrolling and restores the prior gateway glow.

## Interaction checks

- Normal entry: targeted meteor, warm fractures, perspective opening and room arrival.
- Mirror: actual reading scroll reaches the text end; a subsequent gesture moves to Desk without another furniture click.
- Window-first run: Window → Door → Mirror → Desk → Bookshelf → Picture Frame → completion. Browser evidence confirms all six once; no duplicates or omissions.
- Seven immediate scroll gestures advance only from Window to Door; the camera transition and fresh-gesture lock prevent chapter skipping.
- Completion, overview, chapter menu, revisiting, Previous, pause/resume and return work. Two paused screenshots have zero mean pixel difference.
- Keyboard Tab starts at Return; reverse Tab wraps to Objects. The closed menu is excluded from the focus trap. Chapter focus is delayed until the text has appeared. The DOM accessibility snapshot confirms all chapter names and explored states.
- Direct `/#about`, browser Back/Forward and repeated cancellation during entry work. Returning leaves zero room/snapshot nodes and a running homepage sky.
- Held-motion input exercises the shared reduced-motion path: short direct entry, no environmental animation, readable HTML and a disabled motion control. OS-level preference emulation was not available; the same prop is connected to `prefers-reduced-motion` in the existing homepage.
- No runtime errors or warnings were recorded during the final verification.

## Responsive checks

Inspected the actual room overview and all six focused chapters at 390 × 844. Also checked 1440 × 900, 320 × 568 and 844 × 390. Paragraphs and technical list text remain 16 pixels or larger. No horizontal overflow was observed. Minimum projected targets are 44 pixels; the Window stays within the viewport and the two neighboring frame targets remain distinct at 320 pixels. Landscape controls stay within the viewport independently of the homepage's original minimum height.

These are responsive browser viewport checks on this computer, not physical phone/touch-hardware measurements. The touch continuation code uses the tested reading boundary/intent gate, but actual touchscreen gestures were not exercised.

## Performance and visual limits

The idle room clock reported roughly 60 animation frames per second in the tested desktop preview. This is a lightweight requestAnimationFrame observation, not a guarantee across devices or a measure of every compositing frame during entry. Hidden tabs suspend the dust clock; nonessential CSS atmosphere is held by the visibility/pause state.

The environment is a 2.5D treatment of the single supplied image. It preserves the image rather than inventing hidden surfaces or a full 3D reconstruction. Existing framed glass represents the Mirror, and the tall architectural panel represents the Door. Original resolution is 1500 × 1221.

## Evidence

Browser measurements and sequence: `qa/impossible-room-verification.json`. Screenshots include `qa/room-overview-desktop.jpg`, `qa/room-overview-mobile.jpg`, all six `qa/room-<object>-desktop.jpg` and `qa/room-<object>-mobile.jpg` views, `qa/room-entry-fracture.jpg`, `qa/room-entry-peeling.jpg`, `qa/room-complete-desktop.jpg`, and compact portrait/landscape views.
