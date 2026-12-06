import test from "node:test";
import assert from "node:assert/strict";
import { initialInvitation, invitationReducer } from "./impossible-room/entrance.ts";

test("the full fog appears after arrival and dismissing it never selects a chapter", () => {
  assert.equal(invitationReducer(initialInvitation,{type:"dismiss"}),initialInvitation);
  const visible=invitationReducer(initialInvitation,{type:"arrived"});
  assert.equal(visible.phase,"visible");
  const revealing=invitationReducer(visible,{type:"dismiss"});
  assert.deepEqual(revealing,{phase:"revealing"});
  assert.equal(invitationReducer(revealing,{type:"dismiss"}),revealing);
  assert.deepEqual(invitationReducer(revealing,{type:"revealed"}),{phase:"dismissed"});
});

test("overview, revisits and repeated inputs cannot resurrect the fog or queue Mirror", () => {
  const visible=invitationReducer(initialInvitation,{type:"arrived"});
  const complete=invitationReducer(invitationReducer(visible,{type:"dismiss"}),{type:"revealed"});
  assert.equal(invitationReducer(complete,{type:"dismiss"}),complete);
  assert.equal(invitationReducer(complete,{type:"arrived"}),complete);
  assert.equal(invitationReducer(complete,{type:"revealed"}),complete);
  assert.ok(!("activateMirror" in complete));
});
