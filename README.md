# Aditi Jha — A Personal Universe

Phase 01: a full-viewport Himalayan night scene, now rendered with oil-painted edits of its original photography, with four mountain gateways. Next.js App Router, React, TypeScript, Tailwind CSS, and Canvas 2D. No animation library or WebGL dependency. The four destinations are intentional placeholders.

## Run locally

```sh
npm install
npm run dev
```

Open **http://127.0.0.1:3000**. Next.js Fast Refresh updates the running preview. Stop the server with Ctrl+C. No site has been published.

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm start
```

Production uses the bundled Webpack compiler: Turbopack's production CSS worker could not bind its local port in this environment. Development retains Turbopack and hot reload. Production is prerendered; no external API, font service, or remote image is required.

## Photography and limitations

Only three photographs were supplied, although the brief describes five. The actual first attachment is landscape (4944 × 3708), rather than portrait. It remains the mountain and atmospheric foundation. Its original mountain shapes and aspect ratio are preserved; some lower foreground is cropped to give the sky breathing room. On mobile the same photo receives a closer, separately mapped crop.

The third attachment supplies additional **sky texture only**. Its mountains are excluded. The current oil treatment uses two ImageGen style-transfer edits of these sources: a mountain/cloud painting and a matching painted star sky. The existing photo aspect ratio, mountain transforms, responsive crop, and category anchors are retained. This is a stylistic repaint of the source formations, not a different landscape or a panoramic extension. Brush edges are an artistic interpretation rather than a pixel-identical photographic trace.

The small moon is cropped from the painted mountain asset at its existing viewport location. Its crop scale compensates for the broader painted brushwork. Clouds remain in their original region and are held still. Muted ivory meteor/impact colours harmonize with the paint; all scheduling and interaction logic is unchanged. Original photo assets remain available for restoration.

Untouched inputs are in `assets/originals/`; browser assets are in `public/images/`. The second portrait reference is preserved but is not used as a second landscape in the scene.

Full painted PNGs and the exact generation prompts are in `assets/painted/`; optimized `moonlit-mountains-oil.webp` and `star-sky-oil.webp` are in `public/images/`. Generation used the built-in ImageGen tool. See `assets/painted/ART-DIRECTION.md` for input roles and prompts.

## Adjust the scene

Art direction is collected in **`lib/scene-config.ts`**. Fractions in `anchor`, `mobileAnchor`, and `RIDGE` refer to coordinates within the original photo (0–1), not the viewport. `lib/scene-math.ts` performs the responsive mapping.

| Adjustment | Setting |
| --- | --- |
| Background photograph | `SCENE.photograph`, `photographAspect`; replace the local asset and retrace `RIDGE`/anchors for a different photo |
| Mountain position and crop | `ridgeViewportY`, `mobileRidgeViewportY`, `highestRidge`, `mobilePhotoWidth`, `mobilePhotoOffset` |
| Moon placement | `moon.viewportX`, `moon.viewportY`; crop origin is `sourceX`, `sourceY`; painted crop size is `textureScale`; halo is `haloOpacity` |
| Cloud atmosphere | `atmosphere.cloudDensity` controls the atmospheric wash; cloud shapes/density within the original photo require a replacement image |
| Photographic stars | `atmosphere.photographicStarOpacity`; `.photographic-stars` blend/contrast in `app/globals.css` |
| Procedural stars | `stars.desktop`, `stars.mobile`, `stars.opacity`, `stars.twinkleFraction`, `stars.seed` |
| Meteor frequency | `meteors.ambientInterval`, `targetInterval`, `firstTarget` (milliseconds) |
| Meteor speed | `meteors.duration` (milliseconds; smaller values are faster) |
| Navigation positions | `CATEGORIES[].anchor`, `mobileAnchor`; `lift`/`mobileLift` set the label's height above its marker |
| Impact and label glow | `meteors.glowIntensity`, `impactDuration`, `labelGlowDuration`; `.gateway-label` text shadows in `app/globals.css` |
| Galaxy transition | `galaxy.duration`, `reducedDuration`, `particles`, `mobileParticles` |
| Typography and colour | `app/globals.css` CSS variables and scene selectors |

## Animation, access, and future sections

`lib/sky-engine.ts` owns one requestAnimationFrame clock for stars, meteors, impacts, and label illumination. A meteor's actual arrival reveals and illuminates its category. Each shuffled cycle includes all four categories, introduced within about 12 seconds. ResizeObserver recalculates both the photo and target coordinates; in-flight meteors are cleared on resize. Stars have seeded positions; the canvas DPR is capped at 2. Visibility changes suspend the clocks, and cleanup cancels frames and observers. Optional diagnostic attributes on `<main>` record the last meteor arrival and recent sky FPS.

The four labels are readable and available immediately, with larger invisible hit areas. Buttons support Tab, Enter, and Space. Destinations receive keyboard focus, contain Tab focus, support Escape, and restore focus to the originating gateway. Pause the sky with the footer control. Device `prefers-reduced-motion` stops the continuous sky and uses a short fade instead of spatial travel. Hidden pages do not accumulate animation time.

`components/scene/LandingScene.tsx` coordinates the selected category, placeholder, and return. Replace the destination branch with future category components keyed by the stable `CategoryId` values. No destination content beyond the placeholders has been built.

## Verification

Automated checks cover deterministic stars, complete reveal cycles, exact meteor endpoints, responsive target bounds, source aspect ratio, DPR capping, synchronized arrivals/reveals, pause/resume, hidden-page suspension, resize, and cleanup. Browser checks cover live rendering, the requested desktop/mobile dimensions, all four category journeys and return controls, keyboard activation, Escape, and focus restoration. Device-level reduced-motion emulation is not exposed by the available browser tools; its pause/clock path is covered by the engine test and manual pause control.

## My Works — Beneath the Mountains

The current My Works implementation is an illustrated geological cross-section with two unpublished project chambers and progressively deeper content layers. It replaces the earlier notebook and whiteboards. Open `/#works`; add real project content in `data/projects.ts`. See [the implementation guide](docs/MY-WORKS-GEOLOGY.md) for placement, deep links, accessible navigation and artwork provenance.
