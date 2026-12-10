import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import {SCENE} from "../lib/scene-config.ts";
import {SURFACE_PANORAMA} from "../lib/works/model.ts";

test("the expanded surface uses the exact same locally painted pixels as the current homepage centre",async()=>{
  const source=await sharp(new URL(`../public${SCENE.photograph}`,import.meta.url).pathname).removeAlpha().raw().toBuffer({resolveWithObject:true});
  const expanded=await sharp(new URL(`../public${SURFACE_PANORAMA}`,import.meta.url).pathname).removeAlpha().raw().toBuffer({resolveWithObject:true});
  const {width,height,channels}=source.info;
  assert.equal(expanded.info.width,width*2);assert.equal(expanded.info.height,height);assert.equal(expanded.info.channels,channels);
  for(let y=0;y<height;y++){
    const start=(y*width*2+width/2)*channels;
    assert.ok(expanded.data.subarray(start,start+width*channels).equals(source.data.subarray(y*width*channels,(y+1)*width*channels)),`central row ${y} is unchanged`);
  }
});
