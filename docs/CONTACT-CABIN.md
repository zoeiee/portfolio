# Contact Me — A Light in the Distance

The exterior cabin is a transparent painted foreground over the existing homepage landscape. The original landscape stays mounted, moves gently towards its Contact Me mountain marker and is restored on return. There is no replacement sky, portal or fade to black. All typography and links stay outside the painting.

## Artwork

Created with the built-in ImageGen tool, using the supplied cabin, warm window and traditional winter village references, plus the approved homepage painting for palette continuity. No characters, logos or reference artwork are embedded. The desktop painting and its matching portrait framing are separate responsive assets:

- `public/images/contact/cabin-clearing-v1.webp` — 1536 × 1024, alpha.
- `public/images/contact/cabin-clearing-portrait-v1.webp` — 1024 × 1536, alpha.

The generated PNG originals remain in the Codex generated-images archive. WebP conversion optimizes delivery while preserving alpha. The original homepage and My Works images are unchanged.

## Motion and layout

`lib/contact/model.ts` registers the window and chimney to the illustration, positions the complete portrait painting below the links and clamps the background camera to keep every viewport edge covered. `lib/contact/camera.ts` owns one reversible compositor timeline and restores all original landscape/label styles on exit. Assets and the mounted image decode before the camera starts.

Snow and chimney smoke share a bounded, time-based 2D canvas clock at up to 30 frames per second; snow density and pixel ratio are capped. Window light varies very slightly within the painted window surfaces. Reduced motion freezes the atmosphere and skips camera travel. Hidden pages pause their clocks. There are no per-frame React state updates.

## Contact links and the temporary résumé

The exact supplied email, LinkedIn and GitHub destinations are centralized in `data/contact.ts`. Public contact links open securely; email uses mailto.

The temporary résumé is NOT copied into public assets or the repository. The ignored `.env.development.local` sets `PORTFOLIO_LOCAL_RESUME` to its existing local path. `/local-resume.pdf` serves it only for loopback requests in development. The client checks availability before showing Résumé. Production always returns 404 and omits this preview-only link.

To replace the local preview PDF, update the environment setting or the file it points to. After a résumé is approved for public use, set `CONTACT.resumePdf` to its approved PDF URL and `resumePreviewOnly:false`; the component needs no modification.

## Generation prompts

### Desktop foreground

Use case: style-transfer / illustration-story.
Create a separate companion FOREGROUND PAINTING for the existing portfolio mountain scene in reference 1, not a replacement for that homepage image. Reference 1 is the immutable mountain-world palette and oil-brush reference. Reference 2 is the primary cabin, pine-tree and snow atmosphere reference. Reference 3 guides warm window light and organically painted snow; exclude its characters. Reference 4 guides irregular traditional animation architecture and painted snow, not its village layout.
Output a wide 3:2, high-resolution RGBA painting with GENUINELY TRANSPARENT SKY and transparent upper/left negative space, for compositing over the unchanged mountain background. No painted sky, backdrop rectangle or checkerboard. This is finished artwork, not a website mockup; NO text.
Paint an original secluded wooden Himalayan cabin among snow-laden pine trees on the RIGHT, like a lovingly hand-painted mid-century winter-animation background. Cabin exterior roughly x=53–96%, y=38–86% of the canvas. Asymmetrical, characterful timber construction, irregular wood grain, slightly imperfect warm glazed windows, a broad heavy snow-covered roof, a small chimney near x=74%, y=34%, a quiet porch. Main warm window near x=77%, y=63%. Strong architectural detail, tactile brushwork, organic dark outlines, no sterile geometry.
Snow-covered forest clusters rise behind and to the right of the cabin; varied fir silhouettes with heavy rounded snow, deep forest greens under indigo and blue-violet shadows, slate-blue reflected night light. Snowbanks sweep across the lower canvas and ground the cabin. Bottom edge continues snow to the edge of the canvas. Left snowbank edge dissolves softly and irregularly into genuine transparency; the upper left 45% is predominantly transparent for the existing night sky and contact typography. Right pine canopy may naturally extend off the right edge. There must be no isolated floating platform, rectangular matte edge, spotlight circle or uniform haze.
Rich midnight-indigo and royal-blue surroundings matching reference 1, blue-grey and violet snow shadows, restrained blue-white snow highlights, natural wooden browns. Beautiful warm amber/golden light is confined to the windows, doorway cracks and a small reflected pool on adjacent snow. Keep varied local colours; no global blue filter, muddy yellow glaze, neon cobalt, glossy 3D, overly smooth gradients or modern fantasy-game styling.
It should feel intimate, peaceful and authentically hand-painted, with the expressive brush and imperfect outline qualities of the supplied winter-animation references. Retain visible directional strokes and varied opaque paint on the snow and timber. No people, animals, characters, logos, watermarks, labels, extra buildings, aurora or interiors. Do not paint falling snow or chimney smoke; those will be animated separately. Preserve transparency around every tree branch and the snowbank silhouette.

### Responsive portrait foreground

Use case: precise-object-edit / responsive illustration reframing.
Create a PORTRAIT 2:3, 1024x1536 RGBA companion to this exact painted cabin foreground for the mobile version of the same website. Keep the cabin's architecture, timber, warm windows, broad snow roof, stone chimney with two pots, porch, brushwork and colours recognizably the SAME. Do not redesign the house or add anything.
Recompose the SAME exterior scene into the LOWER HALF of a tall transparent canvas: the full main cabin, including roof ridge, door and porch, should fit within x=8–96%, y=51–94%. Warm main window approximately x=65%, y=78%; chimney approximately x=72%, y=60%. Snowbanks continue to the bottom edge. Put varied snow-covered pines behind and on the right, with COMPLETE NATURAL TREETOP SILHOUETTES rising to around y=28–38%; the pines should not be cut off along a horizontal image edge. The upper 27% of the entire canvas MUST be genuinely transparent, as should most of the upper-left half. No sky, rectangle, painted backdrop or checkerboard; this cutout will overlay the existing midnight-blue mountain sky.
Keep the beautiful traditional, tactile hand-painted winter-animation character and rich midnight/indigo, forest, violet snow-shadow, blue-white snow and natural warm timber colours of the input. Preserve detailed imperfect architectural outlines and expressive snow brushstrokes. No global colour filter or dramatic relighting. The warm light stays local to the window and adjacent snow.
This is a responsive framing adjustment, not an alternate design. No text, people, characters, animals, logos, watermarks, aurora, falling snow or smoke. Preserve true alpha around the complete pine silhouettes and the left edge of the snow. No floating platform or fog halo. Full exterior only, never an interior.
