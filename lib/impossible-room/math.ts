import { ROOM, ROOM_OBJECTS, type RoomObject } from "./config.ts";
import { CHAPTER_ORDER, type RoomObjectId } from "./content.ts";

export type Camera = { x: number; y: number; scale: number };
export function roomCamera(width: number, height: number, object?: RoomObject): Camera {
  const mobile = width < ROOM.mobileBreakpoint;
  const availableHeight = object && mobile ? height * .53 : height;
  const base = Math.min(width / ROOM.width, availableHeight / ROOM.height);
  const scale = base * (object ? mobile ? 1.6 : object.zoom : 1);
  if (!object) return { x: (width - ROOM.width * scale) / 2, y: (height - ROOM.height * scale) / 2, scale };
  const desiredX = width * (mobile ? .5 : object.side === "right" ? .28 : .72);
  const desiredY = mobile ? height * .285 : height * .46;
  const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
  // A blurred, stationary extension fills the outer viewport. These bounds keep
  // the actual original image in view and never reveal unpainted hidden surfaces.
  const x = clamp(desiredX - object.focal.x * ROOM.width * scale, Math.min(0, width - ROOM.width * scale), Math.max(0, width - ROOM.width * scale));
  const y = clamp(desiredY - object.focal.y * ROOM.height * scale, Math.min(0, availableHeight - ROOM.height * scale), Math.max(0, availableHeight - ROOM.height * scale));
  return { x, y, scale };
}
export function projectPoint(camera: Camera, point: { x: number; y: number }) {
  return { x: camera.x + point.x * ROOM.width * camera.scale, y: camera.y + point.y * ROOM.height * camera.scale };
}
export function hotspotBounds(camera: Camera, object: RoomObject) {
  const width = Math.max(object.bounds.width * ROOM.width, 44 / camera.scale);
  const height = Math.max(object.bounds.height * ROOM.height, 44 / camera.scale);
  let left = (object.bounds.x + object.bounds.width / 2) * ROOM.width - width / 2;
  const top = Math.max(0, Math.min(ROOM.height - height, (object.bounds.y + object.bounds.height / 2) * ROOM.height - height / 2));
  // Two small frames sit close together. Bias only the expanded touch area away
  // from its neighbour; both actual glass surfaces stay inside their own target.
  if (object.id === "frame") {
    const mirror = ROOM_OBJECTS[0];
    const mirrorWidth = Math.max(mirror.bounds.width * ROOM.width, 44 / camera.scale);
    const mirrorLeft = (mirror.bounds.x + mirror.bounds.width / 2) * ROOM.width - mirrorWidth / 2;
    left = Math.min(left, mirrorLeft - width - 2 / camera.scale);
  }
  return { left: Math.max(0, Math.min(ROOM.width - width, left)), top, width, height };
}
export function rotatedOrder(id: RoomObjectId) {
  const start = CHAPTER_ORDER.indexOf(id);
  return [...CHAPTER_ORDER.slice(start), ...CHAPTER_ORDER.slice(0, start)];
}
export function nextUnvisited(order: readonly RoomObjectId[], current: RoomObjectId, visited: readonly RoomObjectId[]) {
  const start = order.indexOf(current);
  for (let step = 1; step <= order.length; step++) {
    const id = order[(start + step) % order.length];
    if (!visited.includes(id)) return id;
  }
  return null;
}

/** Momentum cannot carry over a chapter boundary. After reaching the end of
 * actual HTML text a fresh gesture is required, followed by a modest threshold. */
export class ScrollIntent {
  private lastInput = -Infinity;
  private endSince = Infinity;
  private activated = 0;
  private sum = 0;
  private fresh = false;
  reset(now: number, atEnd: boolean) {
    this.activated = now; this.lastInput = now; this.endSince = atEnd ? now : Infinity; this.sum = 0; this.fresh = false;
  }
  readingEnd(atEnd: boolean, now: number) {
    if (!atEnd) { this.endSince = Infinity; this.sum = 0; this.fresh = false; }
    else if (this.endSince === Infinity) { this.endSince = now; this.sum = 0; this.fresh = false; }
  }
  wheel(delta: number, now: number, atEnd: boolean) {
    const gap = now - this.lastInput; this.lastInput = now;
    this.readingEnd(atEnd, now);
    if (delta <= 0 || !atEnd) { this.sum = 0; return false; }
    if (now - this.activated < ROOM.scroll.chapterLockMs || now - this.endSince < ROOM.scroll.quietMs) return false;
    if (gap >= ROOM.scroll.quietMs) { this.fresh = true; this.sum = 0; }
    if (!this.fresh) return false;
    this.sum += Math.min(delta, ROOM.scroll.threshold);
    if (this.sum < ROOM.scroll.threshold) return false;
    this.reset(now, false); return true;
  }
  deliberate(now: number, atEnd: boolean) {
    if (!atEnd || now - this.activated < ROOM.scroll.chapterLockMs) return false;
    this.reset(now, false); return true;
  }
}

export type RoomStory = { phase: "overview" | "focusing" | "reading" | "complete"; active: RoomObjectId | null; shown: RoomObjectId | null; order: RoomObjectId[]; visited: RoomObjectId[] };
export const initialStory: RoomStory = { phase: "overview", active: null, shown: null, order: [], visited: [] };
export type StoryAction = { type: "choose"; id: RoomObjectId } | { type: "settled" } | { type: "next" } | { type: "previous" } | { type: "overview" };
export function storyReducer(state: RoomStory, action: StoryAction): RoomStory {
  if (action.type === "overview") return { ...state, phase: "overview", active: null };
  if (action.type === "choose") return { ...state, phase: "focusing", active: action.id, order: state.order.length ? state.order : rotatedOrder(action.id) };
  if (action.type === "settled" && state.active && state.phase === "focusing") return { ...state, phase: "reading", shown: state.active, visited: state.visited.includes(state.active) ? state.visited : [...state.visited, state.active] };
  if (state.phase !== "reading" || !state.active) return state;
  if (action.type === "next") {
    const next = nextUnvisited(state.order, state.active, state.visited);
    return next ? { ...state, phase: "focusing", active: next } : { ...state, phase: "complete", active: null };
  }
  if (action.type === "previous") {
    const index = state.order.indexOf(state.active);
    return index > 0 ? { ...state, phase: "focusing", active: state.order[index - 1] } : state;
  }
  return state;
}

export function fracturePolygons(origin: { x: number; y: number }) {
  const edge = [{ x: 0, y: 0 }, { x: .58, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: .32, y: 1 }, { x: 0, y: 1 }];
  const rays = edge.map((point, i) => [origin,
    { x: origin.x + (point.x - origin.x) * .34 + (i % 2 ? .012 : -.012), y: origin.y + (point.y - origin.y) * .35 },
    { x: origin.x + (point.x - origin.x) * .69, y: origin.y + (point.y - origin.y) * .67 + (i % 2 ? -.015 : .015) }, point]);
  return rays.map((ray, i) => ({ points: [...ray, ...rays[(i + 1) % rays.length].slice().reverse().slice(0, -1)], ray, angle: (i / rays.length) * Math.PI * 2 - Math.PI * .8 }));
}
