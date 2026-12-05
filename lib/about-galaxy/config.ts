/** About Me only. Homepage and the other destinations do not consume this file. */
export const CRIMSON = {
  material: "/images/about/crimson-gas-material.webp",
  seed: 90417,
  entryDuration: 2600,
  returnDuration: 1050,
  reducedDuration: 180,
  travelDistance: 105,
  palette: { shadow: [0.004, 0.001, 0.006], gas: [0.55, 0.025, 0.075], light: [1, 0.23, 0.3] },
  density: 1.12,
  luminosity: 1.2,
  evolutionSpeed: 0.012,
  stellarHalo: 0.18,
  pointerStrength: 0.16,
  stars: { background: 10000, foreground: 1800, dust: 680 },
  noiseSize: 32,
} as const;

export type Detail = "auto" | "high" | "low";
export const QUALITY = [
  { name: "low", dpr: 1, volumePixels: 150_000, steps: 18, starFraction: 0.48 },
  { name: "medium", dpr: 1.25, volumePixels: 340_000, steps: 26, starFraction: 0.75 },
  { name: "high", dpr: 1.5, volumePixels: 650_000, steps: 38, starFraction: 1 },
] as const;
