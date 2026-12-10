import test from "node:test";
import assert from "node:assert/strict";
import { AuroraClock,auroraSize,horizonComposition } from "./aurora/model.ts";
import { fallbackLight } from "./aurora/fallback.ts";

test("aurora phase survives pause, hidden time and view changes without a jump",()=>{
  const clock=new AuroraClock(),initial=clock.seconds;
  assert.equal(clock.advance(1000,true),initial);
  assert(Math.abs(clock.advance(1016,true)-initial-.016)<1e-9);
  const held=clock.advance(1016,false);
  assert.equal(clock.advance(90_000,false),held);
  assert.equal(clock.advance(91_000,true),held);
  assert(Math.abs(clock.advance(91_016,true)-held-.016)<1e-9);
  const beforeResize=clock.seconds;
  for(const [width,height]of [[1440,900],[390,844],[1920,1080]])auroraSize(width,height);
  assert.equal(clock.seconds,beforeResize,"resizing or attaching a world view cannot reset phase");
});

test("aurora targets preserve aspect and bound GPU allocation at every viewport",()=>{
  for(const [width,height]of [[1440,900],[390,844],[7680,4320],[14400,2160],[1,1]]){
    const full=auroraSize(width,height),low=auroraSize(width,height,.55);
    assert(full.width>0&&full.height>0&&full.width*full.height<783_000);
    assert(low.width<=full.width&&low.height<=full.height);
    assert(Math.abs(full.width/full.height-width/height)<Math.max(.01,2/full.height));
  }
});

test("horizon light stays below the title, restrained and alive in the fallback",()=>{
  let energy=0,change=0,maxChange=0,lit=0;
  for(let y=0;y<=100;y++)for(let x=0;x<=100;x++){
    const first=fallbackLight(x/100,y/100,18),later=fallbackLight(x/100,y/100,38);
    assert(first.every(value=>Number.isFinite(value)&&value>=0&&value<=1));
    assert(first[3]<=.38);
    if(y/100<=.555)assert.equal(first[3],0,"the title and upper sky remain completely clear");
    energy+=first[3];change+=Math.abs(first[3]-later[3]);
    maxChange=Math.max(maxChange,Math.abs(first[3]-later[3]));
    if(first[3]>.03)lit++;
    assert.deepEqual(first,fallbackLight(x/100,y/100,18));
  }
  assert(energy>1);assert(lit/10201<.18,"the light must occupy a small part of the sky");
  assert(maxChange>.002&&change>energy*.01,"localized light gently evolves over twenty seconds");
});

test("horizon composition respects the actual responsive subtitle clearance",()=>{
  for(const [width,height,bottom]of [[1440,900,.51],[390,844,.45],[844,480,.50],[1920,1080,.47]]){
    const composition=horizonComposition(width,height,bottom);
    assert(composition.clear>bottom);
    for(const pool of composition.pools){
      assert(pool.base>composition.clear&&pool.base<.85);
      assert(pool.height<=.245&&pool.width<=.12);
      for(const time of [0,18,90,1800])assert.equal(fallbackLight(pool.x,bottom,time,composition)[3],0);
    }
  }
});
