/** The GPU and fallback sample the same immutable, periodic noise lattice. */
export const AURORA_NOISE = new Uint8Array(256 * 256 * 4);
let seed = 82317;
for (let i = 0; i < AURORA_NOISE.length; i++) {
  seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
  AURORA_NOISE[i] = seed >>> 24;
}

export function lightNoise(x: number, y: number, z: number, channel = 0) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const ease = (v: number) => v * v * (3 - 2 * v);
  const fx = ease(x - ix), fy = ease(y - iy), fz = ease(z - iz);
  const texel = (a: number, b: number) => AURORA_NOISE[(((b & 255) * 256 + (a & 255)) * 4) + channel] / 255;
  const plane = (layer: number) => {
    const a = ix + 37 * layer, b = iy + 17 * layer;
    return (texel(a, b) * (1 - fx) + texel(a + 1, b) * fx) * (1 - fy)
      + (texel(a, b + 1) * (1 - fx) + texel(a + 1, b + 1) * fx) * fy;
  };
  return plane(iz) * (1 - fz) + plane(iz + 1) * fz;
}
