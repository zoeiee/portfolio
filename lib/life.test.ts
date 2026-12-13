import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import sharp from "sharp";
import { LIFE_COLUMNS,LIFE_NOTES,LIFE_PHOTOS,nextLifePhoto } from "../data/life.ts";

test("the camera roll contains all eleven supplied photos exactly once",()=>{
  assert.deepEqual(LIFE_PHOTOS.map(p=>p.id).sort(),["0537","0593","0599","0628","0638","0805","1058","1113","1702","1799","2252"]);
  assert.deepEqual(LIFE_COLUMNS.flat().map(p=>p.id),LIFE_PHOTOS.map(p=>p.id));
  assert.equal(new Set(LIFE_PHOTOS.map(p=>p.src)).size,11);
});
test("the eight personal notes retain Aditi's exact wording",()=>{
  assert.deepEqual(Object.values(LIFE_NOTES),[
    "i have a perfectly linear relationship of hate with odd semesters, always fumbling around.",
    "not a single night gone without all nighters",
    "i had to cut my caffeine off, some days it got that bad. yes",
    "i've been on more trips to the library than to anywhere else",
    "nerding out on everything is fun, whats the harm in trying to know a bit about everything",
    "hackathons TAUGHT me everything there was to know about team management, ive stressed over keeping the team together more than the working on the idea lol tehee",
    "hardware is so risky and yet so much fun to work with, do i see myself interested in hardware or physical ai in the future? well only time will tell",
    "presentations, so many of them, communicating what u've worked on is harder than working on the idea itself",
  ]);
  assert.deepEqual(new Set([...LIFE_PHOTOS.flatMap(p=>p.note?[p.note]:[]),"teamwork"]),new Set(Object.keys(LIFE_NOTES)));
});
test("browser copies preserve the full oriented frame and colour profile without EXIF metadata",async()=>{
  for(const photo of LIFE_PHOTOS){
    const full=await sharp(readFileSync(new URL(`../public${photo.full}`,import.meta.url))).metadata();
    const small=await sharp(readFileSync(new URL(`../public${photo.src}`,import.meta.url))).metadata();
    assert.equal(full.width,photo.width);assert.equal(full.height,photo.height);assert.equal(full.exif,undefined);assert.equal(full.orientation,undefined);assert(full.icc);
    assert(Math.max(small.width!,small.height!)<=900);assert(Math.abs(full.width!/full.height!-small.width!/small.height!)<.002);
  }
});
test("the full-photo viewer cycles through the complete roll in either direction",()=>{
  assert.equal(nextLifePhoto(0,-1),LIFE_PHOTOS.length-1);assert.equal(nextLifePhoto(LIFE_PHOTOS.length-1,1),0);
  const visited=new Set<number>();let index=0;for(let i=0;i<LIFE_PHOTOS.length;i++){visited.add(index);index=nextLifePhoto(index,1);}assert.equal(index,0);assert.equal(visited.size,11);
});
