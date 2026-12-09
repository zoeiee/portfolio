# One mountain world

The surface is the actual homepage DOM artwork and atmospheric layers, using the unchanged `moonlit-mountains-nocturne.webp` and `star-sky-nocturne.webp`. No replacement mountain illustration is used. The inverse of the real photograph rectangle establishes HOME_VIEW at every viewport size. The original frozen star canvas and typography fade with that same surface while the camera pulls back and descends.

The far surface and near geology share one WAAPI timeline. Their depth compensation preserves a monotonic reduction in the surface's projected size, including portrait layouts. Returning reverses the path without a zoom overshoot. Linear atmospheric gradients retain their original pixel stop positions when extended outside the former viewport. Small compositing masks soften lateral artwork edges.

The underground-only plate removes the previous unrelated mountain range. It retains the two cave placements and winding geological architecture. Both detailed chamber images are present within their corresponding cave entrances from the overview onward, aligned to the existing practical lights. The camera approaches that actual position while a curved entrance mask opens. There is no delayed full-screen image swap or background crossfade. Reverse motion closes the same entrance and restores saved map panning.

Assets from the continuity and neutral-colour correction, generated in built-in imagegen edit/reference mode and WebP-compressed only:

- `public/images/works/underground-continuous.webp` — transparent upper region; geology without another mountain range.
- `public/images/works/chamber-hearth-natural.webp` — first existing chamber with restrained slate rock and a locally warm hearth.
- `public/images/works/chamber-lantern-natural.webp` — second existing chamber with restrained slate rock and locally warm candles.
- `public/images/works/underground-lower-rock.webp` — a lower-rock continuation for tall responsive views, avoiding repeated image bands.

Exact prompts and input roles are in `CONTINUITY-PROMPTS.json`. These assets belong to the preceding spatial-continuity correction. The subsequent shared luminosity refinement changes CSS treatment only and generates no illustrations. Prior assets remain recoverable.

Camera geometry, route parsing and extensible project placement live in `lib/works/model.ts`. `WorldCamera` owns animation cancellation, computed-frame reversal, visibility suspension and cleanup. React changes state at navigation boundaries, never every animation frame. Native map panning, accessible controls, all six content layers, deep links, history and future project configuration are retained.

Checkpoint: `checkpoint/before-spatial-works-20261209` preserves the previous implementation. The homepage's source artwork, typography, scene geometry and sky engine, and the About Me, Contact Me and A Bit of Life implementations are preserved.
