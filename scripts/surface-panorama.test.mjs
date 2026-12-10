import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";

test("the expanded surface preserves every decoded pixel of the approved original centre",async()=>{
  const source=await sharp(new URL('../public/images/moonlit-mountains-nocturne.webp',import.meta.url).pathname).removeAlpha().raw().toBuffer({resolveWithObject:true});
  const expanded=await sharp(new URL('../public/images/works/surface-panorama.webp',import.meta.url).pathname).removeAlpha().raw().toBuffer({resolveWithObject:true});
  const {width,height,channels}=source.info;
  assert.equal(expanded.info.width,width*2);assert.equal(expanded.info.height,height);assert.equal(expanded.info.channels,channels);
  for(let y=0;y<height;y++){
    const start=(y*width*2+width/2)*channels;
    assert.ok(expanded.data.subarray(start,start+width*channels).equals(source.data.subarray(y*width*channels,(y+1)*width*channels)),`central row ${y} is unchanged`);
  }
});
