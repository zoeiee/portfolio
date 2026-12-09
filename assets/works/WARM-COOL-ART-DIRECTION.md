# My Works — warm/cool art-direction correction

The existing Beneath the Mountains architecture is retained: identical section geometry, two chamber positions, content, project data, layered routes, panning, history, camera timings and entrance. Only artwork, local asset references and the section's colour treatment change. The homepage, About Me, Contact Me and A Bit of Life are untouched.

The user's two new references are now the primary mood guides:

- The night landscape establishes midnight blue, twilight blue, blue-green mountain shadows, forest silhouettes, restrained stars and layered moonlit mist.
- The cave interior establishes locally motivated fire amber and candle warmth against dark smoky blue-grey stone. Its furnishings are not copied into the project chambers.

The pale engraving and ivory reading surfaces are replaced by painted rock and genuine dark interior depth. Chamber 1 uses an ember hearth at its lower-left edge; Chamber 2 uses a candlelit niche toward its right rim. Both reserve quiet, dark stone surfaces for readable muted ivory text. The light sources and their painterly falloff are part of the artwork, not CSS spotlights or whole-image grading filters. No extra animation engine, blur layer or continuous rendering loop is introduced.

Built-in imagegen edit mode was used. Each existing plate is an edit target; the references guide colour, material, atmosphere and lighting. Exact prompts are saved in `WARM-COOL-PROMPTS.json` alongside this document. Sharp performs WebP compression only, without creative recolouring or image filtering.

New versioned application assets:

- `public/images/works/beneath-mountains-night.webp`
- `public/images/works/chamber-hearth.webp`
- `public/images/works/chamber-lantern.webp`

Previous assets remain available and Git checkpoint `checkpoint/before-warm-cool-works-20261209` preserves the complete prior implementation. No artwork is fetched from an external service at runtime.
