"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { CONTACT, contactLinks } from "@/data/contact";
import { SCENE, type Point } from "@/lib/scene-config";
import { ContactStory } from "@/lib/contact/story";
import { CONTACT_SCENE, type ContactStage } from "@/lib/contact/model";
import { WinterForeground } from "./WinterForeground";
import "./contact.css";

let prepared:Promise<void>|undefined;
let decodedArtwork:HTMLImageElement[]=[];
export function preloadContact(){
  if(!prepared){
    decodedArtwork=[CONTACT_SCENE.image,SCENE.photograph,SCENE.starPhotograph].map(src=>{const image=new Image();image.src=src;return image;});
    prepared=Promise.all(decodedArtwork.map(image=>image.decode())).then(()=>undefined).catch(error=>{prepared=undefined;decodedArtwork=[];throw error;});
  }
  return prepared;
}
type Resume={image:string;href:string};
type Phase="preparing"|Exclude<ContactStage,"homepage">;
export default function ContactMe({origin,reduced,direct=false,onArrive,onExit}: {
  origin:Point;reduced:boolean;direct?:boolean;onArrive:()=>void;onExit:()=>void;
}){
  const root=useRef<HTMLElement>(null),heading=useRef<HTMLHeadingElement>(null),art=useRef<HTMLImageElement>(null);
  const story=useRef<ContactStory|null>(null),phaseRef=useRef<Phase>("preparing"),reducedRef=useRef(reduced);
  const [phase,setPhase]=useState<Phase>("preparing"),[resume,setResume]=useState<Resume|null>(null),[attempt,setAttempt]=useState(0),[failed,setFailed]=useState(false);
  const links=contactLinks(CONTACT,Boolean(resume)),documentLink=links.find(link=>link.id==="resume");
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
    void Promise.all([preloadContact(),prepareResume()]).then(()=>art.current?.decode()).then(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))).then(()=>{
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

  return <section ref={root} className="contact-page" data-phase={phase} data-reduced={reduced||undefined} role="dialog" aria-modal="true" aria-labelledby="contact-title" tabIndex={-1}>
    <div className="contact-scroll">
      <div className="contact-layout">
        <div className="contact-scene" aria-hidden="true">
          <div className="contact-art">
            {/* Exact uploaded pixels: no generated replacement or transform track. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img ref={art} className="contact-original" src={CONTACT_SCENE.image} width={CONTACT_SCENE.width} height={CONTACT_SCENE.height} alt="" decoding="async" draggable={false}/>
            <svg className="contact-window-light" viewBox="0 0 540 268" preserveAspectRatio="none">
              <path d="M122 194 151 194 151 211 122 211Z" fill="#f2c986"/>
            </svg>
          </div>
        </div>
        <div className="contact-content" inert={phase!=="open"||undefined}>
          <h2 id="contact-title" ref={heading} tabIndex={-1}>{CONTACT.name}</h2>
          <dl className="contact-details">
            {links.filter(link=>link.id!=="resume").map(link=><div key={link.id} className="contact-detail"><dt>{link.label}</dt><dd><a href={link.href} target={link.external?"_blank":undefined} rel={link.external?"noopener noreferrer":undefined}>{link.text}<span aria-hidden="true"> ↗</span></a></dd></div>)}
          </dl>
          {resume&&documentLink&&<div className="contact-resume"><p>Résumé</p><a href={documentLink.href} target="_blank" rel="noopener noreferrer" aria-label="Open Aditi Jha’s full résumé PDF">
            {/* The original PDF's first page, rendered locally without rewriting it. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={resume.image} alt="First page of Aditi Jha’s current résumé" width="603" height="780"/><span>Open PDF ↗</span>
          </a></div>}
        </div>
      </div>
    </div>
    <WinterForeground/><WinterForeground near/>
    <div className="contact-snow-veil" aria-hidden="true"/>
    <canvas className="contact-weather" aria-hidden="true"/>
    <button className="contact-back" onClick={()=>exit()}>← Home</button>
    {failed&&<div className="contact-error" role="alert"><p>The uploaded cabin image couldn’t be loaded.</p><button onClick={()=>{setFailed(false);setAttempt(value=>value+1);}}>Try again</button><button onClick={()=>exit()}>← Home</button></div>}
  </section>;
}
