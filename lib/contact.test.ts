import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { CONTACT, contactLinks } from "../data/contact.ts";
import { CONTACT_SCENE, contactFrame, starPath } from "./contact/model.ts";
import { localResumeAllowed } from "./contact/resume-policy.ts";

test("Contact Me displays the supplied destinations and hides the unapproved résumé in production",()=>{
  assert.deepEqual(contactLinks(CONTACT).map(({id,href})=>({id,href})),[
    {id:"email",href:"mailto:aditi.jha.workdesk@gmail.com"},
    {id:"linkedin",href:"https://www.linkedin.com/in/aditi-jha-335048378/"},
    {id:"github",href:"https://github.com/zoeiee"},
  ]);
  assert.deepEqual(contactLinks(CONTACT).map(link=>link.text),[CONTACT.email,"linkedin.com/in/aditi-jha-335048378/","github.com/zoeiee"]);
  assert.equal(contactLinks(CONTACT,true).at(-1)?.href,"/local-resume.pdf");
  assert.equal(contactLinks({...CONTACT,resumePreviewOnly:false,resumePdf:"/documents/approved-resume.pdf"}).at(-1)?.href,"/documents/approved-resume.pdf");
});
test("Contact configuration rejects invalid email, unsafe links and non-PDF documents",()=>{
  assert.deepEqual(contactLinks({...CONTACT,email:"name@example.com\r\nBcc:other@example.com",githubUrl:"javascript:alert(1)",linkedinUrl:"not a URL",resumePdf:"/missing-document.html"},true),[]);
  assert.equal(contactLinks({...CONTACT,resumePreviewOnly:false,resumePdf:"//example.com/private.pdf"}).some(link=>link.id==="resume"),false);
});
test("the temporary résumé and its preview are restricted to loopback development",()=>{
  for(const host of ["127.0.0.1","localhost","[::1]"])assert(localResumeAllowed("development",host));
  for(const environment of ["production","test",undefined])assert(!localResumeAllowed(environment,"127.0.0.1"));
  for(const host of ["example.com","localhost.example.com","192.168.1.8"])assert(!localResumeAllowed("development",host));
});
test("Contact uses the exact uploaded cabin bytes without a generated or colour-graded replacement",()=>{
  const bytes=readFileSync(new URL(`../public${CONTACT_SCENE.image}`,import.meta.url));
  assert.equal(createHash("sha256").update(bytes).digest("hex"),"b76f2098a109668ebc0bad08ec32d940f3d05e3d863e396e4f07c746f9b63180");
});
test("the story follows a star, travels through foreground planes, reveals the cabin and then the details",()=>{
  const origin={x:900,y:630},window={x:365,y:740},view={width:1440,height:900};
  assert.deepEqual(starPath(1200,origin,view),origin);
  assert.equal(contactFrame(600,origin,window,view).stage,"star");
  assert.equal(contactFrame(1600,origin,window,view).stage,"journey");
  assert.equal(contactFrame(3100,origin,window,view).stage,"reveal");
  assert.equal(contactFrame(4500,origin,window,view).stage,"open");
  assert.equal(contactFrame(1500,origin,window,view).star.trail,0);
  const journey=contactFrame(2100,origin,window,view);assert(journey.near>0&&journey.far>0);assert.equal(journey.reveal,0);
  const arrival=contactFrame(4500,origin,window,view);assert.deepEqual(arrival.star.point,window);assert.equal(arrival.star.alpha,0);assert.equal(arrival.reveal,1);assert.equal(arrival.copy,1);assert.equal(arrival.near,0);assert.equal(arrival.far,0);
  for(const time of [1200,2800,3800]){const before=contactFrame(time-.01,origin,window,view),after=contactFrame(time+.01,origin,window,view);assert(Math.hypot(before.star.point.x-after.star.point.x,before.star.point.y-after.star.point.y)<.1);}
});
