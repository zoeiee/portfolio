"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { CONTACT, contactLinks } from "@/data/contact";
import { SCENE, type Point } from "@/lib/scene-config";
import { ContactStory } from "@/lib/contact/story";
import { type ContactStage } from "@/lib/contact/model";
import { PostConstellation, type Channel } from "./PostConstellation";
import "./contact.css";

let prepared:Promise<void>|undefined;
let decodedArtwork:HTMLImageElement[]=[];
export function preloadContact(){
  if(!prepared){
    decodedArtwork=[SCENE.photograph,SCENE.starPhotograph].map(src=>{const image=new Image();image.src=src;return image;});
    prepared=Promise.all([...decodedArtwork.map(image=>image.decode()),document.fonts.load('400 72px "Post Display"'),document.fonts.load('400 28px "Post Hand"')]).then(()=>undefined).catch(error=>{prepared=undefined;decodedArtwork=[];throw error;});
  }
  return prepared;
}
type Resume={image:string;href:string};
type Phase="preparing"|Exclude<ContactStage,"homepage">;
export default function ContactMe({origin,reduced,direct=false,onArrive,onExit}: {
  origin:Point;reduced:boolean;direct?:boolean;onArrive:()=>void;onExit:()=>void;
}){
  const root=useRef<HTMLElement>(null),heading=useRef<HTMLHeadingElement>(null),emailText=useRef<HTMLAnchorElement>(null),copyTimer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  const story=useRef<ContactStory|null>(null),phaseRef=useRef<Phase>("preparing"),reducedRef=useRef(reduced);
  const [phase,setPhase]=useState<Phase>("preparing"),[resume,setResume]=useState<Resume|null>(null),[attempt,setAttempt]=useState(0),[failed,setFailed]=useState(false);
  const [channel,setChannel]=useState<Channel>(null),[copyState,setCopyState]=useState<"Copy"|"Copied"|"Selected">("Copy");
  const links=contactLinks(CONTACT,Boolean(resume)),documentLink=links.find(link=>link.id==="resume");
  const copyEmail=async()=>{
    if(!CONTACT.email)return;
    try{await navigator.clipboard.writeText(CONTACT.email);setCopyState("Copied");}
    catch{const selection=getSelection();if(emailText.current){selection?.removeAllRanges();const range=document.createRange();range.selectNodeContents(emailText.current.firstChild||emailText.current);selection?.addRange(range);}setCopyState("Selected");}
    clearTimeout(copyTimer.current);copyTimer.current=setTimeout(()=>setCopyState("Copy"),1800);
  };
  useEffect(()=>()=>clearTimeout(copyTimer.current),[]);
  const exit=useCallback((changeHistory=true)=>{
    if(phaseRef.current==="returning")return;phaseRef.current="returning";setPhase("returning");
    if(changeHistory&&location.hash==="#contact"){
      if(history.state?.contactPage&&!direct)history.back();else history.replaceState(history.state,"",location.pathname+location.search);
    }
    if(story.current)story.current.exit();else onExit();
  },[direct,onExit]);
  useLayoutEffect(()=>{
    let disposed=false,resizeFrame=0,localImage:string|undefined;
    const previousOverflow=document.body.style.overflow;document.body.style.overflow="hidden";
    const controller=new ContactStory(root.current!,origin,stage=>{
      if(disposed||stage==="homepage"||phaseRef.current==="returning")return;
      phaseRef.current=stage;setPhase(stage);
    },()=>{if(!disposed&&phaseRef.current!=="returning")onArrive();},()=>{if(!disposed)onExit();});story.current=controller;
    const observer=new ResizeObserver(()=>{cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(()=>controller.resize());});observer.observe(root.current!);
    const abort=new AbortController();
    const prepareResume=async()=>{
      if(!CONTACT.resumePreview||!CONTACT.resumePdf||CONTACT.resumePreviewOnly&&process.env.NODE_ENV!=="development")return;
      try{
        const response=await fetch(CONTACT.resumePreview,{cache:"no-store",signal:abort.signal});if(!response.ok)return;
        const blob=await response.blob();if(disposed)return;localImage=URL.createObjectURL(blob);
        const image=new Image();image.src=localImage;await image.decode();if(!disposed)setResume({image:localImage,href:CONTACT.resumePdf});
      }catch{/* Missing local documents are never replaced with fabricated previews. */}
    };
    void Promise.all([preloadContact(),prepareResume()]).then(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))).then(()=>{
      if(disposed||phaseRef.current==="returning")return;controller.start(reducedRef.current,direct);
    }).catch(()=>{if(!disposed)setFailed(true);});
    return()=>{disposed=true;abort.abort();cancelAnimationFrame(resizeFrame);observer.disconnect();controller.dispose();story.current=null;if(localImage)URL.revokeObjectURL(localImage);document.body.style.overflow=previousOverflow;};
  },[attempt,direct,onArrive,onExit,origin]);
  useEffect(()=>{reducedRef.current=reduced;story.current?.setReduced(reduced);},[reduced]);
  useEffect(()=>{if(phase==="open")heading.current?.focus({preventScroll:true});},[phase]);
  useEffect(()=>{
    const pop=()=>{if(location.hash!=="#contact")exit(false);};
    const keydown=(event:KeyboardEvent)=>{
      if(event.key==="Escape"){event.preventDefault();exit();return;}if(event.key!=="Tab")return;
      const controls=[...root.current!.querySelectorAll<HTMLElement>('a[href],button:not(:disabled)')].filter(element=>!element.closest("[inert]")&&getComputedStyle(element).visibility!=="hidden");
      event.preventDefault();if(!controls.length)return;const index=controls.indexOf(document.activeElement as HTMLElement);
      controls[index<0?(event.shiftKey?controls.length-1:0):(index+(event.shiftKey?-1:1)+controls.length)%controls.length].focus();
    };
    window.addEventListener("popstate",pop);window.addEventListener("hashchange",pop);window.addEventListener("keydown",keydown);
    return()=>{window.removeEventListener("popstate",pop);window.removeEventListener("hashchange",pop);window.removeEventListener("keydown",keydown);};
  },[exit]);

  return <section ref={root} className="contact-page night-post" data-phase={phase} data-channel={channel||undefined} data-reduced={reduced||undefined} role="dialog" aria-modal="true" aria-labelledby="contact-title" tabIndex={-1}>
    <div className="post-shade" aria-hidden="true"/>
    <div className="post-scroll">
      <div className="post-layout">
        <div className="post-sky">
          <div className="post-introduction">
            <p className="post-eyebrow"><span aria-hidden="true">✧</span> The Night Post</p>
            <h2 id="contact-title" ref={heading} tabIndex={-1}>Send a little<br/><em>light.</em></h2>
          </div>
          <div inert={phase!=="open"||undefined}><PostConstellation active={channel} onActive={setChannel}/></div>
        </div>
        <div className="post-contact-shell">
          <section className="post-contact-info" aria-label="Contact coordinates" inert={phase!=="open"||undefined}>
            <div className="post-contact-contents">
              <p className="post-contact-label"><span aria-hidden="true">✧</span> Find me here</p>
              <h3>{CONTACT.name}</h3>
              <dl className="post-details">
                {links.filter(link=>link.id!=="resume").map(link=><div key={link.id} className={`post-detail post-detail-${link.id}`}><dt>{link.label}</dt><dd><a ref={link.id==="email"?emailText:undefined} href={link.href} target={link.external?"_blank":undefined} rel={link.external?"noopener noreferrer":undefined} onPointerEnter={()=>setChannel(link.id as Channel)} onPointerLeave={()=>setChannel(null)} onFocus={()=>setChannel(link.id as Channel)} onBlur={()=>setChannel(null)}>{link.text}<span aria-hidden="true"> ↗</span></a>
                  {link.id==="email"&&<button className="post-copy" onClick={()=>void copyEmail()} aria-label="Copy email address" title={copyState}><svg viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M6 6H14V15H6Z M3 12V3H11" stroke="currentColor" strokeWidth="1"/></svg><span className="post-copy-feedback" aria-live="polite">{copyState==="Copy"?"":copyState}</span></button>}
                </dd></div>)}
              </dl>
              {resume&&documentLink&&<div className="post-resume"><a href={documentLink.href} target="_blank" rel="noopener noreferrer" aria-label="Open Aditi Jha’s full résumé PDF">
                {/* Original PDF first page. Local-only; no rewritten content. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={resume.image} alt="First page of Aditi Jha’s current résumé" width="603" height="780"/><span><strong>Résumé</strong><span>Open the document ↗</span></span>
              </a></div>}
            </div>
          </section>
        </div>
      </div>
    </div>
    <canvas className="post-courier" aria-hidden="true"/>
    <button className="post-back" onClick={()=>exit()}>← Home</button>
    <span className="post-location" aria-hidden="true">Correspondence <span>·</span> Under the same sky</span>
    {failed&&<div className="post-error" role="alert"><p>The mountain scene couldn’t be loaded.</p><button onClick={()=>{setFailed(false);setAttempt(value=>value+1);}}>Try again</button><button onClick={()=>exit()}>← Home</button></div>}
  </section>;
}
