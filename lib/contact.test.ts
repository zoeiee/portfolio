import test from "node:test";
import assert from "node:assert/strict";
import { CONTACT, contactLinks } from "../data/contact.ts";
import { POST_TIMING, postFrame, courierPoint } from "./contact/model.ts";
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
test("the night-post courier connects the original mountain marker to the measured constellation",()=>{
  const from={x:900,y:630},to={x:350,y:460},view={width:1440,height:900};
  assert.deepEqual(courierPoint(0,from,to,view),from);assert.deepEqual(courierPoint(1,from,to,view),to);
  let previous=from.x;for(let i=0;i<=100;i++){const p=courierPoint(i/100,from,to,view);assert(Number.isFinite(p.x)&&Number.isFinite(p.y));assert(p.x<=previous+.001);previous=p.x;}
});
test("contact coordinates emerge after the constellation begins tracing, without gating any destination",()=>{
  assert.equal(postFrame(500).stage,"tracing");assert.equal(postFrame(1800).stage,"revealing");assert.equal(postFrame(POST_TIMING.arrival).stage,"open");
  assert.equal(postFrame(1000).contents,0);const final=postFrame(POST_TIMING.arrival);assert.equal(final.contents,1);assert.equal(final.drawing,1);assert.equal(final.courier,0);assert.equal(final.home,0);
});
