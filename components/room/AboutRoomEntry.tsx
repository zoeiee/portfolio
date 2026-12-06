"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, type CSSProperties } from "react";
import { ROOM } from "@/lib/impossible-room/config";
import { fracturePolygons } from "@/lib/impossible-room/math";
import type { Point } from "@/lib/scene-config";

const still = "translate3d(0,0,0) rotateX(0deg) rotateY(0deg) rotateZ(0deg)";

export function AboutRoomEntry({ origin, reduced, ready, onComplete }: { origin: Point; reduced: boolean; ready: boolean; onComplete: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const viewport = useMemo(() => ({ width: window.innerWidth, height: window.innerHeight }), []);
  const normalized = useMemo(() => ({ x: origin.x / viewport.width, y: origin.y / viewport.height }), [origin, viewport]);
  const pieces = useMemo(() => fracturePolygons(normalized), [normalized]);

  useLayoutEffect(() => {
    const preparedAt=performance.now(),element=root.current!;
    const scene=element.closest<HTMLElement>(".landing-scene")!;
    const source=scene.querySelector<HTMLElement>(":scope > .scene-content");
    const stars=scene.querySelector<HTMLCanvasElement>(":scope > .starfield-canvas");
    const slots=[...element.querySelectorAll<HTMLElement>(".room-fragment-snapshot")];
    const width=source?.clientWidth||viewport.width,height=source?.clientHeight||viewport.height;
    let snapshotPixels=0;
    if(!reduced&&source)for(const slot of slots){
      const clone=source.cloneNode(true) as HTMLElement;
      clone.style.width=`${width}px`;clone.style.height=`${height}px`;
      clone.removeAttribute("inert");clone.setAttribute("aria-hidden","true");
      clone.querySelectorAll("[id]").forEach(node=>node.removeAttribute("id"));
      clone.querySelectorAll<HTMLElement>("button").forEach(node=>{node.tabIndex=-1;});
      slot.appendChild(clone);
      if(stars&&stars.width&&stars.height){
        // The frozen star layer only needs one device-independent pixel per
        // screen pixel. Copying the full high-DPI surface six times wasted VRAM.
        const snapshot=document.createElement("canvas");
        snapshot.width=width;snapshot.height=height;snapshot.className="starfield-canvas";
        snapshot.style.width=`${width}px`;snapshot.style.height=`${height}px`;
        snapshot.getContext("2d")?.drawImage(stars,0,0,width,height);slot.appendChild(snapshot);
        snapshotPixels+=snapshot.width*snapshot.height;
      }
    }
    scene.dataset.entryPreparationMs=String(Math.round(performance.now()-preparedAt));
    scene.dataset.entryClonedNodes=String(slots.reduce((sum,slot)=>sum+slot.querySelectorAll("*").length,0));
    scene.dataset.entrySnapshotPixels=String(snapshotPixels);
    return()=>slots.forEach(slot=>slot.replaceChildren());
  },[reduced,viewport]);

  useEffect(()=>{
    if(!ready)return;
    const element=root.current!,scene=element.closest<HTMLElement>(".landing-scene")!;
    const artwork=element.closest<HTMLElement>(".impossible-room")?.querySelector<HTMLElement>(".room-artwork");
    const gateway=scene.querySelector<HTMLElement>('[data-category="about"]');
    const previousGlow=gateway?.getAttribute("data-glowing");
    const animations:Animation[]=[];
    const timeline=document.timeline.currentTime;
    const duration=reduced?ROOM.reducedMs:ROOM.entryMs;
    const measuredAt=performance.now();
    let cancelled=false,completed=false,frame=0,previous=0,frames=0,maxGap=0,slowFrames=0,hiddenAt=0,hiddenTime=0;
    function animate(target:Element|null|undefined,keyframes:Keyframe[],length:number,delay=0,easing:string=ROOM.easing){
      if(!target)return;
      const animation=target.animate(keyframes,{duration:length,delay,easing,fill:"both"});
      if(typeof timeline==="number")animation.startTime=timeline;
      animations.push(animation);return animation;
    }
    element.dataset.stage=reduced?"direct":"meteor";
    if(!reduced){
      const start={x:Math.min(viewport.width*.92,origin.x+viewport.width*.28),y:Math.max(viewport.height*.06,origin.y-viewport.height*.47)};
      const meteor=animate(element.querySelector(".room-entry-meteor"),[
        {transform:`translate3d(${start.x}px,${start.y}px,0)`,opacity:0,offset:0},
        {transform:`translate3d(${start.x+(origin.x-start.x)*.15}px,${start.y+(origin.y-start.y)*.15}px,0)`,opacity:1,offset:.15},
        {transform:`translate3d(${origin.x}px,${origin.y}px,0)`,opacity:1,offset:1},
      ],ROOM.meteorMs,0,"linear");
      void meteor?.finished.then(()=>{
        if(cancelled)return;gateway?.setAttribute("data-glowing","true");scene.dataset.roomImpact=JSON.stringify(origin);element.dataset.stage="fracture";
      }).catch(()=>{});
      animate(element.querySelector(".room-escaping-light"),[{opacity:0},{opacity:.65,offset:.28},{opacity:0}],500,ROOM.meteorMs-70,"ease-out");
      const lines=element.querySelector(".room-fracture-lines");
      lines?.querySelectorAll("polyline").forEach(line=>animate(line,[{strokeDashoffset:1},{strokeDashoffset:0}],ROOM.crackMs,ROOM.meteorMs-15,"ease-out"));
      const cracks=animate(lines,[{opacity:1},{opacity:0}],260,ROOM.peelStartMs+10,"ease-out");
      void cracks?.finished.then(()=>{if(!cancelled)element.dataset.stage="peeling";}).catch(()=>{});
      element.querySelectorAll<HTMLElement>(".room-fragment").forEach((fragment,i)=>{
        const angle=pieces[i].angle,delay=ROOM.peelStartMs+i*ROOM.peelStaggerMs;
        const destination=`translate3d(${Math.cos(angle)*viewport.width*1.25}px,${Math.sin(angle)*viewport.height*1.22}px,270px) rotateX(${Math.sin(angle)*44}deg) rotateY(${-Math.cos(angle)*48}deg) rotateZ(${i%2?9:-9}deg)`;
        animate(fragment,[{transform:still,opacity:1},{transform:destination,opacity:0}],ROOM.peelMs,delay,"cubic-bezier(.2,.72,.25,1)");
        animate(fragment.querySelector(".room-fragment-sheen"),[{opacity:0},{opacity:.28,offset:.35},{opacity:0}],ROOM.peelMs,delay);
      });
      animate(artwork,[{transform:"translate3d(0,8px,0) scale(.985)"},{transform:"translate3d(0,0,0) scale(1)"}],1000,ROOM.meteorMs,"cubic-bezier(.18,.68,.24,1)");
      animate(element.querySelector(".room-arrival-shade"),[{opacity:.35},{opacity:0}],850,ROOM.meteorMs);
    }
    const master=animate(element,[{opacity:1},{opacity:reduced?0:1}],duration,0,"linear")!;
    function finish(){
      if(cancelled||completed)return;completed=true;cancelAnimationFrame(frame);
      const activeDuration=performance.now()-measuredAt-hiddenTime;
      scene.dataset.entryTiming=JSON.stringify({durationMs:Math.round(activeDuration),frames,slowFrames,maxGapMs:Math.round(maxGap),fromClickMs:scene.dataset.entryClickAt?Math.round(performance.now()-Number(scene.dataset.entryClickAt)):null,compositorAnimations:animations.length});
      onComplete();
    }
    void master.finished.then(finish).catch(()=>{});
    // Development-only timing probe. Production animation needs no per-frame
    // JS writes, inherited custom properties or full-scene filter repainting.
    function measure(now:number){
      if(cancelled||completed||document.hidden){frame=0;previous=0;return;}
      if(previous){const gap=now-previous;maxGap=Math.max(maxGap,gap);if(gap>34)slowFrames++;}
      previous=now;frames++;frame=requestAnimationFrame(measure);
    }
    function visibility(){
      if(document.hidden){hiddenAt=performance.now();animations.forEach(animation=>animation.pause());cancelAnimationFrame(frame);frame=0;previous=0;}
      else{if(hiddenAt)hiddenTime+=performance.now()-hiddenAt;hiddenAt=0;animations.forEach(animation=>animation.play());if(process.env.NODE_ENV==="development"&&!completed&&!frame)frame=requestAnimationFrame(measure);}
    }
    document.addEventListener("visibilitychange",visibility);
    if(document.hidden)visibility();else if(process.env.NODE_ENV==="development")frame=requestAnimationFrame(measure);
    return()=>{
      cancelled=true;cancelAnimationFrame(frame);document.removeEventListener("visibilitychange",visibility);animations.forEach(animation=>animation.cancel());
      if(previousGlow===null||previousGlow===undefined)gateway?.removeAttribute("data-glowing");else gateway?.setAttribute("data-glowing",previousGlow);
      delete scene.dataset.roomImpact;
    };
  },[ready,reduced,onComplete,pieces,normalized,viewport,origin]);

  const start={x:Math.min(viewport.width*.92,origin.x+viewport.width*.28),y:Math.max(viewport.height*.06,origin.y-viewport.height*.47)};
  const angle=Math.atan2(origin.y-start.y,origin.x-start.x)*180/Math.PI;
  return <div ref={root} className="room-entry" aria-hidden="true" data-stage="waiting" style={{"--impact-x":`${normalized.x*100}%`,"--impact-y":`${normalized.y*100}%`} as CSSProperties}>
    {!reduced&&<>
      <div className="room-arrival-shade"/><div className="room-escaping-light"/>
      <div className="room-fragments">{pieces.map((piece,i)=><div className="room-fragment" key={i} style={{clipPath:`polygon(${piece.points.map(point=>`${point.x*100}% ${point.y*100}%`).join(",")})`,transformOrigin:`${normalized.x*100}% ${normalized.y*100}%`}}><div className="room-fragment-snapshot"/><div className="room-fragment-sheen"/></div>)}</div>
      <svg className="room-fracture-lines" viewBox="0 0 1000 1000" preserveAspectRatio="none">
        <defs><filter id="room-crack-light"><feGaussianBlur stdDeviation="2"/></filter></defs>
        <g className="room-cracks-soft" stroke="#e7bf8b" strokeWidth="3" fill="none" filter="url(#room-crack-light)">{pieces.map((piece,i)=><polyline key={i} pathLength="1" points={piece.ray.map(p=>`${p.x*1000},${p.y*1000}`).join(" ")}/>)}</g>
        <g className="room-cracks-fine" stroke="#edcda3" strokeWidth=".7" fill="none">{pieces.map((piece,i)=><polyline key={i} pathLength="1" points={piece.ray.map(p=>`${p.x*1000},${p.y*1000}`).join(" ")}/>)}</g>
      </svg>
      <div className="room-entry-meteor"><span style={{transform:`rotate(${angle}deg)`}}/></div>
    </>}
  </div>;
}
