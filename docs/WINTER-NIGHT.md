# Winter-night palette and mountain artwork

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

## Painted sky and shared surface

Aurora has been removed completely at the user's request. The approved night palette, mountain artwork, stars, moon, clouds, typography and layout are preserved. The original painted sky/cloud movement and timestamp-based shooting-star interactions continue.

My Works uses the exact homepage paint definitions, opacity and filters. Its extended sky and shadows retain the original viewport's gradient dimensions even when computed CSS omits implicit stop positions. See [MOUNTAIN-COLOUR.md](MOUNTAIN-COLOUR.md) for the continuity correction and verification.

The saved colour-study assets below are unchanged; no new illustration or palette pass was made for the aurora removal.

## Exact colour-study prompt

Built-in `image_gen.imagegen` edit mode was used; no CLI fallback.

> Use case: lighting-weather / colour-only art direction. Edit target image 1 is the existing panoramic hand-painted Himalayan mountain scene. Image 2 is the user's exact colour palette sheet. Image 3 is only an atmospheric mood reference. Recolour the EXISTING painting in image 1 into a beautiful vintage hand-painted animated winter night. Preserve its composition, exact mountain silhouettes, snow pattern positions, rock planes, slope shapes, clouds, moon location and visible brush textures. DO NOT redesign, move, replace or invent peaks or landscape features. Preserve the exact 8:3 aspect ratio and framing. Give DIFFERENT surfaces distinct local pigments: foreground left rock and foliage have restrained mineral green (#466B70) and deep slate (#293F56); large right mountain faces alternate slate-blue shade, mauve-rock (#70677F) and subtle violet shaded facets; distant ridges rich blue-grey; snow shadows lavender-blue (#8D9DBB), snow highlights soft pearly moonlight (#D6D8E5). Include very delicate localized rose/lilac reflection on selected upper-right snowy planes and faint soft mint reflection on a few left ridges, not a whole-image tint. Sky is rich indigo/royal blue and twilight violet, approximately #11152F #222B55 #354978 #69517E, varying naturally across broad painted atmosphere. Clouds pearl lavender, indigo and a little muted lilac, softly hand-painted, with dimensional lighting. Overall saturation rich, tonal depth strong, intimate luminous snow against colourful shadows, vintage gouache/oil animation background with a nostalgic enchanted Christmas/winter-night feeling. No petrol-blue or uniform teal palette, no muddy yellow wash, no silver-grey desaturation. ABSOLUTELY NO AURORA, NO LIGHT BEAMS, NO VERTICAL STRANDS in this raster: the aurora will be rendered live separately. Keep the night scene dark enough for stars but reveal existing rock modelling. No text, border, new objects or decorative elements. Colour must look painted with intention, not globally colour-filtered.
