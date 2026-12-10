import { upperSkyComposition, type AuroraComposition } from "./model.ts";
import { lightNoise } from "./noise.ts";

const square = (v: number) => v * v;
const smooth = (a: number, b: number, v: number) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a * (1 - t) + b * t;
const defaultComposition = upperSkyComposition(1440, 900);

/** ImageData requires straight RGBA; the 2D canvas itself handles premultiplying.
 * Geometry, lattice, time and final transparency match the WebGL field. */
export function fallbackLight(x: number, y: number, time: number, composition: AuroraComposition = defaultComposition) {
  const envelope = (1 - smooth(composition.fadeStart, composition.fadeEnd, y)) * smooth(-.035, .018, y);
  if (envelope <= 0) return [0, 0, 0, 0];
  let weight = 0, r = 0, g = 0, b = 0;
  for (let k = 0; k < 2; k++) {
    const nx = x + time * (k === 0 ? .0045 : -.0032);
    const broadR = lightNoise(nx * 3.8, k * 7.2, time * .032), broadG = lightNoise(nx * 3.8, k * 7.2, time * .032, 1);
    const foldR = lightNoise(nx * 10.3 + 4.7, k * 3.1, time * .045), foldG = lightNoise(nx * 10.3 + 4.7, k * 3.1, time * .045, 1);
    const base = (k === 0 ? .153 : .108) + (broadR - .5) * .09 + (foldR - .5) * .035;
    const rise = base - y, flowX = nx + rise * (k === 0 ? .45 : -.32) / Math.max(.6, composition.aspect);
    const rayWarp = lightNoise(flowX * 12.7, rise * 3.2 + k * 11, time * .028);
    const rayX = flowX * 92 + (rayWarp - .5) * 13;
    const ray = lightNoise(rayX, k * 13.7, time * .065), rayG = lightNoise(rayX, k * 13.7, time * .065, 1);
    const groupR = lightNoise(flowX * 19.4 + 11.7, k * 4.9, time * .035), groupG = lightNoise(flowX * 19.4 + 11.7, k * 4.9, time * .035, 1);
    const height = .047 + .075 * (groupR * .65 + rayG * .35);
    const column = smooth(-.014, .008, rise) * Math.exp(-Math.max(rise, 0) / height * 2.15);
    const fibre = .22 + .78 * ray ** 1.7;
    const edge = Math.exp(-square(rise / (.006 + .006 * foldG))) * .19;
    const diffusion = Math.exp(-square(rise / .046)) * .075;
    const across = (x - (k === 0 ? .32 : .86)) / (k === 0 ? .31 : .19);
    const patch = Math.exp(-square(square(across))) * (.28 + .72 * groupG) * (.78 + .22 * broadG);
    const density = (column * fibre + edge + diffusion) * patch * (k === 0 ? 1.25 : .8);
    const upper = smooth(.015, .105, rise), purple = upper * foldG * .24, warm = (1 - upper) * smooth(.58, .92, groupR) * .18;
    const green = [.46, .77, .61], ice = [.64, .80, .87], violet = [.64, .59, .78], gold = [.83, .81, .60];
    const colour = green.map((value, c) => mix(mix(mix(value, ice[c], upper * .8), violet[c], purple), gold[c], warm));
    r += colour[0] * density; g += colour[1] * density; b += colour[2] * density; weight += density;
  }
  const alpha = (1 - Math.exp(-weight * .95)) * envelope;
  return alpha > 0 ? [r / Math.max(weight, .00001), g / Math.max(weight, .00001), b / Math.max(weight, .00001), alpha] : [0, 0, 0, 0];
}
