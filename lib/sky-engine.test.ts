import test from "node:test";
import assert from "node:assert/strict";
import { createSkyEngine } from "./sky-engine.ts";
import { CATEGORIES } from "./scene-config.ts";
import { getSceneGeometry } from "./scene-math.ts";

test("meteor arrival, reveal, pause, hidden-page suspension and disposal share one clock", () => {
  const frames = new Map<number, FrameRequestCallback>();
  let nextId = 1;
  let now = 0;
  let visibility: (() => void) | undefined;
  let observedResize: (() => void) | undefined;
  let disconnected = false;
  const gradients = { addColorStop() {} };
  const context = { setTransform() {}, clearRect() {}, beginPath() {}, arc() {}, fill() {}, moveTo() {}, lineTo() {}, stroke() {}, fillRect() {}, createLinearGradient: () => gradients, createRadialGradient: () => gradients };
  const style = () => ({ left: "", values: new Map<string, string>(), setProperty(key: string, value: string) { this.values.set(key, value); } });
  const buttons = new Map(CATEGORIES.map(category => [category.id, { style: style(), dataset: {} as Record<string, string> }]));
  const arrivals: Array<{ category: string; x: number; y: number; sceneTime: number }> = [];
  const root = { clientWidth: 1440, clientHeight: 900, style: style(), dataset: {} as Record<string, string>, dispatchEvent(event: CustomEvent) { arrivals.push(event.detail); return true; } };
  const doc = { hidden: false, addEventListener(_name: string, callback: () => void) { visibility = callback; }, removeEventListener() { visibility = undefined; } };
  const originals = new Map<string, PropertyDescriptor | undefined>();
  const stubs: Record<string, unknown> = {
    window: { devicePixelRatio: 3 }, document: doc,
    ResizeObserver: class { constructor(callback: () => void) { observedResize = callback; } observe() {} disconnect() { disconnected = true; } },
    requestAnimationFrame(callback: FrameRequestCallback) { const id = nextId++; frames.set(id, callback); return id; },
    cancelAnimationFrame(id: number) { frames.delete(id); },
  };
  for (const [key, value] of Object.entries(stubs)) { originals.set(key, Object.getOwnPropertyDescriptor(globalThis, key)); Object.defineProperty(globalThis, key, { configurable: true, writable: true, value }); }
  const advance = (milliseconds: number, gap = 16) => {
    const end = now + milliseconds;
    while (now < end) {
      now += gap;
      const batch = [...frames.values()]; frames.clear();
      batch.forEach(callback => callback(now));
    }
  };
  const canvas = { width: 0, height: 0, getContext: () => context };
  try {
    const engine = createSkyEngine(canvas as unknown as HTMLCanvasElement, root as unknown as HTMLElement, { querySelector(selector: string) { return buttons.get(selector.match(/"(.*?)"/)![1] as typeof CATEGORIES[number]["id"]); } } as unknown as HTMLElement);
    assert.equal(canvas.width, 2880, "DPR is capped at 2");
    advance(11_500);
    assert.deepEqual(new Set(arrivals.map(arrival => arrival.category)), new Set(CATEGORIES.map(category => category.id)));
    assert.equal(new Set(arrivals.slice(0,4).map(arrival=>arrival.category)).size,4,"a fading trail cannot trigger an impact twice");
    assert.ok(arrivals[3].sceneTime < 12_000, "all gateways introduced within twelve seconds");
    for (const arrival of arrivals) {
      const target = getSceneGeometry(1440, 900).targets.find(target => target.id === arrival.category)!;
      assert.equal(arrival.x, target.x); assert.equal(arrival.y, target.y);
      assert.equal(buttons.get(target.id)!.dataset.revealed, "true");
    }
    const writes=root.style.values.size;
    advance(7000,100);
    assert(arrivals.at(-1)!.sceneTime>=16_000,"visible elapsed time is not slowed by a 50ms frame cap");
    assert.equal(root.style.values.size,writes,"animation does not add inherited per-frame drift variables");
    assert(!root.style.values.has("--sky-drift-x"));
    engine.pause(true);
    assert.equal(frames.size, 0, "reduced/paused motion schedules no frames");
    const count = arrivals.length;
    advance(20_000);
    assert.equal(arrivals.length, count);
    engine.pause(false);
    advance(100);
    assert.equal(arrivals.length, count, "resume does not burst overdue meteors");
    doc.hidden = true; visibility?.();
    assert.equal(frames.size, 0, "hidden pages suspend animation");
    doc.hidden = false; visibility?.();
    root.clientWidth = 390; root.clientHeight = 844; observedResize?.();
    assert.equal(canvas.width, 780);
    assert.equal(buttons.get("contact")!.style.left, `${getSceneGeometry(390, 844).targets[2].x}px`);
    engine.dispose();
    assert.equal(frames.size, 0); assert.equal(disconnected, true); assert.equal(visibility, undefined);
  } finally {
    for (const [key, descriptor] of originals) { if (descriptor) Object.defineProperty(globalThis, key, descriptor); else Reflect.deleteProperty(globalThis, key); }
  }
});
