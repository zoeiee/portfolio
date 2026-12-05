import { seededRandom } from "../scene-math.ts";
import { CRIMSON } from "./config.ts";

export const clamp = (x: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
export const smooth = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
export function flightAt(elapsed: number, reduced = false) {
  const progress = clamp(elapsed / (reduced ? CRIMSON.reducedDuration : CRIMSON.entryDuration));
  const t = progress;
  const camera = t * t * t * (t * (t * 6 - 15) + 10);
  const speed = reduced ? 0 : 30 * t * t * (1 - t) * (1 - t) * CRIMSON.travelDistance / (CRIMSON.entryDuration / 1000);
  return { progress, camera: reduced ? 1 : camera, travel: reduced ? CRIMSON.travelDistance : camera * CRIMSON.travelDistance, speed, opacity: reduced ? smooth(t) : smooth(t / 0.32) };
}

/** Buffered, stable world positions; no per-star CPU updates during rendering. */
export function createStellarField(count: number, kind: number) {
  const random = seededRandom(CRIMSON.seed + kind * 211);
  const data = new Float32Array(count * 8);
  const range = kind === 0 ? 680 : kind === 1 ? 200 : 95;
  for (let i = 0; i < count; i++) {
    const z = random() * range;
    let x = (random() - 0.5) * range * 2.2;
    let y = (random() - 0.5) * range * 1.65;
    // A loose, irregular distant association, separated by quieter space.
    if (kind === 0 && random() < 0.24) {
      x = (0.18 + (random() + random() - 1) * 0.29) * range;
      y = (-0.12 + (random() + random() - 1) * 0.2) * range;
    }
    const light = random() ** 3.4;
    data.set([x, y, z, random(), 0.45 + light * 2.0, 0.08 + light * 0.85, random(), random()], i * 8);
  }
  return data;
}
export function createNoiseVolume(size = CRIMSON.noiseSize) {
  const random = seededRandom(CRIMSON.seed + 891);
  return Uint8Array.from({ length: size ** 3 }, () => Math.floor(random() * 256));
}

export function volumeSize(width: number, height: number, budget: number) {
  const scale = Math.min(1, Math.sqrt(budget / (width * height)));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}
