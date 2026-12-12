# Contact Me — exact uploaded winter cabin

The final scene uses `public/images/contact/uploaded-winter-cabin.png`, copied byte-for-byte from the supplied cabin attachment. SHA-256: `b76f2098a109668ebc0bad08ec32d940f3d05e3d863e396e4f07c746f9b63180`. Its native resolution is 540 × 268. No new illustration, AI generation, recolouring, mirror, blur fill or image zoom is used. Landscape framing fills the viewport while retaining the entire cabin; mobile shows the complete original image with a thin bottom-edge blend into a complementary surround. No CSS colour filter is applied. The original painted smoke is left untouched.

`lib/contact/story.ts` coordinates a single active-time timeline: homepage → shooting star (0–1.2s) → snowy multiplane journey (1.2–2.8s) → tree-motivated cabin reveal (2.8–3.8s) → contact information (3.8–4.5s). The star warms into a small golden anchor and meets the measured window position. Lightweight pine cutouts sampled from the same uploaded image are transitional foregrounds only. The final image has no transform track and remains still. Snow and a very small window-light variation continue after arrival. Return uses passing snow/trees and the fading golden anchor, without a picture zoom. The outgoing homepage remains mounted until arrival and its original inline label styles are restored on exit.

One timestamp clock controls story and weather without per-frame React updates. Hidden documents pause the clock. Reduced motion uses a brief dissolve and still weather. Mobile stacks the complete original image above selectable contact details and permits normal, bounded scrolling for the résumé. No cabin/window clicks or extra navigation are needed.

## Actual details and private résumé

`data/contact.ts` holds the supplied name, email, LinkedIn and GitHub destinations. Visible destinations are the actual addresses rather than generic menu labels. Email is mailto; web/PDF links use secure new tabs.

The supplied `resumee.pdf` is read from the existing local file selected by the single `PORTFOLIO_LOCAL_RESUME` entry in ignored `.env.development.local`. The original PDF is not rewritten or copied into the repository. `/local-resume.pdf` serves its original bytes; `/local-resume-preview.png` uses Poppler (`pdftoppm`) to render its first page directly into memory. The preview cache keys the file path, modification time and size, so replacing the configured PDF refreshes both presentations. The compact image is visible on arrival and opens the complete original PDF optionally.

Both endpoints are restricted to loopback requests in development, return private/no-store responses and always return 404 in production. No temporary PDF or derived thumbnail belongs in public assets, Git, or production tracing. The client omits the unapproved résumé in production. Publishing a final résumé remains a separate approval.

## Recovery and scope

Checkpoint: `checkpoint/before-contact-story-20261213`. The rejected generated Contact Me images, zoom camera and unused sketch component were removed. Homepage art, palette, typography and shooting-star code; About Me; My Works architecture/chambers/scroll limits; and A Bit of Life are preserved.
