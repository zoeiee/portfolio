import test from "node:test";
import assert from "node:assert/strict";
import { CHAPTER_ORDER } from "./impossible-room/content.ts";
import { canChoose, guidedTarget, illuminatedObjects, initialStory, nextStoryTarget, storyReducer, type RoomStory } from "./impossible-room/navigation.ts";

const settle = (state:RoomStory) => storyReducer(state,{type:"settled",transitionId:state.transitionId});
function readEnd(state:RoomStory) { return storyReducer(state,{type:"read",id:state.active!,transitionId:state.transitionId,top:200,atEnd:true}); }
function mirror() { return settle(storyReducer(storyReducer(initialStory,{type:"arrived"}),{type:"choose",id:"mirror"})); }

test("fog hides all magic; completing the story enchants six separate objects, and revisits isolate one",()=>{
  let state=storyReducer(initialStory,{type:"arrived"});
  assert.deepEqual(illuminatedObjects(state,false),[]);
  assert.deepEqual(illuminatedObjects(state,true),["mirror"]);
  state=mirror();
  for(let i=0;i<6;i++)state=settle(storyReducer(readEnd(state),{type:"next"}));
  assert.equal(state.phase,"complete");
  assert.deepEqual(illuminatedObjects(state,true),CHAPTER_ORDER);
  state=settle(storyReducer(state,{type:"overview"}));
  assert.deepEqual(illuminatedObjects(state,true),CHAPTER_ORDER);
  state=settle(storyReducer(state,{type:"choose",id:"window"}));
  assert.deepEqual(illuminatedObjects(state,true),["window"]);
  state=settle(storyReducer(state,{type:"restart"}));
  assert.deepEqual(illuminatedObjects(state,true),["mirror"]);
  assert.deepEqual(illuminatedObjects(state,false),[]);
});

test("only Mirror can start, and navigation waits for real reading completion",()=>{
  const ready=storyReducer(initialStory,{type:"arrived"});
  for(const id of CHAPTER_ORDER.slice(1)) { assert.equal(canChoose(ready,id),false); assert.equal(storyReducer(ready,{type:"choose",id}),ready); }
  const moving=storyReducer(ready,{type:"choose",id:"mirror"});
  assert.equal(storyReducer(moving,{type:"next"}),moving);
  assert.equal(storyReducer(moving,{type:"settled",transitionId:moving.transitionId-1}),moving);
  const reading=settle(moving);
  assert.equal(storyReducer(reading,{type:"next"}),reading);
  assert.equal(reading.reading.top,0); assert.equal(reading.started,true);
  const reset=storyReducer(readEnd(reading),{type:"choose",id:"mirror"});
  assert.equal(reset.phase,"reading","reopening the current chapter doesn't wait for an unnecessary camera move");
  assert.deepEqual(reset.reading,{top:0,atEnd:false});
  assert.ok(reset.transitionId>reading.transitionId);
});

test("canonical six-chapter progression completes once without duplicate history",()=>{
  let state=mirror();
  for(let index=0;index<CHAPTER_ORDER.length;index++) {
    assert.equal(state.active,CHAPTER_ORDER[index]);
    assert.equal(state.furthestCompleted,index-1);
    state=storyReducer(readEnd(state),{type:"next"});
    const duplicate=storyReducer(state,{type:"next"}); assert.equal(duplicate,state);
    if(index<5) state=settle(state);
  }
  assert.equal(state.phase,"complete");
  assert.deepEqual(state.visited,CHAPTER_ORDER); assert.deepEqual(state.completed,CHAPTER_ORDER);
  assert.equal(new Set(state.visited).size,6); assert.equal(state.furthestCompleted,5);
});

test("revisiting resets reading and resumes the unfinished frontier rather than replaying completed chapters",()=>{
  let state=mirror();
  state=settle(storyReducer(readEnd(state),{type:"next"}));
  state=settle(storyReducer(readEnd(state),{type:"next"}));
  assert.equal(state.active,"bookshelf"); assert.deepEqual(state.completed,["mirror","desk"]);
  state=settle(storyReducer(state,{type:"choose",id:"mirror"}));
  assert.equal(state.reading.top,0); assert.equal(state.reading.atEnd,false);
  assert.equal(nextStoryTarget(state),"bookshelf");
  state=storyReducer(readEnd(state),{type:"next"});
  assert.equal(state.active,"bookshelf"); assert.deepEqual(state.completed,["mirror","desk"]);
  assert.deepEqual(state.visited,["mirror","desk","bookshelf"]);
});

test("View Room cancels stale camera and reading callbacks while preserving history",()=>{
  let state=mirror();
  state=storyReducer(readEnd(state),{type:"next"});
  const obsolete=state.transitionId;
  state=storyReducer(state,{type:"overview"});
  assert.equal(state.active,null); assert.equal(state.phase,"overviewing");
  assert.equal(storyReducer(state,{type:"settled",transitionId:obsolete}),state);
  state=settle(state);
  assert.equal(state.phase,"overview"); assert.equal(state.shown,null);
  assert.deepEqual(state.completed,["mirror"]); assert.equal(guidedTarget(state),"desk");
  const stale=storyReducer(state,{type:"read",id:"mirror",transitionId:obsolete,top:500,atEnd:true});
  assert.equal(stale,state);
});

test("a valid revisit can supersede camera travel and obsolete timers cannot win",()=>{
  let state=storyReducer(readEnd(mirror()),{type:"next"});
  const oldToken=state.transitionId;
  state=storyReducer(state,{type:"choose",id:"mirror"});
  assert.ok(state.transitionId>oldToken);
  assert.equal(storyReducer(state,{type:"settled",transitionId:oldToken}),state);
  assert.equal(settle(state).active,"mirror");
  assert.equal(storyReducer(state,{type:"choose",id:"window"}),state);
});

test("Start Again resets overview, progress, camera target and scroll; old session work is invalid",()=>{
  let state=settle(storyReducer(readEnd(mirror()),{type:"next"}));
  const old=state.transitionId;
  state=storyReducer(state,{type:"restart"});
  assert.equal(state.phase,"overviewing"); assert.equal(state.active,null); assert.equal(state.started,false);
  assert.deepEqual(state.completed,[]); assert.deepEqual(state.visited,[]); assert.equal(state.furthestCompleted,-1);
  assert.deepEqual(state.reading,{top:0,atEnd:false});
  assert.equal(storyReducer(state,{type:"settled",transitionId:old}),state);
  state=settle(state); assert.equal(guidedTarget(state),"mirror"); assert.equal(canChoose(state,"desk"),false);
});

test("returning absorbs pending callbacks and repeated navigation",()=>{
  const state=storyReducer(mirror(),{type:"return"});
  assert.equal(state.phase,"returning");
  for(const action of [{type:"restart"},{type:"overview"},{type:"next"},{type:"choose",id:"mirror"},{type:"settled",transitionId:state.transitionId}] as const) assert.equal(storyReducer(state,action),state);
});
