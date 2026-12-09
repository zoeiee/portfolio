import test from "node:test";
import assert from "node:assert/strict";
import { TEMPORARY_PROJECTS, type Project } from "../data/projects.ts";
import { cameraPose, parentRoute, placeChambers, projectLayers, projectLinks, readWorksRoute, SECTION, sectionHeight, surfaceRoute, worksPath } from "./works/model.ts";

test("the archive has exactly two unpublished chambers without fabricated work",()=>{
  assert.deepEqual(TEMPORARY_PROJECTS.map(p=>[p.slug,p.title]),[["project-1","Project 1"],["project-2","Project 2"]]);
  for(const project of TEMPORARY_PROJECTS){assert.equal(project.placeholder,true);assert.equal(project.results,undefined);assert.equal(project.repositoryUrl,undefined);assert.equal(projectLayers(project).length,7);assert(projectLayers(project).every(layer=>layer.fields.length===0));}
});

test("deep links and parent routes preserve chamber identity and reject unavailable layers",()=>{
  const project=TEMPORARY_PROJECTS[0];
  const route=readWorksRoute("#works/project-1/foundations");assert.equal(route.project,project);assert.equal(route.layer,"foundations");
  assert.equal(worksPath(parentRoute(route)!),"#works/project-1");assert.equal(worksPath(parentRoute(parentRoute(route)!)!),"#works");assert.equal(parentRoute(surfaceRoute),null);
  assert.deepEqual(readWorksRoute("#works/unknown/method"),surfaceRoute);assert.equal(readWorksRoute("#works/project-1/old-whiteboard").layer,"overview");
  const published:Project={id:"sample",slug:"sample",title:"Test only",results:"Test fixture"};
  assert.equal(readWorksRoute("#works/sample/question",[published]).layer,"overview");
});

test("the mountain grows to twelve distinct chambers without moving earlier work",()=>{
  const projects=Array.from({length:12},(_,i)=>({id:`fixture-${i}`,slug:`fixture-${i}`,title:`Test ${i}`}));
  const small=placeChambers(projects.slice(0,2)),large=placeChambers(projects);
  assert.deepEqual(large.slice(0,2),small);assert.equal(new Set(large.map(c=>`${c.x},${c.y}`)).size,12);assert(sectionHeight(large)>SECTION.height);
  for(const chamber of large){assert(chamber.x-chamber.width/2>=0);assert(chamber.x+chamber.width/2<=SECTION.width);assert(chamber.y+chamber.height/2<sectionHeight(large));}
  for(let i=0;i<large.length;i++)for(let j=i+1;j<large.length;j++)assert(Math.abs(large[i].x-large[j].x)>(large[i].width+large[j].width)/2||Math.abs(large[i].y-large[j].y)>(large[i].height+large[j].height)/2);
});

test("camera positions the chosen cavity at the viewport center while retaining map pan",()=>{
  const chamber=placeChambers(TEMPORARY_PROJECTS)[1],view={width:390,height:844},pan={x:725,y:0};
  const pose=cameraPose(chamber,view,.75,pan);
  assert(Math.abs(chamber.x*pose.scale+pose.x-pan.x-view.width*.5)<.01);assert(Math.abs(chamber.y*pose.scale+pose.y-pan.y-view.height*.52)<.01);
  assert.deepEqual(cameraPose(undefined,view,.75,pan),{x:0,y:0,scale:.75});
  assert(cameraPose(chamber,view,.75,pan,"method").scale>pose.scale);
});

test("real projects expose their own populated layers and safe resources",()=>{
  const project:Project={id:"fixture",slug:"fixture",title:"Test only",theory:[{type:"equation",expression:"1 + 1 = 2",description:"Sum"}],results:"Test result",repositoryUrl:"javascript:alert(1)",documentationUrl:"https://example.com/notes"};
  assert.deepEqual(projectLayers(project).map(layer=>layer.id),["overview","foundations","results"]);assert.deepEqual(projectLinks(project),[{label:"Documentation",href:"https://example.com/notes"}]);
});
