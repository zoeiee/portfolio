import test from "node:test";
import assert from "node:assert/strict";
import { WORKS_PROJECTS, type Project } from "../data/projects.ts";
import { cameraFlight, cameraPose, chamberFrame, homeCamera, overviewScale, parentRoute, placeChambers, projectLayers, projectLinks, readWorksRoute, SECTION, sectionHeight, surfacePanoramaRect, SURFACE, surfaceDepthScale, surfaceRoute, worksPath } from "./works/model.ts";

test("My Works contains six distinct studies with findings and public sources",()=>{
  assert.equal(WORKS_PROJECTS.length,6);
  assert.equal(new Set(WORKS_PROJECTS.map(project=>project.slug)).size,6);
  for (const category of ["Fintech · Data analysis","Bio · Machine learning"]) {
    assert.equal(WORKS_PROJECTS.filter(project=>project.category===category).length,3);
  }
  for (const project of WORKS_PROJECTS) {
    assert(project.summary && project.results && project.technologies?.length);
    assert.equal(projectLinks(project).length,2);
    assert.equal(readWorksRoute(`#works/${project.slug}`).project,project);
  }
});

test("deep links and parent routes preserve chamber identity and reject unavailable layers",()=>{
  const project=WORKS_PROJECTS[0];
  const route=readWorksRoute("#works/upi-payments/results");assert.equal(route.project,project);assert.equal(route.layer,"results");
  assert.equal(worksPath(parentRoute(route)!),"#works/upi-payments");assert.equal(worksPath(parentRoute(parentRoute(route)!)!),"#works");assert.equal(parentRoute(surfaceRoute),null);
  assert.deepEqual(readWorksRoute("#works/unknown/method"),surfaceRoute);assert.equal(readWorksRoute("#works/upi-payments/old-whiteboard").layer,"overview");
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
  const chamber=placeChambers(WORKS_PROJECTS)[1],view={width:1440,height:900},pan={x:725,y:0};
  const pose=cameraPose(chamber,view,.75,pan);
  assert(Math.abs(chamber.x*pose.scale+pose.x-pan.x-view.width*.5)<.01);assert(Math.abs(chamber.y*pose.scale+pose.y-pan.y-view.height*.5)<.01);
  assert.deepEqual(cameraPose(undefined,view,.75,pan),{x:0,y:0,scale:.75});
  assert(cameraPose(chamber,view,.75,pan,"method").scale>pose.scale);
});

test("HOME_VIEW is the exact inverse of the actual homepage photograph rectangle",()=>{
  for(const photo of [{left:0,top:98,width:1440},{left:-101,top:400,width:624},{left:0,top:137,width:820}]){
    const pose=homeCamera(photo);
    assert(Math.abs(SURFACE.left*pose.scale+pose.x-photo.left)<1e-8);
    assert(Math.abs(SURFACE.top*pose.scale+pose.y-photo.top)<1e-8);
    assert.equal(SURFACE.width*pose.scale,photo.width);
    for(const [u,v] of [[.185,.675],[.459,.633],[.631,.505],[.853,.532]]){
      const world={x:SURFACE.left+u*SURFACE.width,y:SURFACE.top+v*SURFACE.width*.75};
      assert(Math.abs(world.x*pose.scale+pose.x-(photo.left+u*photo.width))<1e-8);
      assert(Math.abs(world.y*pose.scale+pose.y-(photo.top+v*photo.width*.75))<1e-8);
    }
  }
});

test("every responsive overview pulls back, and portrait arrival remains inside the selected cave",()=>{
  for(const view of [{width:1440,height:900},{width:390,height:844},{width:820,height:1180},{width:844,height:390}]){
    const home=homeCamera({left:0,top:100,width:view.width*(view.width<640?1.6:1)});
    assert(overviewScale(view,home)<home.scale);
    for(const chamber of placeChambers(WORKS_PROJECTS)){
      const frame=chamberFrame(chamber),pose=cameraPose(chamber,view,.75,{x:0,y:0});
      const focusX=(view.width*.5-pose.x)/pose.scale;
      assert(focusX>frame.left&&focusX<frame.left+frame.width);
      assert(frame.width*pose.scale>=view.width&&frame.height*pose.scale>=view.height);
      assert(Math.abs(chamber.y*pose.scale+pose.y-view.height*.5)<1e-8);
    }
  }
});

test("real projects expose their own populated layers and safe resources",()=>{
  const project:Project={id:"fixture",slug:"fixture",title:"Test only",theory:[{type:"equation",expression:"1 + 1 = 2",description:"Sum"}],results:"Test result",repositoryUrl:"javascript:alert(1)",documentationUrl:"https://example.com/notes"};
  assert.deepEqual(projectLayers(project).map(layer=>layer.id),["overview","foundations","results"]);assert.deepEqual(projectLinks(project),[{label:"Documentation",href:"https://example.com/notes"}]);
});


test("surface projection pulls back monotonically and reverses without a zoom overshoot",()=>{
  for(const view of [{width:1440,height:900},{width:390,height:844},{width:820,height:1180}]){
    const home=homeCamera({left:0,top:100,width:view.width*(view.width<640?1.6:1)}),scale=overviewScale(view,home),map={x:0,y:0,scale},depth=surfaceDepthScale(home,scale);
    const down=cameraFlight(home,map,1,depth).map(frame=>frame.pose.scale*frame.depth);
    const up=cameraFlight(map,home,depth,1).map(frame=>frame.pose.scale*frame.depth);
    assert(down.at(-1)!<down[0]);
    for(let i=1;i<down.length;i++){assert(down[i]<=down[i-1]);assert(up[i]>=up[i-1]);}
    assert(Math.abs(up.at(-1)!-home.scale)<1e-8);
  }
});


test("panorama wings extend to both world edges while the original centre stays registered",()=>{
  for(const photo of [{left:0,top:98,width:1440,height:1080},{left:-101,top:400,width:624,height:468},{left:0,top:137,width:820,height:615}]){
    const home=homeCamera(photo),panorama=surfacePanoramaRect(photo);
    const left=(panorama.left-home.x)/home.scale,right=(panorama.left+panorama.width-home.x)/home.scale;
    assert(Math.abs(left)<1e-8);assert(Math.abs(right-SECTION.width)<1e-8);
    assert.equal(panorama.left+panorama.width*.25,photo.left);
    assert.equal(panorama.width*.5,photo.width);assert.equal(panorama.top,photo.top);
  }
});
