# My Works register and whiteboard

Edit [data/projects.ts](../data/projects.ts) to publish a project. With an empty
`PUBLISHED_PROJECTS` array, the register lists Project 1 and Project 2. Adding
published entries replaces the temporary slots. Give each project a unique ID,
URL-safe slug, and title. Category, year, and all technical content are optional.

The board creates regions from supplied content. Use `problem`, `motivation`,
`theory`, `approach`, `derivations`, `algorithms`, `implementation`,
`datasets`, `results`, `metrics`, `limitations`, and `references` for
plain text or typed blocks. Blocks support equations with descriptions, images,
charts, data tables, code, and labeled diagrams. Additional figures and charts go
in `images` and `charts`. The `repositoryUrl`, `demoUrl`, and
`documentationUrl` fields accept HTTP(S) links.

The register opens at `/#works`. Individual projects and focused regions also
have stable URLs. Tap a group of notes to approach it, choose **Full board** to
zoom back out, or **Register** to return to the last place you were reading.
On touch screens, pinch and drag on the overview. **Zoom** and the arrow keys
offer another way to magnify and pan. Escape moves up one level.

The continuous illustrative manuscript lives in `components/notebook/RegisterManuscript.tsx`,
separate from published work. The warm photographic room plate is
`public/images/works/study.webp`. It was generated with ImageGen as a dim student
study with a bare wall, worn desk, paper and marker details, and off-frame
tungsten light. The pages, frame, writing, and navigation are drawn separately.


The register uses the SIL Open Font License typefaces Nothing You Could Do and
Reenie Beanie, with authored pen drawings and inline changes in handwriting size,
spacing, and baseline. These approximate ordinary writing. They do not reproduce
the actual handwriting in the supplied photograph. Both fonts and their licenses
are stored in `public/fonts/notebook`. Paper is neutral off-white with fine,
low-contrast ruling and local binding shading.
