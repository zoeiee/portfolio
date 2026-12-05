# About Me — The Impossible Room

Recoverable pre-edit checkpoint: `2f74d53`, tag `checkpoint/before-impossible-room-20261205`.

Checkpoint before the entrance overlay revision: `bcee8a7`, tag `checkpoint/before-room-frosted-entrance-20261205`.

## Artwork and composition

The original user-supplied `vidal-2.jpg` is preserved byte-for-byte at the repository root, in `assets/room/vidal-2-original.jpg`, and in the serving asset `public/images/room/vidal-2.jpg`. No generated replacement artwork is used. The upside-down desk, ceiling bed, shelving, cats, windows, colours and original architectural relationships remain in the source composition.

This is an intentionally limited 2.5D composition, not a reconstructed room with invented hidden surfaces. The overview contains the complete reference; a stationary blurred extension fills different screen ratios. A shared image-space camera transform maps the painting, traced SVG lighting and accessible HTML hotspots together. Focused views enlarge and pan the source; a separate reading surface leaves the focal object visible. Mobile retains a view of the artwork above the reading area.

Existing glass in the central blue frame serves as the Mirror. The tall framed architectural panel on the right serves as the Door. These are the two reference-appropriate substitutions permitted by the brief; no furniture or architecture has been moved or newly generated. The Desk remains upside down, and the Bookshelf uses the upper-right shelves. Object coordinates and light paths are editable in `lib/impossible-room/config.ts`.

## Transition and atmosphere

The existing mountain label opens About Me. A deliberate meteor travels to the actual mountain marker, a warm impact traces six irregular shared seams, and six clipped snapshots of the existing homepage separate in perspective. Their moving highlights suggest folds in the painted surface. The reference room is already visible behind the opening; there is no intervening galaxy or introductory movie. The normal sequence lasts 2.65 seconds after the artwork is available. Reduced motion uses a brief direct fade. The source homepage, sky engine, fonts and other three destinations are preserved.

The room architecture remains stable. Local SVG material lights, a reflection in the selected glass, faint contained window lines, breathing lamplight and a small capped Canvas 2D dust layer provide atmosphere. Pause and hidden-tab suspension stop nonessential motion. No new rendering dependency or 3D engine is installed.

## Reading and navigation

All six supplied chapters and exact academic values are editable HTML sourced from `lib/impossible-room/content.ts`. The Mirror starts the canonical six-object story. Other initial object controls are disabled; manual jumps and revisits become available after starting. Settled chapters are recorded once; manual jumps and revisits retain progress. After a reading area reaches its end, a fresh downward gesture advances to the next unvisited object. A quiet-gesture boundary, input threshold and chapter lock prevent momentum from skipping chapters. Page Down, Space, Continue and the Objects menu provide equivalents. The completion state never redirects or restarts automatically.

The room is a focus-managed dialog with accessible object names, 44-pixel minimum projected targets and a chapter menu. Escape or Return restores the homepage and its selected label focus. `/#about` supports direct entry and browser Back/Forward. Early cancellation cleans up entry frames, DOM snapshots, timers, observers and visibility listeners.

## Frosted entrance invitation

The old bottom-left title, caption and instruction have been removed. After the mountain opening finishes, a viewport-wide translucent pane uses a 6-pixel backdrop blur (4.5 pixels on mobile), a faint static SVG grain and a soft mask around the Mirror. The only visible invitation is the centered line “Click the glowing object.” Only the Mirror receives initial discovery lighting. There is no large card or opaque wash.

The invitation has four explicit phases: pending, visible, revealing and dismissed. It cannot appear until arrival and cannot reappear after dismissal within the same room entry. A background click clears the pane over 580 milliseconds without selecting a chapter. A click inside the actual projected Mirror touch target queues the Mirror and starts its camera movement only after the pane is gone. Keyboard activation of the Mirror uses the same queue. A first-input guard and reducer ignore repeat clicks. Reduced motion uses 180 milliseconds. Exiting cancels pending activation; focus is held inside the dialog through camera handoffs, and Escape remains available throughout.

The artwork, copy, academic values, original camera calculations, mountain transition and homepage integration are unchanged by this revision. Evidence is stored in `qa/room-frosted-verification.json`, `qa/room-frosted-desktop.jpg` and `qa/room-frosted-mobile.jpg`.
