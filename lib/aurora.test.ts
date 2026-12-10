import test from "node:test";
import assert from "node:assert/strict";
import { AuroraClock,auroraSize,upperSkyComposition } from "./aurora/model.ts";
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

test("upper aurora remains continuous, restrained, and visibly evolves within six seconds",()=>{
  let energy=0,change=0,maxChange=0,lit=0,topEnergy=0;
  for(let y=0;y<=100;y++)for(let x=0;x<=100;x++){
    const first=fallbackLight(x/100,y/100,18),later=fallbackLight(x/100,y/100,24);
    assert(first.every(value=>Number.isFinite(value)&&value>=0&&value<=1));
    if(y/100>=.285)assert.deepEqual(first,[0,0,0,0],"no aurora light can reach the title, clouds or mountains");
    energy+=first[3];if(y/100<=.25)topEnergy+=first[3];change+=Math.abs(first[3]-later[3]);
    maxChange=Math.max(maxChange,Math.abs(first[3]-later[3]));if(first[3]>.03)lit++;
    assert.deepEqual(first,fallbackLight(x/100,y/100,18));
  }
  assert(energy>1&&topEnergy/energy>.98);assert(lit/10201<.22);
  assert(maxChange>.02&&change>energy*.04,"light deforms visibly within the requested short interval");
});

test("upper aurora softly clears the actual title at every responsive size",()=>{
  for(const [width,height,top]of [[1440,900,.335],[390,844,.315],[844,480,.27],[1920,1080,.32]]){
    const composition=upperSkyComposition(width,height,top);
    assert(composition.fadeStart<composition.fadeEnd&&composition.fadeEnd<top);
    assert(composition.fadeStart<=.225&&composition.fadeEnd<=.285);
    for(const time of [0,18,90,1800])for(let x=0;x<=1;x+=.05){
      assert.deepEqual(fallbackLight(x,top,time,composition),[0,0,0,0]);
      const inside=fallbackLight(x,composition.fadeEnd-.0001,time,composition)[3];
      const outside=fallbackLight(x,composition.fadeEnd+.0001,time,composition)[3];
      assert(Math.abs(inside-outside)<.0001,"the zone ends at zero with continuous falloff");
    }
  }
});
