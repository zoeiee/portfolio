# Shared fresh-blue tonal clarity

The original mountain and sky assets, framing, silhouettes, texture, typography and camera system are unchanged. No replacement artwork is generated. The underground treatment and its warm practical light sources retain their existing settings.

`LandscapeToneDefinitions` supplies two static sRGB colour responses:

- The mountain curve opens existing coloured shadows and midtones while anchoring black at zero and white at one. Its slightly different RGB responses reveal the source's slate, blue and quieter neutral planes. A restrained mountain-only chroma adjustment preserves colour information. There is no pale shadow-floor offset or lowered-contrast grey wash.
- The sky has a separate blue-biased response that makes the existing paint clearer and more luminous. Each channel retains white at one, with only a very small dark-blue floor. The moon, procedural star field, shooting-star logic and animation timings are untouched.

The definitions live outside `.scene-content`, so the continuous-world camera's existing scene clone resolves the same filter IDs throughout travel and return. It does not duplicate definitions or maintain an independent palette. Both the fixed mountain image and moving cloud paint use the same surface curve; the sky alone uses the sky curve. Colour transforms are computed by the browser without React animation updates.

The CSS custom properties and original atmospheric gradients in `app/globals.css` remain the shared control point. The sky-foundation colours are fresher blue, and existing dark edge/foreground shading is reduced moderately. These are secondary to selective tonal modelling; global brightness, desaturation and flattened contrast are not used as the main correction. No new glow, blur, shape, layer animation or uniform colour overlay is introduced.

Checkpoint `checkpoint/before-fresh-blue-20261210` preserves the restored pre-correction design. Desktop/mobile comparisons, camera continuity, chamber navigation, frame timing and production checks verify the implementation.
