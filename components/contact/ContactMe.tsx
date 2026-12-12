"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { CONTACT, contactLinks } from "@/data/contact";
import { SCENE, type Point } from "@/lib/scene-config";
import { ContactCamera } from "@/lib/contact/camera";
import { createContactAtmosphere } from "@/lib/contact/atmosphere";
import { CONTACT_SCENE } from "@/lib/contact/model";
import "./contact.css";

let prepared:Promise<void>|undefined;
let decodedArtwork:HTMLImageElement[]=[];
export function preloadContact() {
  if(!prepared){
    decodedArtwork=[CONTACT_SCENE.image,CONTACT_SCENE.portrait.image,SCENE.photograph,SCENE.starPhotograph].map(src=>{const image=new Image();image.src=src;return image;});
    prepared=Promise.all(decodedArtwork.map(image=>image.decode())).then(()=>undefined).catch(error=>{prepared=undefined;decodedArtwork=[];throw error;});
  }
  return prepared;
}
type Phase="preparing"|"entering"|"open"|"returning";
export default function ContactMe({origin,reduced,direct=false,onArrive,onExit}: {
  origin:Point;reduced:boolean;direct?:boolean;onArrive:()=>void;onExit:()=>void;
}) {
  const root=useRef<HTMLElement>(null),heading=useRef<HTMLHeadingElement>(null),art=useRef<HTMLImageElement>(null);
  const snow=useRef<HTMLCanvasElement>(null),smoke=useRef<HTMLCanvasElement>(null);
  const camera=useRef<ContactCamera|null>(null),atmosphere=useRef<ReturnType<typeof createContactAtmosphere>|null>(null);
  const phaseRef=useRef<Phase>("preparing"),reducedRef=useRef(reduced);
  const [phase,setPhase]=useState<Phase>("preparing"),[previewResume,setPreviewResume]=useState(false),[attempt,setAttempt]=useState(0);
  const [failed,setFailed]=useState(false);
  const links=contactLinks(CONTACT,previewResume);

  const exit=useCallback((changeHistory=true)=>{
    if(phaseRef.current==="returning")return;
    phaseRef.current="returning";setPhase("returning");
    if(changeHistory&&location.hash==="#contact"){
      if(history.state?.contactPage&&!direct)history.back();
      else history.replaceState(history.state,"",location.pathname+location.search);
    }
    if(camera.current)camera.current.exit();else onExit();
  },[direct,onExit]);

  useLayoutEffect(()=>{
    let disposed=false,resizeFrame=0;
    const previousOverflow=document.body.style.overflow;document.body.style.overflow="hidden";
    const controller=new ContactCamera(root.current!,origin,()=>{
      if(disposed||phaseRef.current==="returning")return;
      phaseRef.current="open";setPhase("open");onArrive();
    },()=>{if(!disposed)onExit();});
    camera.current=controller;
    const weather=createContactAtmosphere(snow.current!,smoke.current!,root.current!);atmosphere.current=weather;
    const observer=new ResizeObserver(()=>{cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(()=>controller.resize());});observer.observe(root.current!);
    void preloadContact().then(()=>art.current?.decode()).then(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))).then(()=>{
      if(disposed||phaseRef.current==="returning")return;
      phaseRef.current="entering";setPhase("entering");controller.enter(reducedRef.current,direct);
    }).catch(()=>{if(!disposed)setFailed(true);});
    return()=>{disposed=true;cancelAnimationFrame(resizeFrame);observer.disconnect();weather.dispose();controller.dispose();camera.current=null;atmosphere.current=null;document.body.style.overflow=previousOverflow;};
  },[attempt,direct,onArrive,onExit,origin]);

  useEffect(()=>{reducedRef.current=reduced;camera.current?.setReduced(reduced);},[reduced]);
  useEffect(()=>{atmosphere.current?.setPaused(reduced||phase==="preparing");},[reduced,phase]);
  useEffect(()=>{if(phase==="open")heading.current?.focus({preventScroll:true});},[phase]);
  useEffect(()=>{
    if(process.env.NODE_ENV!=="development"||!CONTACT.resumePreviewOnly||!CONTACT.resumePdf)return;
    const abort=new AbortController();
    void fetch(CONTACT.resumePdf,{method:"HEAD",cache:"no-store",signal:abort.signal}).then(response=>setPreviewResume(response.ok)).catch(()=>{});
    return()=>abort.abort();
  },[]);
  useEffect(()=>{
    const pop=()=>{if(location.hash!=="#contact")exit(false);};
    const keydown=(event:KeyboardEvent)=>{
      if(event.key==="Escape"){event.preventDefault();exit();return;}
      if(event.key!=="Tab")return;
      const controls=[...root.current!.querySelectorAll<HTMLElement>('a[href],button:not(:disabled)')].filter(element=>!element.closest("[inert]")&&getComputedStyle(element).visibility!=="hidden");
      event.preventDefault();if(!controls.length)return;
      const index=controls.indexOf(document.activeElement as HTMLElement);
      controls[index<0?(event.shiftKey?controls.length-1:0):(index+(event.shiftKey?-1:1)+controls.length)%controls.length].focus({preventScroll:true});
    };
    window.addEventListener("popstate",pop);window.addEventListener("hashchange",pop);window.addEventListener("keydown",keydown);
    return()=>{window.removeEventListener("popstate",pop);window.removeEventListener("hashchange",pop);window.removeEventListener("keydown",keydown);};
  },[exit]);

  return <section ref={root} className="contact-page" data-phase={phase} data-reduced={reduced||undefined} role="dialog" aria-modal="true" aria-labelledby="contact-title" tabIndex={-1}>
    <div className="contact-art" aria-hidden="true">
      {/* This transparent painted foreground shares the original landscape. */}
      <picture className="contact-picture">
        <source media="(max-aspect-ratio: 100/112)" srcSet={CONTACT_SCENE.portrait.image}/>
        <img ref={art} className="contact-illustration" src={CONTACT_SCENE.image} width={CONTACT_SCENE.width} height={CONTACT_SCENE.height} alt="" decoding="async" draggable={false}/>
      </picture>
      <canvas ref={smoke} className="contact-smoke"/>
      <svg className="contact-window-light contact-window-light-wide" viewBox="0 0 1536 1024" preserveAspectRatio="none">
        <defs><radialGradient id="contact-snow-reflection"><stop stopColor="#efc38b" stopOpacity=".35"/><stop offset="1" stopColor="#efc38b" stopOpacity="0"/></radialGradient></defs>
        <path d="M1062 712 1203 696 1205 798 1065 813Z M1000 556 1051 551 1052 594 1001 605Z M1363 725 1392 732 1392 771 1363 768Z" fill="#f8ce91"/>
        <ellipse cx="1220" cy="967" rx="180" ry="38" transform="rotate(-10 1220 967)" fill="url(#contact-snow-reflection)"/>
      </svg>
      <svg className="contact-window-light contact-window-light-portrait" viewBox="0 0 1024 1536" preserveAspectRatio="none">
        <defs><radialGradient id="contact-snow-reflection-portrait"><stop stopColor="#efc38b" stopOpacity=".35"/><stop offset="1" stopColor="#efc38b" stopOpacity="0"/></radialGradient></defs>
        <path d="M565 1251 708 1230 711 1332 566 1352Z M512 1104 563 1097 564 1139 514 1147Z M845 1261 874 1267 874 1304 845 1300Z" fill="#f8ce91"/>
        <ellipse cx="660" cy="1460" rx="170" ry="36" transform="rotate(-10 660 1460)" fill="url(#contact-snow-reflection-portrait)"/>
      </svg>
    </div>
    <span className="contact-beacon" aria-hidden="true"/>
    <canvas ref={snow} className="contact-snow" aria-hidden="true"/>
    <button className="contact-back" onClick={()=>exit()}>← Home</button>
    <div className="contact-content" inert={phase!=="open"||undefined}>
      <h2 id="contact-title" ref={heading} tabIndex={-1}>Let&apos;s talk.</h2>
      <nav aria-label="Contact links">
        {links.map(link=><a key={link.id} href={link.href} target={link.external?"_blank":undefined} rel={link.external?"noopener noreferrer":undefined}>{link.label}<span aria-hidden="true"> ↗</span></a>)}
      </nav>
    </div>
    {failed&&<div className="contact-error" role="alert"><p>The cabin artwork couldn’t be loaded.</p><button onClick={()=>{setFailed(false);setAttempt(value=>value+1);}}>Try again</button><button onClick={()=>exit()}>← Home</button></div>}
  </section>;
}
