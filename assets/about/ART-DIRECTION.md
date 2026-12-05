# About Me — Crimson Nebula

Checkpoint before feature implementation: `507120b`, tag `checkpoint/before-about-me-galaxy-20261205`. Only About Me is replaced. The other three destinations still use the unmodified original GalaxyTransition and destination markup.

All three supplied references were inspected: the first informs crimson emission edges and ruptured cavities; the second informs absorbing dust pillars and internal illumination; the third informs burgundy shadows, irregular stellar associations and negative space. Original material created using the built-in ImageGen tool. Reference screenshots are not served as wallpapers.

Master: `assets/about/crimson-gas-material.png`. Serving asset: `public/images/about/crimson-gas-material.webp` (1774 × 887, about 249 KB). The asset intentionally has no stars.

## Rendering

The shader integrates emission and absorption through a 3D density field using a filtered 32³ noise volume, a warped high-frequency gas material, a curved cloud envelope, depth-varying dust and localized internal light. Camera rays, density and extinction change continuously. Fine material is projected onto the mean cloud surface to preserve filaments rather than average them into radial streaks. Gas motion, lighting and dust depth vary locally; the rendering is a textured volume approximation, not a full physical scattering simulation.

Stars and foreground dust are independently buffered world-space instances. Far stars render behind absorbing gas; nearby stars and dust render in front. Entry and idle share the same renderer and camera. No per-particle React components or CPU position updates are used. The volume renders to a bounded lower-resolution framebuffer; stars render at the current adaptive canvas resolution. Controls expose Automatic, High detail and Lower detail. Background tabs suspend the clock; reduced motion renders a held view; Pause motion freezes it; leaving releases all buffers, textures, queries, observers and listeners. Startup cancellation prevents React development remounts from sharing/discarding a WebGL context.

A visibly identified, lower-detail Canvas 2D fallback animates gas strips and depth stars only if WebGL 2 is unavailable or the context is lost. It is not equivalent to the volume renderer.

Settings: `lib/about-galaxy/config.ts`. Shader: `lib/about-galaxy/shaders.ts`. Lifecycle, timing, adaptive quality and GPU timers: `lib/about-galaxy/renderer.ts`. The content placeholder is limited to “About Me” and “Introduction coming soon.” in `components/about/AboutGalaxy.tsx`.

API references: [WebGL 2 texture volumes](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext/texImage3D), [instanced drawing](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext/drawArraysInstanced), [asynchronous GPU timing](https://registry.khronos.org/webgl/extensions/EXT_disjoint_timer_query_webgl2/).

## ImageGen material prompt

Use case: style-transfer and compositing. Asset type: STAR-FREE nebular gas/dust material for a real-time volumetric WebGL environment, not a finished website screenshot.
All three input images are artistic references. Transform their compatible characteristics into ONE original, richly detailed astronomical nebular material. Image 1: use luminous crimson filaments around dark cavities and irregular scarlet gas edges. Image 2: use intricate silhouetted dust pillars, fractured dark lanes, internally lit gas; replace its orange/gold with crimson and deep scarlet. Image 3: use its burgundy/raspberry shadows, wispy multiscale dusty structures, profound near-black negative space and restrained illumination.
Create an ORIGINAL asymmetric landscape composition, wide 2:1 aspect ratio, high resolution. Main complex cloud formation runs from lower-left through middle-right to upper-right, with a loose ruptured dark cavity at x63%, y48%, NOT a perfect circular ring. Rich crimson/burgundy red gas with intricate thin silver-rose/scarlet illuminated edges and black branching dust; bright dense knots, dim veils and exceptionally fine irregular astronomical filaments. Preserve dark negative space across upper-left and far-right edges. Deep 3D-looking layers, real astronomical texture, local internal illumination, sophisticated high contrast. Keep bright areas localized; mostly deep reds and near-black. Avoid uniformly saturated red coverage.
REMOVE ALL STARS and star points: it is essential this be a STARLESS GAS TEXTURE, because all stars will be rendered separately in 3D and move independently. No planets, star diffraction spikes, text, frame, watermark, recognizable copied astronomical object, UI, galaxies with spiral arms, aurora, neon, laser streaks or bright blue/cyan. No orange/yellow/golden cast. Do not paste the references together or recreate their exact outlines. This material should contain deep black absorbing dust and luminous intricate crimson gas only, without a hard boundary or visible frame. Photoreal astronomical richness, fine irregularity, no smooth generic fractal spirals, no uniform noise filter.

