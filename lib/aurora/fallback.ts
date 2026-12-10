import { horizonComposition, type AuroraComposition } from "./model.ts";

function hash(x: number, y: number) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
function noise(x: number, y: number) {
  const i = Math.floor(x), j = Math.floor(y);
  let a = x - i, b = y - j;
  a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
  return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b)
    + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b;
}
const square = (x: number) => x * x;
const smooth = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const defaultComposition = horizonComposition(1440, 900);

/** Low-cost distant glows retain the same horizon placement and clear title
 * area when WebGL is unavailable; no old full-screen effect is resurrected. */
export function fallbackLight(x: number, y: number, time: number, composition: AuroraComposition = defaultComposition) {
  if (y <= composition.clear) return [0, 0, 0, 0];
  let weight = 0, r = 0, g = 0, b = 0;
  for (const [i, pool] of composition.pools.entries()) {
    const lx = (x - pool.x) / pool.width, ly = (pool.base - y) / pool.height;
    if (Math.abs(lx) > 3 || ly < -.3 || ly > 1.45) continue;
    const flow = noise(lx * 1.7 + time * .008 + i * 11, ly * .8 - time * .01);
    const lean = (flow - .5) * .34 + ly * (i === 2 ? -.16 : .12);
    const width = .6 + .24 * flow + .18 * (1 - Math.max(0, Math.min(1, ly)));
    const body = Math.exp(-square((lx + lean) / width) * 1.6);
    const rise = Math.exp(-square((ly - .46 - (flow - .5) * .12) / .43));
    const dissolve = smooth(-.2, .1, ly) * (1 - smooth(.85, 1.42, ly));
    const columns = .4 + .6 * noise(lx * 3.9 + i * 5 + time * .006, ly * .27 + time * .012);
    const mist = Math.exp(-square(lx / 1.4) - square((ly - .18) / .31)) * .12;
    const breath = .78 + .22 * noise(i * 6.7, time * .018);
    const density = (body * rise * dissolve * columns + mist) * breath * (i === 1 ? .65 : .9);
    const ice = smooth(.45, 1.15, ly) * .78, warmth = i === 1 ? (1 - smooth(.1, .55, ly)) * .45 : 0;
    const colour = [.63 * (1 - ice) + .65 * ice, .82 * (1 - ice) + .78 * ice, .68 * (1 - ice) + .86 * ice];
    const cream = [.83, .85, .68];
    r += (colour[0] * (1 - warmth) + cream[0] * warmth) * density;
    g += (colour[1] * (1 - warmth) + cream[1] * warmth) * density;
    b += (colour[2] * (1 - warmth) + cream[2] * warmth) * density;
    weight += density;
  }
  return weight > 0 ? [r / weight, g / weight, b / weight, Math.min(.38, (1 - Math.exp(-weight * .64)) * smooth(composition.clear, composition.clear + .075, y))] : [0, 0, 0, 0];
}
