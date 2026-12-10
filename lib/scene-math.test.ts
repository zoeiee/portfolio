import test from "node:test";
import assert from "node:assert/strict";
import { CATEGORIES } from "./scene-config.ts";
import { getSceneGeometry, meteorPosition, ridgeYAt, seededRandom, shuffle } from "./scene-math.ts";

test("all four mountain targets remain reachable at the requested viewports", () => {
  for (const [width, height] of [[1440, 900], [1920, 1080], [390, 844], [320, 568]]) {
    const scene = getSceneGeometry(width, height);
    for (const target of scene.targets) {
      assert.ok(target.x > 0 && target.x < width, `${target.id} is on screen at ${width}`);
      assert.ok(target.y > height * 0.5 && target.y < height - 35);
      const buttonWidth = scene.mobile ? 100 : 132;
      assert.ok(target.x - buttonWidth / 2 >= 0);
      assert.ok(target.x + buttonWidth / 2 <= width);
      assert.ok(target.y - target.lift > 80);
    }
    assert.equal(scene.photoHeight * (4944 / 3708), scene.photoWidth, "source aspect ratio is preserved");
  }
});

test("meteors terminate exactly on each responsive mountain target", () => {
  for (const [width, height] of [[1440, 900], [1920, 1080], [390, 844]]) {
    for (const target of getSceneGeometry(width, height).targets) {
      const start = { x: 70, y: 45 };
      const end = { x: target.x, y: target.y };
      assert.deepEqual(meteorPosition(start, end, 0), start);
      assert.deepEqual(meteorPosition(start, end, 1), end);
      assert.deepEqual(meteorPosition(start, end, 1.05), end);
    }
  }
});

test("seeded stars stay stable and shuffled reveal cycles never starve a category", () => {
  const one = seededRandom(12);
  const two = seededRandom(12);
  for (let i = 0; i < 200; i++) assert.equal(one(), two());
  const ids = CATEGORIES.map(category => category.id);
  const random = seededRandom(27);
  for (let cycle = 0; cycle < 100; cycle++) {
    assert.deepEqual(shuffle(ids, random).sort(), [...ids].sort());
  }
});

test("ridge interpolation follows source landmarks at resized screen coordinates", () => {
  const scene = getSceneGeometry(390, 844);
  for (const point of scene.ridge) assert.ok(Math.abs(ridgeYAt(point.x, scene.ridge) - point.y) < 0.001);
});


test("meteor paths keep exact endpoints, a restrained arc and eased end velocities",()=>{
  const start={x:40,y:30},end={x:470,y:690},dx=end.x-start.x,dy=end.y-start.y,distance=Math.hypot(dx,dy);
  let previous=-1;
  for(let i=0;i<=200;i++){
    const point=meteorPosition(start,end,i/200);
    const progress=((point.x-start.x)*dx+(point.y-start.y)*dy)/(distance*distance);
    const bend=Math.abs((point.y-start.y)*dx-(point.x-start.x)*dy)/distance;
    assert(progress>=previous-1e-10&&progress<=1+1e-10);assert(bend<=12.001);previous=progress;
  }
  const move=(a:{x:number;y:number},b:{x:number;y:number})=>Math.hypot(a.x-b.x,a.y-b.y);
  assert(move(start,meteorPosition(start,end,.01))<distance*.001);
  assert(move(end,meteorPosition(start,end,.99))<distance*.001);
  assert.deepEqual(meteorPosition(start,start,.5),start);
});
