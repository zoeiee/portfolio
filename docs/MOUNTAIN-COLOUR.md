# Shared luminous-evening lighting

This refinement changes no image files. The original mountain asset, its silhouettes, placement and textures remain byte-for-byte unchanged.

The shared treatment lives in `app/globals.css`:

- `--surface-paint-filter`: reduced blue saturation and softer contrast open the shadow floor and midtones while retaining directional brushwork and snow highlights. Brightness changes only slightly; a global brightness increase is not the main adjustment.
- `--sky-paint-filter`: gently opens the existing painted sky's dark values, without changing the sky image, its framing, the star engine or star animation logic.
- `--surface-vignette-opacity` and `--surface-shade-opacity`: substantially weaker darkening at the scenic edges and foreground makes the environment more open and less severe.
- `--world-shadow-tone` and the original sky-foundation gradient: softened slate-evening colours replace the near-black navy substrate. Existing atmospheric dark washes are also reduced.
- `--mineral-paint-filter`: complementary softer shadow contrast and quieter saturation in the geology retain the existing warm hearth and candle pools.

Both the fixed mountain image and the drifting painted cloud layer use the same surface treatment. The continuous-world camera reuses those actual elements and their computed CSS custom properties; it has no separate surface colour filter. Extended atmospheric gradients read the original computed paint rather than maintaining an independently configured palette. The underground viewport uses the same softened shadow colour. Typography, moon lighting, star generation and shooting-star timing are untouched.

No uniform blue overlay, new glow, light source, blur, replacement illustration or animation is introduced by this colour adjustment. Matching desktop and mobile before/after screenshots and the full camera traversal are verified in local QA.

Checkpoint `checkpoint/before-airier-evening-20261209` preserves the previous, more intense midnight treatment. This correction is limited to palette/lighting CSS and this documentation; scene geometry, camera code, assets, chamber structure and all other sections are unchanged.
