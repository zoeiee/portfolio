# Revision 2 — landscape framing

Checkpoint before this revision: `16e80b1`, tag `checkpoint/before-room-revision-2-20261205`.

The supplied source is 1500 × 1221, not square. It remains preserved at `vidal-2.jpg`, `assets/room/vidal-2-original.jpg` and `public/images/room/vidal-2.jpg`.

The built-in ImageGen tool produced a horizontal outpaint (1758 × 894). Master: `assets/room/room-landscape-extension-v2.png`. Serving asset: `public/images/room/room-landscape-extension-v2.webp`. No CLI image-generation fallback was used.

The generated centre is not used to replace the original architecture. A separate native-sized original image is rendered over it. The outpaint supplies the outer surroundings on a 2400 × 1221 virtual canvas, extending 450 image-space units on each side. Only a 12-unit edge feather blends the outer painting boundaries; important furniture and the six interactive surfaces remain in the original layer. Thus the approved central architecture and its local object coordinates are retained, without stretching the source or zooming away its furniture.

The same camera transform maps the original painting, lighting paths, Mirror clear window, and HTML touch targets. Desktop overview fits the complete central painting vertically and uses the new surrounding architecture to fill the side space. Portrait overview contains the original centre. Focused compositions can pan into the extensions to leave room for reading. All timing and the mountain opening are retained.

## Final built-in edit prompt

Use case: compositing / precise outpainting edit.
Edit target: the supplied 1500 × 1221 painted Impossible Room image. This exact artwork is the fixed central scene of an interactive website.
Primary request: extend ONLY the left and right surroundings horizontally to create a seamless wide landscape painting, about 2400 × 1221 (approximately 2:1). Keep the complete original 1500 × 1221 composition in the central 62.5% of the new canvas, at x450..1950 and y0..1221, same proportions and vertical extent. Do not crop, stretch, recompose, zoom, or repaint its architecture.
INVARIANTS: retain the exact original upside-down bed and green blanket on the ceiling; upside-down woman and laptop desk at upper right; upper-right shelving and its books; original hanging plants, lamps and all cats; upright seated woman and sofa, red armchair, coffee table, black beanbag; every wall picture including the central blue glass frame. Keep their silhouettes, spacing, scale, colour and positions relative to one another. No duplicated or removed figures, no moved furniture.
Outpaint only the outer horizontal margins: continue the left window wall and floor perspective into softly lit blue-grey architectural space; continue the right wall/window framing, shelves at the edge, ceiling and floor into subdued surrounding architecture. Match the original impossible upside-down interior relationships without adding attention-grabbing furniture. Preserve the reference's painterly brushwork, slate/teal shadows, pale grey-blue surfaces, restrained warm lamplight and handmade texture. Seamless continuity across the original edges, no visible vertical transition lines, no mirrored or repeated strips, no blur fill, no black bars.
Preserve the original central composition as precisely as possible; all interactive targets are anchored to it. No new room concept, no extra people, no extra cats, no text, UI, border, watermark or graphic embellishments. Only faithful architectural outpainting.
