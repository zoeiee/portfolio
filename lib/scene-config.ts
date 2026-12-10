export type CategoryId = "about" | "works" | "contact" | "life";
export type Point = { x: number; y: number };
export type Category = { id: CategoryId; label: string; anchor: Point; mobileAnchor: Point; lift: number; mobileLift: number };

/** All art direction and animation timing is collected here. Coordinates refer to
 * the ORIGINAL photograph, not viewport percentages. */
export const SCENE = {
  photograph: "/images/moonlit-mountains-winter-palette.webp",
  starPhotograph: "/images/star-sky-nocturne.webp",
  photographAspect: 4944 / 3708,
  highestRidge: 0.505,
  ridgeViewportY: 0.715,
  mobileRidgeViewportY: 0.755,
  mobilePhotoWidth: 1.6,
  mobilePhotoOffset: 0.43,
  mobileBreakpoint: 640,
  // Painted edits retain the source geometry. Only the moon's crop origin/scale
  // follows the painted asset; its position in the viewport is unchanged.
  moon: { sourceX: 0.419, sourceY: 0.214, viewportX: 0.78, viewportY: 0.205, haloOpacity: 0.12, textureScale: 0.62 },
  atmosphere: { cloudDensity: 0.66, photographicStarOpacity: 1 },
  stars: { desktop: 180, mobile: 88, seed: 17329, twinkleFraction: 0.24, opacity: 0.78 },
  meteors: {
    ambientInterval: [1400, 3000],
    targetInterval: [2300, 2900],
    firstTarget: 650,
    duration: [1000, 1400],
    maxActive: 3,
    impactDuration: 1150,
    labelGlowDuration: 1800,
    glowIntensity: 0.85,
  },
  galaxy: { duration: 1580, reducedDuration: 180, particles: 480, mobileParticles: 240, seed: 8831 },
} as const;

export const CATEGORIES: readonly Category[] = [
  { id: "about", label: "About Me", anchor: { x: 0.185, y: 0.675 }, mobileAnchor: { x: 0.262, y: 0.687 }, lift: 60, mobileLift: 54 },
  { id: "works", label: "My Works", anchor: { x: 0.459, y: 0.633 }, mobileAnchor: { x: 0.43, y: 0.645 }, lift: 66, mobileLift: 124 },
  { id: "contact", label: "Contact Me", anchor: { x: 0.631, y: 0.506 }, mobileAnchor: { x: 0.57, y: 0.566 }, lift: 58, mobileLift: 55 },
  { id: "life", label: "A Bit of Life", anchor: { x: 0.853, y: 0.532 }, mobileAnchor: { x: 0.68, y: 0.534 }, lift: 62, mobileLift: 138 },
];

// Traced landmarks from the supplied first photograph. The conservative sky mask
// stops added stars above the ridge, so no procedural light shines through rock.
export const RIDGE: readonly Point[] = [
  { x: 0, y: 0.677 }, { x: 0.025, y: 0.703 }, { x: 0.08, y: 0.717 },
  { x: 0.13, y: 0.744 }, { x: 0.155, y: 0.709 }, { x: 0.185, y: 0.675 },
  { x: 0.22, y: 0.70 }, { x: 0.25, y: 0.679 }, { x: 0.294, y: 0.672 },
  { x: 0.32, y: 0.686 }, { x: 0.35, y: 0.672 }, { x: 0.38, y: 0.663 },
  { x: 0.405, y: 0.658 }, { x: 0.43, y: 0.645 }, { x: 0.459, y: 0.633 },
  { x: 0.49, y: 0.633 }, { x: 0.52, y: 0.615 }, { x: 0.55, y: 0.584 },
  { x: 0.58, y: 0.55 }, { x: 0.605, y: 0.527 }, { x: 0.631, y: 0.505 },
  { x: 0.66, y: 0.517 }, { x: 0.69, y: 0.519 }, { x: 0.72, y: 0.534 },
  { x: 0.741, y: 0.52 }, { x: 0.77, y: 0.526 }, { x: 0.803, y: 0.523 },
  { x: 0.83, y: 0.527 }, { x: 0.853, y: 0.532 }, { x: 0.883, y: 0.548 },
  { x: 0.902, y: 0.529 }, { x: 0.92, y: 0.538 }, { x: 0.942, y: 0.548 },
  { x: 0.966, y: 0.519 }, { x: 0.98, y: 0.529 }, { x: 1, y: 0.538 },
];
