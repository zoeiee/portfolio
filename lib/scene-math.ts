import { CATEGORIES, RIDGE, SCENE, type Point } from "./scene-config.ts";

export type SceneGeometry = ReturnType<typeof getSceneGeometry>;

export function seededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getSceneGeometry(width: number, height: number) {
  const mobile = width < SCENE.mobileBreakpoint;
  const photoWidth = width * (mobile ? SCENE.mobilePhotoWidth : 1);
  const photoHeight = photoWidth / SCENE.photographAspect;
  const left = mobile ? -(photoWidth - width) * SCENE.mobilePhotoOffset : 0;
  const top = height * (mobile ? SCENE.mobileRidgeViewportY : SCENE.ridgeViewportY) - photoHeight * SCENE.highestRidge;
  const toScreen = (point: Point): Point => ({ x: left + point.x * photoWidth, y: top + point.y * photoHeight });
  const targets = CATEGORIES.map(category => ({
    ...category,
    ...toScreen(mobile ? category.mobileAnchor : category.anchor),
    lift: mobile ? category.mobileLift : category.lift,
  }));
  const ridge = RIDGE.map(toScreen);
  return { width, height, mobile, photoWidth, photoHeight, left, top, targets, ridge, moon: toScreen({ x: SCENE.moon.sourceX, y: SCENE.moon.sourceY }) };
}

export function ridgeYAt(x: number, ridge: readonly Point[]) {
  for (let i = 1; i < ridge.length; i++) {
    if (x <= ridge[i].x) {
      const a = ridge[i - 1];
      const b = ridge[i];
      return a.y + (b.y - a.y) * Math.max(0, Math.min(1, (x - a.x) / (b.x - a.x)));
    }
  }
  return ridge[ridge.length - 1].y;
}

export function meteorPosition(start: Point, end: Point, progress: number): Point {
  const t = Math.max(0, Math.min(1, progress));
  if(t===0)return {...start};if(t===1)return {...end};
  const eased=t*t*(3-2*t),dx=end.x-start.x,dy=end.y-start.y;
  const distance=Math.hypot(dx,dy),bend=Math.sin(Math.PI*eased)*Math.min(12,distance*.035);
  return { x:start.x+dx*eased-(distance?dy/distance*bend:0), y:start.y+dy*eased+(distance?dx/distance*bend:0) };
}
