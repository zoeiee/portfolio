# My Works — Beneath the Mountains

The former notebook and furnished whiteboards have been removed from the application. `components/works/BeneathMountains.tsx` now coordinates one continuous geological illustration, a composited mountain-slice entrance, a camera into each cavity and spatial project layers. About Me, Contact Me, the homepage artwork and the sky engine are unchanged.

## Adding actual work

Edit `data/projects.ts`. Until `PUBLISHED_PROJECTS` is populated, exactly two explicitly unpublished spaces appear: Project 1 and Project 2. No example achievements, metrics, datasets or external project links are supplied.

Each project may supply a summary, category, question/problem/motivation, theory/derivations, methodology/approach/algorithms, implementation/datasets, results/evaluation/metrics, reflection/limitations/futureImprovements/references, images, charts and resource URLs. Rich content supports prose, equations with accessible descriptions, code, diagrams, tables, charts and captioned images.

Published projects show only their populated layers. Placeholder chambers expose the empty layer structure so the exploration can be tested. The seven possible depths are Overview, Question, Foundations, Method, Implementation, Evidence and Reflection. There is no requirement that every project use every layer.

## Growing the section

`lib/works/model.ts` owns chamber placement, route parsing, content selection and camera geometry. The first two placements match the two hand-illustrated cavities. Additional projects extend the section into deeper strata in nonoverlapping rows, without moving existing chambers or adding inaccessible decorative project entries. An optional `project.chamber` position/size overrides placement for future art direction. `MountainSection` supplies mineral strata and irregular additional cavities for expansion. The current site renders only the two supplied projects.

Map panning uses native scrolling. On mobile the first chamber is framed initially; horizontal panning and numbered framing controls reach the other chamber. Keyboard focus automatically frames off-screen targets. The map keeps its pan position when the visitor enters and leaves a chamber.

## Navigation and motion

- `/#works`: geological section.
- `/#works/project-1`: first chamber; the second uses `project-2`.
- `/#works/project-1/foundations`: a deeper layer.
- Escape returns one level; the upper-left control does the same. A separate home link remains available inside a chamber.
- Browser Back/Forward and refreshed deep links restore the corresponding view. Moving between depths replaces that depth's history entry, preserving a reliable parent route.
- The entrance approaches the existing homepage landscape, then separates two clipped exterior slices while the cutaway expands beneath them. It uses cached source imagery, opacity, transforms and a restrained mask; there is no new animation dependency or rendering engine.
- Chamber travel transforms the same image and its geometric coordinate system. Only one content layer is readable at a time. Reduced motion skips camera travel; hidden documents pause the brief entrance. Settled views have no continuous animation loop.

## Artwork

`public/images/works/beneath-mountains-night.webp` is the optimized local plate. It was generated with the built-in imagegen tool from the user's supplied visual directions, then optimized with Sharp. The block cutaway guided the cavities, the antique engraving guided mineral colour and linework, the cavern reference guided rock surfaces and depth, the twilight reference guided the sky, and the schematic growth reference informed the expandable model. The illustration is metaphorical, not a geological survey or a technical result.

The artwork prompts and provenance are recorded in `assets/works/ART-DIRECTION.md`. Original generated outputs remain in Codex's generated-images folder. No user reference was copied into the application as a wallpaper.

Two separately resolved close-up assets (`chamber-hearth.webp`, `chamber-lantern.webp`) preserve the quality of rock drawing inside each cavity. They are predecoded with the overview and blend in only after the camera reaches that cavity. The surrounding map still provides the continuous entry/return movement. Depth changes move the close-up subtly as well as the coordinate-based camera. Future projects may supply their own local `chamberArtwork`; content layout and depth selection remain data-driven.


## Current colour and lighting direction

The active artwork follows the warm/cool correction: a deep-blue, moonlit exterior with atmospheric mountain layers; locally amber-lit, smoky stone interiors. The first chamber has a recessed ember hearth, while the second has a candlelit rock niche. The implementation keeps all routes, camera geometry, timings, content and responsive panning unchanged. Muted ivory lettering replaces the former dark ink so information stays readable on the painted stone. There is no whole-image colour filter, CSS spotlight or added rendering loop. See [the current art-direction record](../assets/works/WARM-COOL-ART-DIRECTION.md) and [exact built-in imagegen prompts](../assets/works/WARM-COOL-PROMPTS.json).
