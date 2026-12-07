# My Works — the graph-paper notebook

The public archive is intentionally empty. The opening spread contains only
the introduction and “Nothing published here yet.” No placeholder projects,
filters or dead index links are displayed. Desktop readers can turn back to the
cover and reopen it; mobile readers turn between the two individual pages.
Additional pages exist only when real project content is published.

## Adding real projects

Edit `data/projects.ts`, adding a `Project` to `PUBLISHED_PROJECTS`. Required
metadata is `id`, a unique lowercase hyphenated `slug`, `title`, `description`,
`category` and `year`. Optional fields are technologies, problem, approach,
implementation, results, limitations, images, charts and reference URLs.

Text sections accept a string or typed `ProjectBlock[]`: paragraphs, equations,
images, line/scatter/bar charts, tables, diagrams and code. The index is generated
in groups of four entries. Each project generates only the sections for which
content exists. Figures have alt text/captions; charts include accessible data
tables and preserve numeric coordinates. Diagrams use a 400 × 240 viewBox with
labelled nodes and edges. Equations use readable Unicode text and a descriptive
accessible label; this version does not parse arbitrary LaTeX. External references
accept only HTTP/HTTPS URLs. There is no unsafe raw HTML/SVG content insertion.

## Appearance

All visual tokens live in `components/notebook/notebook.css` under `.works-world`:

- `--grid`: 21 px desktop, 19 px mobile. Change `--major-grid` to five times the
  chosen spacing. Small, one-pixel horizontal and vertical CSS gradients create
  real square ruling; no graph-paper screenshot is stretched over the pages.
- `--grid-line`, `--grid-major`: the blue-grey minor and major ruling colours.
- `--paper`, `--ink`, `--pencil`: paper and annotation palette.
- `.notebook-binding`: the stitched centre, gutter and restrained crease.
- `--book-shadow`, `--page-shadow`: the physical depth and sheet shading.
- `.notebook-stage`, `.works-book-region`: notebook dimensions and surrounding space.
- `Notebook Hand`: the locally hosted, OFL-licensed Caveat variable font under
  `public/fonts/notebook/`. Body text uses a readable system serif stack.

Major divisions repeat every five squares. Light paper fibres use a static,
low-contrast CSS pattern. Avoid full-page animated SVG noise/blur: an early
browser pass showed a long frame with the heavier texture treatment.

## Motion and navigation

`lib/notebook/entry.ts` defines a 2.8-second overlapping sky → coordinates →
square grid → paper → opening notebook timeline. The stars use the approved sky's
seed and density. A true parabola and a right-triangle construction provide
meaningful diagrams. The homepage itself remains unchanged and pauses behind
the entry; no galaxy zoom is used for My Works.

`lib/notebook/curl.ts` bends a shared HTML sheet into 22 narrow, paint-contained
strips using an analytically integrated cylindrical tangent. Both faces,
typography and ruling travel together, with dynamic surface and cast shadows.
One RAF clock controls the 920 ms turn. The strips are temporary, inert and
hidden from assistive technology, then removed completely. No 3D dependency or
DOM-to-bitmap library is required. As a lightweight strip approximation, the
surface can show small faceting on unusually large displays.

Previous/next buttons, edges, arrow keys, Home/End and horizontal swipes share
one guarded navigation path. Rapid repeated inputs do not queue overlapping
turns. Browser history uses `#works` and stable page IDs; return, refresh and
responsive changes preserve the reading position. Reduced motion changes pages
immediately and uses a short non-spatial entrance. Long future case studies can
scroll inside the paper without clipping or truncating their content.

Development-only `?inspectNotebook=1` exposes native entrance/turn time controls
for paused frame inspection. These controls are absent on normal URLs and in
production. Performance samples report RAF callback intervals and supported
long-task observations, not measured GPU presentation FPS.

## Verification

Checked the sky/mathematics, paper formation and page-curl stages in the live
browser; desktop 1440 × 900, 1366 × 768 and 1920 × 1080; mobile 390 × 844;
button/edge/keyboard navigation, a mobile-sized pointer swipe, rapid repeated
input and disposal of temporary strips. A temporary, explicitly labelled fixture
exercised automatic index navigation and all content blocks, chart data tables,
images and safe reference filtering; it was removed from `PUBLISHED_PROJECTS`.
Physical phone/touch hardware testing was not available.

The native grid remains small and square. The About Me component files and its
content remain byte-identical to checkpoint `3c4d718`; only the shared landing
navigation contains the isolated My Works integration.
