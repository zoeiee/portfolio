import test from "node:test";
import assert from "node:assert/strict";
import { createFractures, createSheetMesh, entryFrame, ENTRY, triangulate } from "./impossible-room/entry/motion.ts";

test("prepared sheets tessellate the complete painting without gaps or overlapping area",()=>{
  for(const [width,height]of [[1440,900],[1920,1080],[390,844],[320,568]]){
    const origin={x:width*.185,y:height*.78},pieces=createFractures(width,height,origin);
    assert.equal(pieces.length,6);
    let area=0;
    for(const piece of pieces){
      assert.deepEqual(piece.ray[0],origin);
      assert.ok(Math.abs(Math.hypot(piece.axis.x,piece.axis.y)-1)<1e-8);
      assert.ok(piece.reach>0);
      for(const [a,b,c]of triangulate(piece.points))area+=Math.abs((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x))/2;
    }
    assert.ok(Math.abs(area-width*height)<.001,`${width}×${height}: the mesh must cover exactly one painted surface`);
    const mesh=createSheetMesh(pieces,width,height);
    assert.equal(mesh.length%18,0);assert.ok(mesh.every(Number.isFinite));
  }
});

test("the star has a continuous path into the exact mountain marker, and the camera settles to identity",()=>{
  for(const [width,height]of [[1440,900],[390,844]]){
    const origin={x:width*.185,y:height*.78};let previous=entryFrame(0,width,height,origin);
    for(let time=8;time<=ENTRY.impact;time+=8){const state=entryFrame(time,width,height,origin);assert.ok(state.meteor.x<=previous.meteor.x);assert.ok(state.meteor.y>=previous.meteor.y);assert.ok(Math.hypot(state.meteor.x-previous.meteor.x,state.meteor.y-previous.meteor.y)<35);previous=state;}
    assert.deepEqual(entryFrame(ENTRY.impact,width,height,origin).meteor,origin);
    let camera=0,scale=0;
    for(let time=0;time<=ENTRY.duration;time+=8){const state=entryFrame(time,width,height,origin);assert.ok(state.camera>=camera&&state.roomScale>=scale);assert.ok([state.roomScale,state.roomX,state.roomY,state.z].every(Number.isFinite));camera=state.camera;scale=state.roomScale;}
    const end=entryFrame(ENTRY.duration,width,height,origin);assert.equal(end.camera,1);assert.equal(end.roomScale,1);assert.equal(end.roomX,0);assert.equal(end.roomY,0);assert.equal(end.light,0);
    const near=entryFrame(ENTRY.duration-1,width,height,origin);assert.ok(Math.abs(near.roomScale-end.roomScale)<.000001);assert.ok(Math.abs(near.roomX-end.roomX)<.00001);
  }
});

test("light, fracture, peel and camera follow one overlapping narrative without a landscape fade",()=>{
  assert.ok(ENTRY.impact<ENTRY.peelStart&&ENTRY.peelStart<ENTRY.impact+ENTRY.cracks);
  assert.ok(ENTRY.cameraStart>ENTRY.peelStart);
  assert.ok(ENTRY.cameraStart<ENTRY.peelStart+ENTRY.peelSpan);
  assert.equal(ENTRY.cameraEnd,ENTRY.duration);
  const frame=(t:number)=>entryFrame(t,1440,900,{x:266.4,y:800});
  assert.equal(frame(ENTRY.impact).sourceMix,1);assert.equal(frame(ENTRY.impact).titles,0);
  assert.equal(frame(ENTRY.peelStart).light,0);assert.ok(frame(1800).light>0);assert.equal(frame(ENTRY.duration).light,0);
});
