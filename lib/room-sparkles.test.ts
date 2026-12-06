import test from "node:test";
import assert from "node:assert/strict";
import { ROOM_OBJECTS } from "./impossible-room/config.ts";
import { objectSparkles, sparkleAt } from "./impossible-room/sparkles.ts";

test("golden emitters follow all six original object silhouettes with stable, varied local motion",()=>{
  for(const object of ROOM_OBJECTS){
    const particles=objectSparkles(object.id);
    assert.deepEqual(particles,objectSparkles(object.id),"navigation cannot randomly reshuffle the glitter");
    const coordinates=object.path.match(/-?\d+(?:\.\d+)?/g)!.map(Number);
    const xs=coordinates.filter((_,i)=>i%2===0),ys=coordinates.filter((_,i)=>i%2===1);
    for(const particle of particles){
      assert.ok(particle.x>=Math.min(...xs)-.001&&particle.x<=Math.max(...xs)+.001);
      assert.ok(particle.y>=Math.min(...ys)-.001&&particle.y<=Math.max(...ys)+.001);
      assert.ok(Math.abs(Math.hypot(particle.nx,particle.ny)-1)<.001);
      for(const time of [0,2,13,91]){
        const point=sparkleAt(particle,time);
        assert.ok(Number.isFinite(point.x)&&Number.isFinite(point.y));
        assert.ok(Math.hypot(point.x-particle.x,point.y-particle.y)<36,"glitter stays beside the painted object");
        assert.ok(point.alpha>=.12&&point.alpha<=1);
      }
    }
    assert.ok(new Set(particles.map(p=>p.phase)).size>40);
    assert.notDeepEqual(sparkleAt(particles[0],0),sparkleAt(particles[0],2));
  }
});
