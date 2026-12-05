import test from "node:test";
import assert from "node:assert/strict";
import { ROOM, ROOM_OBJECTS } from "./impossible-room/config.ts";
import { CHAPTERS, CHAPTER_ORDER } from "./impossible-room/content.ts";
import { fracturePolygons, hotspotBounds, initialStory, nextUnvisited, projectPoint, roomCamera, rotatedOrder, ScrollIntent, storyReducer } from "./impossible-room/math.ts";

test("every starting object completes all six chapters once in the rotated canonical order", () => {
  for (const first of CHAPTER_ORDER) {
    let state = storyReducer(initialStory, { type: "choose", id: first });
    const order = rotatedOrder(first);
    for (const id of order) {
      assert.equal(state.active, id); assert.equal(state.phase, "focusing");
      // Repeated wheel actions cannot step through a camera relocation.
      assert.equal(storyReducer(state, { type: "next" }), state);
      state = storyReducer(state, { type: "settled" });
      state = storyReducer(state, { type: "next" });
    }
    assert.equal(state.phase, "complete");
    assert.deepEqual(state.visited, order);
    assert.equal(new Set(state.visited).size, 6);
  }
  assert.deepEqual(rotatedOrder("window"), ["window", "door", "mirror", "desk", "bookshelf", "frame"]);
});

test("manual exploration, overview and revisits preserve progress without repeating completed chapters", () => {
  let state = storyReducer(initialStory, { type: "choose", id: "mirror" });
  state = storyReducer(state, { type: "settled" });
  state = storyReducer(state, { type: "choose", id: "bookshelf" });
  assert.equal(state.shown, "mirror", "old copy remains available to fade while the camera moves");
  state = storyReducer(state, { type: "settled" });
  state = storyReducer(state, { type: "overview" });
  assert.deepEqual(state.visited, ["mirror", "bookshelf"]);
  state = storyReducer(state, { type: "choose", id: "mirror" });
  state = storyReducer(state, { type: "settled" });
  assert.deepEqual(state.visited, ["mirror", "bookshelf"]);
  assert.equal(nextUnvisited(state.order, "mirror", state.visited), "desk");
});

test("scroll progression needs the end of reading, a fresh gesture and a settled chapter", () => {
  const gate = new ScrollIntent(); gate.reset(0, false);
  assert.equal(gate.wheel(800, 1000, false), false, "never advance mid paragraph");
  gate.readingEnd(true, 1010);
  assert.equal(gate.wheel(800, 1020, true), false, "reaching the bottom isn't continuation");
  for (let t = 1040; t < 2000; t += 30) assert.equal(gate.wheel(120, t, true), false, "momentum is still the same gesture");
  assert.equal(gate.wheel(40, 2300, true), false);
  assert.equal(gate.wheel(55, 2330, true), true, "deliberate further input crosses the threshold");
  gate.reset(2400, true);
  for (let t = 2420; t < 3100; t += 30) assert.equal(gate.wheel(400, t, true), false, "lock the newly arrived chapter");
  assert.equal(gate.deliberate(2500, true), false);
  assert.equal(gate.deliberate(3400, false), false);
  assert.equal(gate.deliberate(3400, true), true, "keyboard/touch continuation has the same reading boundary");
});

test("artwork coordinates, glow paths and accessible hotspot bounds share one camera transform", () => {
  for (const [width,height] of [[1440,900],[1024,768],[390,844],[320,568],[844,390]]) {
    const overview = roomCamera(width,height);
    assert.ok(ROOM.width * overview.scale <= width + .01);
    assert.ok(ROOM.height * overview.scale <= height + .01);
    for (const object of ROOM_OBJECTS) {
      const box = object.bounds;
      assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= 1 && box.y + box.height <= 1);
      const p = projectPoint(overview, {x:box.x+box.width/2,y:box.y+box.height/2});
      assert.ok(p.x >= 0 && p.x <= width && p.y >= 0 && p.y <= height);
      const touchWidth = Math.max(box.width * ROOM.width,44/overview.scale)*overview.scale;
      assert.ok(touchWidth >= 43.99);
      const target = hotspotBounds(overview,object);
      assert.ok(target.left >= 0 && target.top >= 0 && target.left+target.width <= ROOM.width && target.top+target.height <= ROOM.height);
      if (object.id === "frame") assert.ok(target.left+target.width <= hotspotBounds(overview,ROOM_OBJECTS[0]).left);
      const focus = roomCamera(width,height,object);
      assert.ok([focus.x,focus.y,focus.scale].every(Number.isFinite));
      assert.ok(focus.scale > 0 && object.path.length > 10);
    }
  }
});

test("fractured painting has six shared irregular seams from the exact impact point", () => {
  const origin = {x:.185,y:.78}; const fragments = fracturePolygons(origin);
  assert.equal(fragments.length,6);
  fragments.forEach((fragment,index) => {
    assert.deepEqual(fragment.ray[0],origin);
    assert.deepEqual(fragment.points.slice(-3), fragments[(index+1)%6].ray.slice(1).reverse());
    assert.ok(fragment.points.every(point => Number.isFinite(point.x) && Number.isFinite(point.y)));
  });
});

test("editable content retains the supplied academic values and honest foundational skill index", () => {
  const education = CHAPTERS.find(chapter => chapter.id === "frame")!;
  assert.equal(education.record?.cgpa,"9.61/10");
  assert.deepEqual(education.record?.semesters,["Semester I: 9.37 SGPA","Semester II: 9.84 SGPA"]);
  assert.equal(education.record?.dates,"Class of 2029 | 2025–2029");
  const skills = CHAPTERS.find(chapter => chapter.id === "bookshelf")!.index!;
  assert.deepEqual(skills[0].items,["Python","C","C++"]);
  assert.ok(skills.at(-1)!.items.includes("SQL and database querying"));
  assert.ok(!JSON.stringify(skills).match(/TensorFlow|PyTorch|Tableau|Power BI/));
});
