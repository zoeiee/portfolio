# Beneath the Mountains — artwork provenance

Tool: built-in imagegen (not CLI). The application uses the optimized local asset `public/images/works/beneath-mountains.webp`. References are artistic guidance, not copied application assets. The plate is an illustrative metaphor and does not assert geological or research facts.

Reference roles: the user's block cutaway for irregular cavities; antique geological plate for hand-hatched contours and mineral washes; cavern reference for expressive rock surfaces only; twilight mountain reference for the night atmosphere. The separate expansion diagram guides the data model rather than the artwork's appearance.

## Initial generation prompt

Use case: scientific-educational / original geological illustration asset.
Create ONE exceptionally detailed landscape image, approximately 1800 by 1125, to form an interactive website world called Beneath the Mountains. NO text, lettering, numbers, legends, labels, borders or watermarks anywhere. This is an illustrative metaphor, not a claim of geological accuracy.

Reference roles: Image 1 guides the natural irregular cutaway geology and cavities; Image 2 guides antique scientific engraving, muted blue, pale mineral green, restrained dusty rose strata and fine hand-drawn hatching; Image 3 guides ONLY the expressive painterly ink rock surfaces and spatial depth, NOT its furniture, machinery or fire; Image 4 guides the Himalayan midnight-blue atmosphere above the surface. Combine these into an ORIGINAL composition, do not copy an existing image.

Composition essential for interaction: The entire broad Himalayan mountain massif is sliced vertically to reveal a huge frontal geological section. The highest snowy crest is right of center at x63%, y18%; lesser irregular snowy peaks descend toward the left at y34%. Only the upper 15-30% of the image is deep blue night sky. The mountain's rock section fills the entire lower 70-80%, extending beyond left, right and bottom edges. This must be an enormous landscape that fills a viewport, not a small cutaway block floating on white. A very narrow side facet on the right can show depth.

Exactly TWO large, irregular natural chambers are revealed within the layered rock. Chamber 1 is an elongated asymmetrical arched pocket centered around x33%, y56%, about 25% image width and 18% height. Chamber 2 is a deeper wider basin-like cavity centered around x69%, y75%, about 29% image width and 20% height. Each has an open light mineral ivory interior with broad clean negative space for a future project label, irregular dark slate ink edges, chipped natural ledges, softly shaded rock walls. No circles, no portals, no rectangular rooms. A narrow winding geological passage can connect them. Do not add additional chambers. No furniture, people, equipment, plants or crystals.

Art direction: a beautiful highly resolved hand-drawn geological book plate, expressive fine steel-pen and graphite lines with softly laid watercolour mineral washes. Varied line weight, precise irregular strata, folded sediment, metamorphic foliations, gently exposed faults and careful directional hatching. Snowy surface and small twilight mountain shapes preserve the Himalayan identity. Interior rocks are slate blue-grey, subdued celadon, chalky neutral ivory and a very restrained dusty rose seam. Distinct atmospheric depth; authentic restrained antique scientific illustration, natural and slightly imperfect, generous quiet areas among intricate rock work. Fine enough to look beautiful when zoomed into the chambers. No universal noise filter, yellow parchment, sepia, excessive brown, neon, luminous cave walls, glowing edges, fantasy-game caves, shiny vector art, perfect triangular mountains, abstract geometric infographic or 3D rendering. The chambers should look like natural negative spaces within the SAME continuous illustration. No written content: leave all text for real HTML.

## Resolution refinement prompt

Edit this exact geological mountain illustration for a high-resolution interactive artwork. Preserve the entire composition, both cavity shapes, their exact positions, the skyline and every colour relationship. The only change is resolution and fine drawing quality. Deliver a 3840 × 2400 pixel landscape image (4K wide), with extremely crisp fine steel-pen hatch lines, directional rock strata and delicate graphite marks visible even when a visitor zooms into the cavities. Keep all drawing imperfections and the soft mineral watercolour wash. Keep the cream mineral cavity interiors quietly neutral, slightly cooler rather than yellow. Preserve the original hand-drawn character; do not apply sharpening halos or uniform filters. No added objects, no new cavities, no text, no redesign, no changed framing, no blur. This is the SAME scientific illustration, resolved at 4K for close inspection.

## Chamber close-up prompts

Two independent built-in imagegen edits use the refined mountain plate as their input. These close-ups resolve the drawn rock at the scale seen inside the cavities, rather than relying on an enlarged overview bitmap. The source plate and close-ups have native output dimensions around 1.6K wide; the requested 4K resolution was not returned by the tool. The application does not upscale or label them as 4K.

The exact prompt template used for each close-up is below, with substitutions in the table:

| number | where | shape |
| --- | --- | --- |
| 1 | upper-left | low elongated arch and its lower right sloping entrance |
| 2 | lower-right | wide bowl-like basin, with a higher scalloped rock rim on the right |

> Create a tightly reframed, high-detail close-up of chamber {number} from this exact illustrated geological mountain. This is an edit/crop of the existing scene, not a redesign. Target is the {where} cavity. Preserve its {shape}, the distinctive surrounding folded slate-blue and sage-grey rock ledges, the pale neutral mineral interior and antique pen-and-watercolour medium. Reframe this ONE cavity to fill the entire landscape 16:10 image: the irregular rock rim occupies about 10–20% around the edges; the quiet pale neutral interior occupies the central 70%. Render genuinely fine crisp pen hatching and intricate directional fractures in the rock at this close-up scale rather than a blurry enlargement. The center is clean natural negative space, without markings or tiny fake writing, slightly cool ivory not yellow. Show enough of the uneven rock overhead and the stepped floor to feel inside this same cavity. Do not add objects, equipment, furnishings, stalactites, crystals, fire, glow, portals, new caves or new colours. Do not make a rectangular paper page or frame. No text, labels, captions, symbols, charts, equations or watermarks. This is an empty project chamber in a living scientific illustration, not a furnished room or a game. Preserve the original asymmetry and the same natural rock forms.

## Final application assets

- `public/images/works/beneath-mountains.webp` — full mountain section.
- `public/images/works/chamber-1.webp` — first chamber close-up.
- `public/images/works/chamber-2.webp` — second chamber close-up.

All three are project-bound assets produced using built-in imagegen and stored in the repository. The browser decodes them before the entry begins. No external image service is used at runtime.
