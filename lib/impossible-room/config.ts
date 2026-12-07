import type { RoomObjectId } from "./content.ts";

type Box = { x: number; y: number; width: number; height: number };
export type RoomObject = {
  id: RoomObjectId; bounds: Box; focal: { x: number; y: number };
  /** Paths use the original 1500 × 1221 image coordinate system. */
  path: string; glow: string; intensity: number; zoom: number; side: "left" | "right";
};

export const ROOM = {
  image: "/images/room/vidal-2.jpg", width: 1500, height: 1221,
  // The native central painting remains the coordinate system. Only its outer
  // surroundings are extended; every original object is rendered unchanged.
  extension: "/images/room/room-landscape-extension-v2.webp", sceneWidth: 2400, sceneLeft: -450,
  entryMs: 2800, meteorMs: 640, crackMs: 650, peelMs: 1480,
  peelStartMs: 980, peelStaggerMs: 32,
  cameraMs: 1080, revealMs: 360, returnMs: 620, reducedMs: 180,
  invitationRevealMs: 580,
  easing: "cubic-bezier(.22,.65,.22,1)",
  warmLight: .42, ambientDust: 24, mobileBreakpoint: 700,
  scroll: { threshold: 90, quietMs: 240, chapterLockMs: 360, touchThreshold: 64 },
} as const;

/** Traced on the supplied artwork. The glass of the blue central frame serves
 * as the mirror; the right-hand framed architectural panel serves as the door.
 * Nothing is relocated, painted over, or substituted with a new room. */
export const ROOM_OBJECTS: readonly RoomObject[] = [
  { id: "mirror", bounds: { x: .491, y: .42, width: .047, height: .077 }, focal: { x: .514, y: .46 }, path: "M741 521 L797 522 L795 602 L741 600 Z", glow: "#ccd8d3", intensity: .9, zoom: 1.54, side: "right" },
  { id: "desk", bounds: { x: .769, y: .313, width: .128, height: .077 }, focal: { x: .824, y: .345 }, path: "M1169 397 L1284 388 L1304 399 L1220 416 L1173 415 Z M1235 412 L1265 400 L1289 453 L1268 463 Z", glow: "#e0b78b", intensity: .7, zoom: 1.46, side: "left" },
  { id: "bookshelf", bounds: { x: .835, y: .077, width: .133, height: .216 }, focal: { x: .895, y: .183 }, path: "M1270 163 L1438 100 L1431 325 L1325 357 L1306 336 L1348 321 L1354 259 L1294 281 L1288 265 L1351 241 L1355 189 L1274 222 Z", glow: "#d4bb91", intensity: .7, zoom: 1.35, side: "left" },
  { id: "frame", bounds: { x: .374, y: .418, width: .045, height: .08 }, focal: { x: .397, y: .457 }, path: "M563 515 L624 515 L625 603 L564 607 Z", glow: "#e2c5a0", intensity: .7, zoom: 1.55, side: "right" },
  { id: "window", bounds: { x: .010, y: .259, width: .068, height: .382 }, focal: { x: .054, y: .448 }, path: "M18 321 L65 338 L66 542 L19 537 Z M18 556 L66 561 L67 768 L16 779 Z", glow: "#a4c9d7", intensity: .7, zoom: 1.28, side: "right" },
  { id: "door", bounds: { x: .704, y: .387, width: .112, height: .357 }, focal: { x: .758, y: .55 }, path: "M1061 506 L1216 475 L1214 901 L1060 905 Z", glow: "#edc69a", intensity: .7, zoom: 1.39, side: "left" },
];

export const roomObject = (id: RoomObjectId) => ROOM_OBJECTS.find(object => object.id === id)!;
