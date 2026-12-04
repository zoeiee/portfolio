# Cold Himalayan nocturne refinement

The built-in ImageGen tool edited the existing two painted layers, using the owner's original photographs as geometry and palette references. No CSS paint filter or synthetic grain is added. PNG masters are kept beside the earlier originals; WebP serving copies preserve their dimensions.

- Mountain master: `moonlit-mountains-nocturne.png` → `/public/images/moonlit-mountains-nocturne.webp`
- Sky master: `star-sky-nocturne.png` → `/public/images/star-sky-nocturne.webp`
- Broad quiet sky passages; soft blue-grey cloud blending; directional snow and rock strokes. Silver-blue light replaces amber and ochre.
- The existing mountain coordinates, moon crop, category placement, meteor clocks, pause behavior and galaxy transition are retained. The same canvas now uses fewer, predominantly faint cool stars, with fixed broad density variation and a quieter name area.
- The name alone uses self-hosted Cormorant Garamond Italic, optically set in two slightly offset words. Other text retains its fonts and content. [Typeface source](https://github.com/google/fonts/tree/main/ofl/cormorantgaramond), license in `public/fonts/CormorantGaramond-OFL.txt`. Full original font in `assets/typeface/`; the 2.3 KB WOFF2 contains only the name's glyphs.

## Recovery

Before any artwork/source edits: commit `cbbcb05`, tagged `checkpoint/oil-homepage-before-refinement-20261129`. This is a project-local repository, separate from the parent home-directory repository. Work continues on `codex/nocturne-art-refinement`.

To inspect the previous version safely without discarding these refinements:

```sh
git worktree add ../Portfolio-before-refinement checkpoint/oil-homepage-before-refinement-20261129
```

## Mountain edit prompt

Use case: style-transfer. Asset type: edited background layer for an EXISTING Himalayan nocturne website.
Image 1 is the ORIGINAL PHOTOGRAPH and authoritative geometry/palette reference. Image 2 is the CURRENT PAINTING to refine. Repaint this exact landscape in convincing, personal traditional oils. Preserve image 2 framing and the exact mountain skyline, every peak, ridge height, snowfield and foreground silhouette, cloud masses and small moon position. Use image 1 to recover the true cold midnight atmosphere. Keep exact 4:3 aspect ratio and composition. Do not shift, crop, enlarge or invent mountains.
Refinement: remove ALL yellow, orange, ochre, amber, brown and muddy gold from the clouds, snow and land. Rich deep midnight blue, Prussian blue, indigo and restrained slate blue; snow and cloud light is cold pale silver-blue, not cream. Tiny moon is softly painted pearl, not a golden disc. Preserve its small size and x42%, y21.4% position.
PAINT HANDLING MUST VARY WITH SUBJECT. Sky: broad, thinly brushed quiet passages with subtle uneven pigment depth, very few visible stroke boundaries, rich darkness and restful negative space, no repetitive scratches or diagonal streak pattern. Clouds: delicate softened edges, blended blue-grey masses, lost edges in shadows, very restrained silvery tops. Mountains: confident directional flat-brush marks following the actual geological planes, crisp broken strokes of cold snow over deep translucent blue shadows, a few sparing impasto accents on ridge edges. Leave some shadow areas barely worked. Observe the reference's specific mountain shapes. Do not outline everything, do not make uniformly jagged highlights.
This should look like a carefully observed intimate oil sketch painted from the owner's Himalayan photograph, with selective detail, varied brush sizes and quiet depth. No uniform oil-paint filter, no embossed texture covering everything, no palette-knife confetti, no smooth glossy digital illustration. Use restrained natural asymmetry in pigment and edges, never distort composition. Do not add stars to this mountain layer; the starfield is a separate layer. No aurora, galaxy swirl, new objects, people, text, signature, border or watermark. Preserve all geometry precisely.

## Sky edit prompt

Use case: style-transfer. Asset type: refined star-sky background texture for an EXISTING midnight Himalayan oil painting website.
Image 1 is the CURRENT PAINTED STAR SKY to edit. Image 2 is the ORIGINAL NIGHT PHOTOGRAPH, a palette and organic star-distribution reference only. Retain image 1 framing, aspect ratio 1560:1008 and broad tonal placement, and the recognizable small blue cluster near x54%, y45%. Sky only, continuing down to the bottom; DO NOT include mountains or moon from image 2.
Repaint as an intimate, restrained traditional oil nocturne in deep Prussian blue, midnight blue, indigo and charcoal blue, subtle translucent slate variation. Remove every warm gold/brown/ochre mark. Crucial: REMOVE THE EXISTING REPETITIVE DIAGONAL RAKED TEXTURE. Use broad thin soft brush passages, lost and found edges and occasional barely visible cross-brushed pigment; no embossed swirls, repeating bristle scratches, diagonal rain pattern or blanket canvas noise. Rich subtle pigment depth with quieter nearly unworked dark areas, not a flat gradient and not noisy detail everywhere.
REDUCE the number and brightness of the painted stars substantially (roughly half as many apparent bright marks). Preserve a living celestial night: mostly extremely faint varied blue-grey tiny dabs, irregular sizes, just a few clear silver points. Uneven density and brightness inspired by image 2, loose areas of faint natural clustering separated by quiet dark negative space, especially around the upper-middle where a name is overlaid. Lower left should be especially quiet. No regular spacing, no identical crisp pinpoints, no giant glowing stars, no flare crosses, no shooting stars baked into this asset. Small blue cluster remains subtle, not neon. Painterly restraint and selective finish; the painter leaves space for the darkness. No new composition, no clouds with warm light, no aurora, nebula, fantasy, text, signature, border, people or objects.

