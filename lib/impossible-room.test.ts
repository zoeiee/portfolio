import test from "node:test";
import assert from "node:assert/strict";
import { ROOM, ROOM_OBJECTS } from "./impossible-room/config.ts";
import { CHAPTERS } from "./impossible-room/content.ts";
import { fracturePolygons, hotspotBounds, projectPoint, roomCamera, ScrollIntent } from "./impossible-room/math.ts";

test("the cinematic entry overlaps the peel and camera, then settles without cutting a sheet off",()=>{
  const pieces=fracturePolygons({x:.185,y:.78});
  const lastPeelEnd=ROOM.peelStartMs+(pieces.length-1)*ROOM.peelStaggerMs+ROOM.peelMs;
  assert.ok(lastPeelEnd<ROOM.entryMs,"the camera continues through the opening as the sheets clear");
  assert.ok(ROOM.meteorMs<ROOM.peelStartMs);
  assert.ok(ROOM.peelStartMs<ROOM.meteorMs+ROOM.crackMs,"cracking flows straight into the peel");
  assert.ok(ROOM.entryMs>=2000&&ROOM.entryMs<=3000,"retain deliberate cinematic staging");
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
  for (const [width,height] of [[1440,900],[1920,1080],[1366,768],[1024,768],[390,844],[320,568],[844,390]]) {
    const overview = roomCamera(width,height);
    assert.ok(ROOM.width * overview.scale <= width + .01);
    assert.ok(ROOM.height * overview.scale <= height + .01);
    if ([1440,1920,1366].includes(width)) {
      assert.ok(overview.x+ROOM.sceneLeft*overview.scale <= 0);
      assert.ok(overview.x+(ROOM.sceneLeft+ROOM.sceneWidth)*overview.scale >= width);
    }
    for (const object of ROOM_OBJECTS) {
      const box = object.bounds;
      assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= 1 && box.y + box.height <= 1);
      const p = projectPoint(overview, {x:box.x+box.width/2,y:box.y+box.height/2});
      assert.ok(p.x >= 0 && p.x <= width && p.y >= 0 && p.y <= height);
      const touchWidth = Math.max(box.width * ROOM.width,44/overview.scale)*overview.scale;
      assert.ok(touchWidth >= 43.99);
      const target = hotspotBounds(overview,object);
      assert.ok(target.left >= 0 && target.top >= 0 && target.left+target.width <= ROOM.width && target.top+target.height <= ROOM.height);
      const coordinates=object.path.match(/-?\d+(?:\.\d+)?/g)!.map(Number);
      const xs=coordinates.filter((_,i)=>i%2===0), ys=coordinates.filter((_,i)=>i%2===1);
      assert.ok(target.left <= Math.min(...xs)-.7 && target.left+target.width >= Math.max(...xs)+.7,`${object.id} horizontal edge stays clickable`);
      assert.ok(target.top <= Math.min(...ys)-.7 && target.top+target.height >= Math.max(...ys)+.7,`${object.id} vertical edge stays clickable`);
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

test("revised content contains the exact supplied skills, introduction and academic record", () => {
  const education = CHAPTERS.find(chapter => chapter.id === "frame")!;
  assert.equal(education.record?.cgpa,"9.61/10");
  assert.deepEqual(education.record?.semesters,["Semester I — 9.37 SGPA","Semester II — 9.84 SGPA"]);
  assert.equal(education.record?.degree,"Bachelor of Technology (B.Tech)");
  assert.equal(education.record?.dates,"Class of 2029 | 2025–2029");
  const skills = CHAPTERS.find(chapter => chapter.id === "bookshelf")!.index!;
  assert.deepEqual(skills,[
    {heading:"Programming Languages",items:["Python","C","C++","SQL","MATLAB"]},
    {heading:"Python Libraries",items:["NumPy","Pandas","Matplotlib","Seaborn","Scikit-learn","Tensor-flow"]},
    {heading:"Technical & Analytical Skills",items:["Data Structures and Algorithms (DSA)","Object-Oriented Programming (OOP)","Data Preprocessing","Exploratory Data Analysis (EDA)","Data Visualisation","Statistical Analysis","Model Evaluation","ML Algorithms","Database Querying","Data Analysis Workflows","Business and Financial Analytics"]},
    {heading:"Design Tools",items:["Figma"]},
  ]);
  assert.ok(!JSON.stringify(CHAPTERS).match(/biotechnology/i));
  assert.ok(!JSON.stringify(skills).match(/Currently Developing|Mathematical Foundations|Data and Introductory Machine Learning/i));
  const intro=CHAPTERS.find(chapter=>chapter.id==="mirror")!;
  assert.equal(intro.paragraphs.length,3);
  assert.equal(intro.paragraphs[0],"I'm Aditi Jha, an engineering undergraduate in India, particularly fond of mathematics, programming and data.");
  assert.ok(!intro.paragraphs.join(" ").match(/neuroscience|astrophysics/i));
  assert.ok(!JSON.stringify(skills).match(/PyTorch|Tableau|Power BI/));
});
