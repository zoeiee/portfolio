import test from "node:test";
import assert from "node:assert/strict";
import { CONTACT, contactLinks } from "../data/contact.ts";
import { contactApproach, contactArtFrame, contactBackdropPose, contactPainting } from "./contact/model.ts";
import { localResumeAllowed } from "./contact/resume-policy.ts";

test("Contact Me uses the supplied destinations and hides the unapproved résumé in production",()=>{
  assert.deepEqual(contactLinks(CONTACT).map(({id,href})=>({id,href})),[
    {id:"email",href:"mailto:aditi.jha.workdesk@gmail.com"},
    {id:"linkedin",href:"https://www.linkedin.com/in/aditi-jha-335048378/"},
    {id:"github",href:"https://github.com/zoeiee"},
  ]);
  assert.equal(contactLinks(CONTACT,true).at(-1)?.href,"/local-resume.pdf");
  assert.equal(contactLinks({...CONTACT,resumePreviewOnly:false,resumePdf:"/documents/approved-resume.pdf"}).at(-1)?.href,"/documents/approved-resume.pdf");
});
test("Contact configuration rejects invalid email, unsafe links and non-PDF documents",()=>{
  assert.deepEqual(contactLinks({...CONTACT,email:"name@example.com\r\nBcc:other@example.com",githubUrl:"javascript:alert(1)",linkedinUrl:"not a URL",resumePdf:"/missing-document.html"},true),[]);
  assert.equal(contactLinks({...CONTACT,resumePreviewOnly:false,resumePdf:"//example.com/private.pdf"}).some(link=>link.id==="resume"),false);
});
test("the temporary résumé is restricted to loopback development, even if deployed with its path configured",()=>{
  for(const host of ["127.0.0.1","localhost","[::1]"])assert(localResumeAllowed("development",host));
  for(const environment of ["production","test",undefined])assert(!localResumeAllowed(environment,"127.0.0.1"));
  for(const host of ["example.com","localhost.example.com","192.168.1.8"])assert(!localResumeAllowed("development",host));
});
test("the cabin window starts at the mountain marker without stretching the painting",()=>{
  for(const view of [{width:1440,height:900},{width:390,height:844},{width:820,height:1180},{width:844,height:390}]){
    const origin={x:view.width*.63,y:view.height*.72},flight=contactApproach(view,origin),frame=contactArtFrame(view),painting=contactPainting(view);
    assert(Math.abs(frame.width/frame.height-painting.width/painting.height)<1e-9);
    assert(flight.window.x>0&&flight.window.x<view.width&&flight.window.y>0&&flight.window.y<view.height);
    const match=flight.from.match(/translate3d\(([^p]+)px,([^p]+)px/)!;
    assert(Math.abs(flight.window.x+Number(match[1])-origin.x)<1e-8);
    assert(Math.abs(flight.window.y+Number(match[2])-origin.y)<1e-8);
  }
});
test("the same mountain backdrop covers the viewport at every approach frame, including short scrolled pages",()=>{
  for(const view of [{width:1920,height:1080},{width:1440,height:900},{width:390,height:844},{width:320,height:568},{width:844,height:390}]){
    for(const fraction of [.2,.64,.92]){
      const origin={x:view.width*.63,y:view.height*fraction},bounds={left:0,top:view.height<480?-40:0,width:view.width,height:Math.max(480,view.height)},to=contactBackdropPose(view,origin,bounds);
      for(let i=0;i<=20;i++){
        const t=i/20,scale=1+(to.scale-1)*t,x=to.x*t,y=to.y*t;
        assert(origin.x+(bounds.left-origin.x)*scale+x<=.01);
        assert(origin.x+(bounds.left+bounds.width-origin.x)*scale+x>=view.width-.01);
        assert(origin.y+(bounds.top-origin.y)*scale+y<=.01);
        assert(origin.y+(bounds.top+bounds.height-origin.y)*scale+y>=view.height-.01);
      }
    }
  }
});
