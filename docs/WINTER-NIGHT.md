# Winter-night art direction and living aurora

Checkpoint: `checkpoint/before-dreamy-aurora-20261210` preserves the last committed design.

## Independent paint colours

The original files `moonlit-mountains-nocturne.webp` and `works/surface-panorama.webp` remain untouched. A colour-only study was made with the built-in imagegen edit tool using the existing panorama, the supplied palette sheet and the final winter-night mood reference.

`scripts/prepare-winter-palette.mjs` takes local chroma from that study, with geometry, shading edges and brush detail from the original luminance. Sky, rock and bright snow use separate tonal responses; snow retains pearly highlights. This is an offline asset preparation step, not a global runtime blue/teal filter. The expanded painting is encoded losslessly and its centre is extracted directly for the homepage, preserving exact pixel continuity.

Saved assets:

- [Homepage paint](../public/images/moonlit-mountains-winter-palette.webp)
- [Continuous expanded paint](../public/images/works/surface-winter-palette.webp)
- [Lossless pigment study](../public/images/works/winter-pigment-study.webp)

Reproduce the derived colours with `node --experimental-strip-types scripts/prepare-winter-palette.mjs`. The default input is the saved study. Passing another study path preserves the original source geometry in the same way.

The star photograph contributes luminance through screen blending over the indigo/royal-blue foundation. Clouds use the new local lilac/pearl paint. Typography and moon placement are unchanged. Underground images, filters and amber practical lights retain their existing settings.

## Atmospheric motion — restrained horizon correction

`checkpoint/before-horizon-aurora-20261210` preserves the rejected large aurora. The single supplied dark-sky reference now governs this effect: small, distant pale green/cyan columns and blue-white diffusion near the horizon, with dark open sky above. Mountain pigments, typography, moon, star count, navigation placement and cave art are unchanged by this correction.

The previous warped emission sheets are removed. Three separate soft light pools are anchored to the existing mountain/cloud horizon, with unequal widths and heights. Slow coherent noise changes their internal luminosity, lean and diffusion. A faint creamy undertone appears only at the base of the smaller middle glow. There are no sweeping full-screen ribbons, purple sheets, contour edges or static aurora images.

The actual subtitle bottom is measured on resize and after fonts load. An additional clearance makes the entire sky through that level transparent in the aurora pass; a soft fade begins below it. The title and subtitle therefore receive zero aurora light. Local light opacity is capped at 0.38. The effect stays inside the existing landscape background, below typography, navigation, moon and foreground stars, and is occluded by the existing clouds and mountain ridge.

The shared visible-time clock, source coordinates, pause/reduced-motion support, adaptive GPU resolution and disposal remain in place. My Works receives the same emitter positions, clearance and phase, sampling a wider window of the same world. The About Me peel captures that same sky once. The animated low-resolution fallback uses the same composition and title protection, including paused resizes.

The prior timestamp-based shooting-star engine, cached stars, curved trails and exact navigation impacts are preserved.

## Verification

Actual browser captures at 0, 10, 20 and 30 seconds on desktop and mobile show subtle evolution without light in the title area. GPU pixel checks cover nine responsive viewport sizes, confirming low light coverage, bounded opacity, a clear upper sky, and identical emitter coordinates through the My Works handoff. Navigation, both project chambers, history, other section routes, pause, context-loss fallback and resize checks are also exercised.

Captures, frame timing and browser scripts for this correction are retained locally in the ignored `qa/horizon-aurora` directory. The colour-study assets below belong to the earlier palette treatment and were not regenerated or changed by this correction.

## Exact colour-study prompt

Built-in `image_gen.imagegen` edit mode was used; no CLI fallback.

> Use case: lighting-weather / colour-only art direction. Edit target image 1 is the existing panoramic hand-painted Himalayan mountain scene. Image 2 is the user's exact colour palette sheet. Image 3 is only an atmospheric mood reference. Recolour the EXISTING painting in image 1 into a beautiful vintage hand-painted animated winter night. Preserve its composition, exact mountain silhouettes, snow pattern positions, rock planes, slope shapes, clouds, moon location and visible brush textures. DO NOT redesign, move, replace or invent peaks or landscape features. Preserve the exact 8:3 aspect ratio and framing. Give DIFFERENT surfaces distinct local pigments: foreground left rock and foliage have restrained mineral green (#466B70) and deep slate (#293F56); large right mountain faces alternate slate-blue shade, mauve-rock (#70677F) and subtle violet shaded facets; distant ridges rich blue-grey; snow shadows lavender-blue (#8D9DBB), snow highlights soft pearly moonlight (#D6D8E5). Include very delicate localized rose/lilac reflection on selected upper-right snowy planes and faint soft mint reflection on a few left ridges, not a whole-image tint. Sky is rich indigo/royal blue and twilight violet, approximately #11152F #222B55 #354978 #69517E, varying naturally across broad painted atmosphere. Clouds pearl lavender, indigo and a little muted lilac, softly hand-painted, with dimensional lighting. Overall saturation rich, tonal depth strong, intimate luminous snow against colourful shadows, vintage gouache/oil animation background with a nostalgic enchanted Christmas/winter-night feeling. No petrol-blue or uniform teal palette, no muddy yellow wash, no silver-grey desaturation. ABSOLUTELY NO AURORA, NO LIGHT BEAMS, NO VERTICAL STRANDS in this raster: the aurora will be rendered live separately. Keep the night scene dark enough for stars but reveal existing rock modelling. No text, border, new objects or decorative elements. Colour must look painted with intention, not globally colour-filtered.
