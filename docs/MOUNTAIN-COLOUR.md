# Shared midnight-blue lighting

This refinement changes no image files. The original mountain asset, its silhouettes, placement and textures remain byte-for-byte unchanged.

The shared treatment lives in `app/globals.css`:

- `--surface-paint-filter`: a small midtone lift, richer existing blues and slightly reduced contrast to open the deepest shadows.
- `--surface-vignette-opacity` and `--surface-shade-opacity`: less darkening at the scenic edges and foreground, revealing slopes without brightening the sky indiscriminately.
- `--mineral-paint-filter`: a complementary restrained lift for underground stone, preserving mineral variation and the warm practical cave lights.

Both the fixed mountain image and the drifting painted cloud layer use the same surface treatment. The continuous-world camera reuses those actual elements and their computed CSS custom properties; it has no separate surface colour filter. Extended atmospheric gradients read the original computed paint rather than maintaining an independently configured palette. Typography, moon lighting, star generation and shooting-star timing are untouched.

No uniform blue overlay, new glow, light source, blur, replacement illustration or animation is introduced by this colour adjustment. Matching desktop and mobile before/after screenshots and the full camera traversal are verified in local QA.
