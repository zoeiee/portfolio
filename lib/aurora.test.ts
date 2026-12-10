import test from "node:test";
import assert from "node:assert/strict";
import { AuroraClock,auroraSize } from "./aurora/model.ts";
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

test("fallback light remains finite, varied and time-dependent without resetting",()=>{
  let energy=0,change=0;
  for(let y=0;y<=10;y++)for(let x=0;x<=10;x++){
    const first=fallbackLight(x/10,y/10,18),later=fallbackLight(x/10,y/10,38);
    assert(first.every(value=>Number.isFinite(value)&&value>=0&&value<=1));
    energy+=first[3];change+=Math.abs(first[3]-later[3]);
    assert.deepEqual(first,fallbackLight(x/10,y/10,18));
  }
  assert(energy>1);assert(change>1,"the atmospheric structure evolves rather than remaining a still image");
});
