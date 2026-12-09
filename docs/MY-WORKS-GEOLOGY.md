# My Works — Beneath the Mountains

The former notebook and furnished whiteboards have been removed from the application. `components/works/BeneathMountains.tsx` now coordinates one continuous geological illustration, a shared surface-to-underground camera entrance, a camera into each cavity and spatial project layers. About Me, Contact Me, the homepage artwork and the sky engine are unchanged.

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
- The entrance starts from the actual homepage landscape, pulls back and dips downward over one coordinated camera timeline. The exact homepage artwork remains the surface of the geological world. Returning restores the original framing.
- Chamber travel transforms the same image and its geometric coordinate system. Only one content layer is readable at a time. Reduced motion skips camera travel; hidden documents pause the brief entrance. Settled views have no continuous animation loop.

## Artwork and continuous scene

The current scene uses the exact homepage landscape above a transparent, underground-only geological plate. Both chamber interiors are present in their map entrances before the camera approaches them. The camera and curved foreground entrance masks reveal the same artwork continuously, without a full-screen background replacement.

See [the continuous-world architecture and saved asset list](../assets/works/CONTINUOUS-WORLD.md), [exact asset prompts](../assets/works/CONTINUITY-PROMPTS.json), and [shared non-destructive colour management](MOUNTAIN-COLOUR.md).
