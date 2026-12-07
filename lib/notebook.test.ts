import test from "node:test";
import assert from "node:assert/strict";
import { PUBLISHED_PROJECTS,type Project } from "../data/projects.ts";
import { buildNotebookPages,nextPage,resolvePage,visiblePages,curlPoint,hasContent,safeLink } from "./notebook/model.ts";
import { notebookEntryFrame,notebookStars } from "./notebook/entry.ts";

test("the published archive is empty and has only its real introduction and archive pages",()=>{
  assert.equal(PUBLISHED_PROJECTS.length,0);const pages=buildNotebookPages(PUBLISHED_PROJECTS);assert.deepEqual(pages.map(p=>p.kind),["intro","archive"]);
  assert.equal(nextPage(0,1,pages.length,false),null);assert.equal(nextPage(0,-1,pages.length,false),-1);assert.equal(nextPage(-1,1,pages.length,false),0);
  assert.equal(nextPage(0,1,pages.length,true),1);assert.equal(nextPage(1,1,pages.length,true),null);assert.equal(nextPage(1,-1,pages.length,true),0);
  assert.equal(visiblePages(-1,pages,false).left,null);assert.equal(visiblePages(1,pages,true).right?.kind,"archive");
});
test("real project data creates an index and variable case studies without empty optional sections",()=>{
  // Test-only content never enters the published collection.
  const fixture:Project={id:"test",slug:"test-entry",title:"Test fixture",description:"Synthetic test data only.",category:"Other",year:2026,problem:"A test question.",results:[{type:"table",caption:"Test values",columns:["x"],rows:[[1]]}],documentationUrl:"https://example.com/docs"};
  const pages=buildNotebookPages([fixture]);assert.equal(pages[1].kind,"index");assert(pages.some(p=>p.id==="test-entry"));assert(pages.some(p=>p.id==="test-entry-results"));assert(pages.some(p=>p.id==="test-entry-references"));assert(!pages.some(p=>p.id==="test-entry-approach"));
  assert.equal(resolvePage("test-entry-results",pages,true),3);assert.equal(resolvePage("test-entry-results",pages,false),2);assert.equal(resolvePage("missing",pages,false),0);assert.equal(hasContent("  "),false);
  assert.throws(()=>buildNotebookPages([fixture,fixture]),/unique/);assert.equal(safeLink("javascript:alert(1)"),undefined);
});
test("curl endpoints are exact and the bending surface has finite continuous tangents",()=>{
  for(const width of [280,620,725]){const flat=curlPoint(width,width,0),turned=curlPoint(width,width,1);assert(Math.abs(flat.x-width)<.00001);assert(Math.abs(flat.z)<.00001);assert(Math.abs(turned.x+width)<.00001);assert(Math.abs(turned.z)<.00001);
    for(let p=0;p<=1;p+=.025)for(let u=0;u<width;u+=width/22){const a=curlPoint(u,width,p),b=curlPoint(u+.01,width,p);assert(Object.values(a).every(Number.isFinite));assert(Math.hypot(b.x-a.x,b.z-a.z)<.0101);assert(a.z>=-.0001);}
  }
});
test("mathematical emergence overlaps paper formation before the notebook settles",()=>{
  const initial=notebookEntryFrame(0),middle=notebookEntryFrame(1500),final=notebookEntryFrame(2800);assert.equal(initial.labels,1);assert.equal(initial.paper,0);assert(middle.paper>0&&middle.fold>0&&middle.math>0);assert.equal(final.book,1);assert.equal(final.field,0);assert.equal(final.math,0);
  const stars=notebookStars(1440,900);assert.equal(stars.length,130);assert.deepEqual(stars,notebookStars(1440,900));assert(stars.every(p=>p.x>=0&&p.x<=1440&&p.y>=0&&p.y<=900));
});
