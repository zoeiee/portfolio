# Targeted mountain-world repair

This records the earlier repair. Its colour curves and compositor aurora have since been superseded by [WINTER-NIGHT.md](WINTER-NIGHT.md); panoramic geometry and scroll-boundary repairs remain in place.

Checkpoint: `checkpoint/before-targeted-mountain-repair-20261210`.

## Painting and continuity

The homepage source painting is unchanged. Its mountain-only RGB curve now preserves more blue and blue-green pigment instead of lifting red most strongly towards grey. The existing sky curve is unchanged; clouds retain their previous response.

My Works uses `public/images/works/surface-panorama.webp`: the built-in imagegen tool outpainted only the surroundings. `scripts/prepare-surface-panorama.mjs` registers and colour-matches those outer wings, then copies every decoded original pixel into the centre at full native resolution and encodes losslessly. The expanded view paints this as one layer; the original DOM rectangle remains registered to the same camera coordinates. There are no lateral fade masks, mirrored/repeated mountains or blur extensions. Existing atmospheric gradients, including the vignette, extend through the wider world.

## Motion and bounds

Slow sky/cloud movement and a restrained, softly feathered teal aurora use compositor transforms/opacity. Static feathering is rasterized inside the moving wrapper. The meteor loop no longer writes four inherited root CSS properties every frame. Meteors follow a restrained curved, eased path; actual visible elapsed time replaces the 50ms clock cap. Pause, hidden-page suspension, exact target arrival, label glows and reduced motion remain supported.

The map extent clips transformed overflow so native scrolling cannot exceed the real scaled map. It ends with “More projects upcoming.” after the two current chambers. Extra lower-rock paint only fills a tall viewport; it does not create unbounded scrolling. Chamber placement, content and warm lighting are unchanged.

The About Me peel samples the same current tones and aurora once before playback, instead of using stale hardcoded dark colours. Its room, text and interaction structure are unchanged.

## Generated asset provenance

Mode: built-in `image_gen.imagegen` edit, not CLI fallback.

Final asset: `public/images/works/surface-panorama.webp`.

Final generation prompt:

> Use case: compositing / landscape outpainting. Edit target: the supplied existing oil-painted Himalayan night landscape. Create a WIDE PANORAMA, aspect ratio exactly 8:3 (twice the input width at the same height). The supplied entire 4:3 painting must occupy the EXACT CENTRAL HALF of the result, at x=25% to75%, unchanged in geometry, size, mountain silhouettes, ridge positions, clouds, existing moon, palette and brushwork. Extend ONLY the left and right edges by 25% of final width each, continuing the same slopes, snow forms, cloud bank and sky naturally. No vertical rescaling, no reframing, no cropping, no new central mountains. The new sides should connect precisely at the existing edges with directional oil brushwork and rich natural midnight blue / blue-green mineral shadows, retaining darker crevices and snowy blue highlights. At the left edge continue the low dark forested foreground slope and distant snow mountains into the left wing. At the right edge continue the existing tall blue slope into the right wing naturally. Upper sky remains deep clear blue, restrained painted stars, no additional moon. This is a technical panoramic extension for a continuous web camera reveal, not a redesign: preserve the original central painting completely. No edge fade, no blur, no vignette at outer edges, no borders, no text, no aurora, no added objects, no warm yellow lighting, no changes to central content.

The generated central pixels are not relied on: the exact original is reinserted by the preparation script. A regression test verifies all central pixels after decoding.
