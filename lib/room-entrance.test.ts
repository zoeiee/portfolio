import test from "node:test";
import assert from "node:assert/strict";
import { containsPoint, initialInvitation, invitationReducer } from "./impossible-room/entrance.ts";
import { hotspotBounds, roomCamera } from "./impossible-room/math.ts";
import { roomObject } from "./impossible-room/config.ts";

test("the glass appears only after arrival, and a background dismissal never queues a chapter", () => {
  assert.equal(invitationReducer(initialInvitation,{type:"dismiss",mirror:true}),initialInvitation);
  const visible = invitationReducer(initialInvitation,{type:"arrived"});
  const revealing = invitationReducer(visible,{type:"dismiss",mirror:false});
  assert.equal(revealing.phase,"revealing"); assert.equal(revealing.activateMirror,false);
  const complete = invitationReducer(revealing,{type:"revealed"});
  assert.equal(complete.phase,"dismissed");
  assert.equal(invitationReducer(complete,{type:"arrived"}),complete,"overview and repeated arrival cannot reintroduce the invitation");
});

test("one mirror click retains its intent through reveal; repeated clicks cannot duplicate or change it", () => {
  const visible = invitationReducer(initialInvitation,{type:"arrived"});
  const revealing = invitationReducer(visible,{type:"dismiss",mirror:true});
  assert.equal(invitationReducer(revealing,{type:"dismiss",mirror:false}),revealing);
  assert.equal(invitationReducer(revealing,{type:"dismiss",mirror:true}),revealing);
  const complete = invitationReducer(revealing,{type:"revealed"});
  assert.equal(complete.activateMirror,true);
  assert.equal(invitationReducer(complete,{type:"revealed"}),complete);
  assert.equal(invitationReducer(complete,{type:"dismiss",mirror:true}),complete);
});

test("mirror click detection uses the same projected touch target at desktop and mobile sizes", () => {
  for (const [width,height] of [[1440,900],[390,844],[320,568],[844,390]]) {
    const camera = roomCamera(width,height);
    const source = hotspotBounds(camera,roomObject("mirror"));
    const target = {left:camera.x+source.left*camera.scale,top:camera.y+source.top*camera.scale,width:source.width*camera.scale,height:source.height*camera.scale};
    assert.ok(containsPoint(target,target.left+target.width/2,target.top+target.height/2));
    assert.ok(!containsPoint(target,16,height-80));
    assert.ok(!containsPoint(target,target.left+target.width+1,target.top));
  }
});
