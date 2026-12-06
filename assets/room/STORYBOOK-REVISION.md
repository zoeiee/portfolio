# Impossible Room — fog and golden storybook revision

Checkpoint before editing: `989e09e`, tag `checkpoint/before-room-storybook-20261206`.

## Entrance and presentation

The room now arrives behind one full-screen pane of blue-grey fog. There is no clear Mirror cutout. The only visible instruction is “Click on the most glowing object.”, centered in the storybook display face. Other controls are hidden and inert while this pane is present. Clicking anywhere, including directly over the obscured Mirror, clears the invitation without opening a chapter. The revealed Mirror then receives the only initial golden glitter surround. A separate Mirror activation starts the existing guided story.

All six chapters use warm ivory text and golden storybook headings over transparent nighttime-blue atmosphere. The Desk, Bookshelf and Picture Frame paper treatments have been removed. Mobile uses a vertical night veil behind the reading area. The updated 23-skill catalogue fits completely at 1366 × 768 and 1440 × 900, while mobile retains accessible content scrolling.

The display face is Berkshire Swash; the reading face is Cormorant Garamond. Both are served locally, scoped to the room, with their SIL Open Font Licenses in `public/fonts/room/`. Official sources:

- https://github.com/google/fonts/tree/main/ofl/berkshireswash
- https://github.com/google/fonts/tree/main/ofl/cormorantgaramond

These are classic storybook-inspired fonts; no proprietary Disney font or logo asset is included. The homepage typography is unchanged.

## Golden glitter

The golden emitters sample the existing six traced object silhouettes, including the separate shapes of the Desk and Window. They share the original painting's camera transform. Small irregular gold dust, ivory cores and larger four-point glints surround the actual surfaces, with individual lifetimes and slow local motion. The original painting is not altered.

The Mirror has 108 particles. After all six chapters are completed, the full-room view shows six independent surrounds with 524 particles in total. Revisiting a chapter isolates that object's magic; returning to the completed overview restores all six. Start Again clears completion and restores only the Mirror. The existing canonical sequence, reading-end gate and navigation transaction tokens remain intact.

Rendering uses one transparent canvas, one reusable glow sprite, capped pixel density and a 30 fps drawing budget. Pause, hidden-tab suspension, reduced motion and unmount cleanup stop animation work; reduced motion retains a static constellation. No image generation, third-party animation package or new landscape asset was needed for this revision.

## Content

- Mirror keeps the crisp engineering-undergraduate introduction, adds “comparing” to the description of analysis, and keeps career direction distinct from the Window interests.
- Bookshelf uses the supplied language/library/analytical lists, including Tensor-flow, ML Algorithms, DSA, OOP, EDA and Figma. No skill levels or additional technologies were introduced.
- University, degree, period, graduation and all GPA values are preserved exactly, without a degree specialization.
- Door identifies data/business analytics and fintech as the career direction, with Data Analyst and Business Analyst mentioned once each.
- Window includes independent study, scientific literature/research papers, computational experiments/projects and continued exploration of computational neuroscience and astrophysics.

## Verification

- Lint and TypeScript checks passed.
- All 24 automated tests passed, including invitation isolation, fixed navigation, final six-object illumination, restart/revisit behavior and silhouette-based emitter geometry.
- Production build passed after the final mobile backdrop correction.
- Browser checked at 1440 × 900, 1366 × 768, 390 × 844 and 320 × 568, and restored to the preview's natural viewport afterward.
- Full fog coverage, no clear cutout, centered text, font loading and single-control keyboard trapping verified.
- A real click directly over the obscured Mirror cleared the fog and left zero chapter readers; the next separate keyboard activation opened Mirror.
- All six chapters, actual scroll-driven progression, end-of-reading protection, completion, six separate glows, revisits, overview restoration, Start Again and Escape return verified.
- Mobile long scrolling reached Figma without skipping the chapter; revisiting reset reading to the top and preserved completion.
- Two settled paused sparkle-region screenshots were byte-identical. Resume restored the animation state.
- The live browser console contained no errors or warnings.

Evidence is in `qa/storybook-verification.json` and `qa/storybook-*.jpg` under the existing ignored QA directory. Mobile testing used browser viewports and native scroll/keyboard input, not a physical touchscreen or an OS reduced-motion toggle.

The mountain homepage, four category placements, other three destinations, original room images, landscape extension and crack/peel entrance remain unchanged. The development server is left running locally on `127.0.0.1:3000`; the live preview is open on the fresh fog invitation.
