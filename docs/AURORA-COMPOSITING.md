# Aurora alpha and compositing repair

Checkpoint: `checkpoint/before-aurora-compositing-fix-20261210`.

## Reproduction and cause

The old shader emitted straight RGB, even where alpha rounded to zero. An isolated 1117 × 698 frame contained approximately 53,748 fully transparent pixels with nonzero RGB, reaching 213/255. Its RGB image showed the same large support shapes that were invisible in the alpha image. The renderer requested `premultipliedAlpha: false`, relying on a conversion at the canvas/compositor boundary.

Normal standalone Chrome and WebKit honoured that request. A controlled capture that consumed the same frame as premultiplied reproduced the cyan-white patches: full RGB was added to the background despite negligible alpha. Hard shader support branches and the polygon ridge clip then made those exposed regions look sharply bounded. This reproduces the representation mismatch evident in the supplied screenshot without claiming access to the embedded preview's internal compositor.

## Technical correction

- The WebGL canvas now requests premultiplied alpha, and the fragment writes `vec4(colour * alpha, alpha)`. Transparent pixels contain zero RGB; every stored colour channel is bounded by alpha. This is applied once, after emission accumulation and the continuous transparency envelope.
- Fixed-function blending is explicitly disabled; the aurora uses normal browser source-over compositing. There is no additive CSS blend on the aurora.
- The per-pool binary support bounds and polygon ridge clip are removed. A smooth upper-sky envelope reaches zero before the measured title begins. The early shader exit occurs only after that continuous envelope is already zero.
- The GPU and Canvas 2D fallback share the same noise lattice, geometry, time and transparency. ImageData uses straight RGBA because Canvas 2D handles its own premultiplication; zero-alpha bytes are explicitly zeroed.
- The scene order is sky, aurora, photographic stars, moon, original clouds, original mountain paint, existing atmosphere/shadows, foreground star/meteor canvas, then typography and navigation. The My Works surface and one-time About entrance snapshot use the same order.

No source landscape image, palette filter, font, navigation position, shooting-star timing or cave artwork was changed. No new dark overlay or blur was added to conceal the defect.

## Placement and live movement

The final placement instruction supersedes the earlier horizon placement. Two asymmetrical light formations sit primarily in the top 20–25% of the viewport, dissolving before the title. Coherent nonperiodic folds move laterally; warped ray coordinates and independently varying ray heights avoid an evenly spaced comb. Light intensity and restrained green/icy-blue colour vary within the formations, with small violet and creamy highlights. Visible change is verified at six seconds and over a continuous thirty-second run.

## Browser checks

Local evidence and scripts are retained in the ignored `qa/aurora-compositing` folder:

- Old raw RGB/alpha images and the controlled alpha-mismatch reproduction.
- Thirty-second desktop/mobile animation runs in Chrome and WebKit, with meteor arrivals and captures at 0, 6, 12, 20 and 30 seconds.
- Separate warm frame-timing samples without screenshots/readback/build activity, so screenshot encoding stalls are not misreported as runtime lag.
- Pixel checks at multiple phases, DPR 1/1.5/2/3, portrait/landscape resizes, premultiplied invariants and agreement between GPU and CPU fields.
- Exact lower-scene pixel comparisons with the aurora shown/hidden, plus pause/resume and matching phase/envelope during My Works travel.
- Responsive navigation, project chambers, other section routes, reduced motion and WebGL-loss fallback checks.
