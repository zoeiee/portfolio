# Shared mountain and sky colour

The approved homepage palette, image assets, filters, opacity, layout and typography are unchanged. The aurora renderer, shader/fallback files, React component, CSS, clone hooks and entrance-snapshot hooks have been removed completely. Painted sky/cloud drift, stars, moon and shooting-star interactions remain.

## One surface lighting treatment

The original homepage and expanded My Works painting already contain identical decoded central pixels. Their asset paths and bytes remain unchanged. The homepage is the authoritative source for sky, haze, shadow and vignette colours through the shared `--surface-*-paint` and stop variables in `app/globals.css`. My Works inherits these appearance variables directly; only runtime geometry variables are frozen into the cloned view.

Previously My Works reconstructed linear gradients by replacing explicitly written percentage stops in computed CSS with pixel positions. Minification could omit default first/last positions. The implicit final stop then resolved against the extended layer height rather than the homepage height, changing the gradient and shadow response during camera travel.

My Works now renders the same authored gradient in a tile with the original viewport dimensions. It repeats only horizontally; a separate continuation carries its final colour below the original bottom without painting an extra layer over the original viewport. The vignette uses the homepage's exact colour stops and receives only geometry/origin overrides for the wider view. No independent palette, surface recolouring or new filter is introduced.

The panoramic registration, continuous camera path, underground architecture, project logic, cave images and warm practical lights are preserved. The About Me entrance simply captures the homepage without aurora; its room design and behaviour are unchanged.

## Verification

The approved homepage's authored backgrounds are compared in the same browser against the new shared definitions at desktop, mobile and tablet sizes. A second comparison uses the previous production build with only its aurora removed. My Works is inspected both at its normal overview and reprojected to the identical homepage pose; shared paint variables, filters and original central image pixels are verified.

Local captures, transition samples and browser checks are saved in ignored `qa/no-aurora` output. See [WINTER-NIGHT.md](WINTER-NIGHT.md) for the preserved palette assets and their original provenance, and [MOUNTAIN-REPAIR.md](MOUNTAIN-REPAIR.md) for the existing panoramic extension and map-boundary repair.
