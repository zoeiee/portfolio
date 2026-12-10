"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { ROOM } from "@/lib/impossible-room/config";
import { ENTRY, createFractures, entryFrame, interval, smooth, type EntryFrame } from "@/lib/impossible-room/entry/motion";
import { preparePaintedSurface, prepareRoomSurface } from "@/lib/impossible-room/entry/surface";
import { activeEntryRenderers, createPeelRenderer, type PeelRenderer } from "@/lib/impossible-room/entry/renderer";
import type { Point } from "@/lib/scene-config";
import { syncSkyMotion } from "@/lib/scene-motion";
import { EntryInspector, type EntryInspection } from "./EntryInspector";

export function AboutRoomEntry({ origin, reduced, ready, onComplete, onError }: { origin:Point; reduced:boolean; ready:boolean; onComplete:()=>void; onError:()=>void }) {
  const root=useRef<HTMLDivElement>(null),source=useRef<HTMLDivElement>(null),surface=useRef<HTMLCanvasElement>(null),energy=useRef<HTMLCanvasElement>(null),fallback=useRef<HTMLDivElement>(null),light=useRef<HTMLDivElement>(null);
  const stars=useRef<HTMLCanvasElement|null>(null),inspection=useRef<EntryInspection|null>(null);
  const viewport=useMemo(()=>({width:innerWidth,height:innerHeight}),[]);
  const pieces=useMemo(()=>createFractures(viewport.width,viewport.height,origin),[viewport,origin]);
  const inspect=process.env.NODE_ENV==="development"&&new URLSearchParams(location.search).has("inspectEntry");

  useLayoutEffect(()=>{
    const scene=root.current!.closest<HTMLElement>(".landing-scene")!,original=scene.querySelector<HTMLElement>(":scope > .scene-content"),sky=scene.querySelector<HTMLCanvasElement>(":scope > .starfield-canvas");
    if(!original||reduced)return;
    // One temporary source copy maintains pixel continuity during approach.
    // It is hidden as soon as the single textured surface takes over.
    const clone=original.cloneNode(true) as HTMLElement;clone.inert=true;clone.setAttribute("aria-hidden","true");clone.style.width=`${viewport.width}px`;clone.style.height=`${viewport.height}px`;
    const sourceElement=source.current!;
    clone.querySelectorAll("[id]").forEach(node=>node.removeAttribute("id"));sourceElement.appendChild(clone);syncSkyMotion(original,clone,true);
    if(sky){const frozen=document.createElement("canvas");frozen.width=viewport.width;frozen.height=viewport.height;frozen.className="starfield-canvas";frozen.getContext("2d")?.drawImage(sky,0,0,viewport.width,viewport.height);sourceElement.appendChild(frozen);stars.current=frozen;}
    return()=>{sourceElement.replaceChildren();if(stars.current){stars.current.width=1;stars.current.height=1;stars.current=null;}};
  },[reduced,viewport]);

  useEffect(()=>{
    if(!ready)return;
    const element=root.current!,scene=element.closest<HTMLElement>(".landing-scene")!,artwork=element.closest<HTMLElement>(".impossible-room")!.querySelector<HTMLElement>(".room-artwork")!;
    const oldVisibility=artwork.style.visibility;
    const abort=new AbortController(),duration=reduced?ROOM.reducedMs:ENTRY.duration;
    const sourceTitles=[...source.current!.querySelectorAll<HTMLElement>(".scene-introduction,.mountain-navigation,.scene-footer")];
    const startedPreparation=performance.now(),gaps:number[]=[],renderCosts:number[]=[],longFrames:{type:string;duration:number}[]=[];
    let renderer:PeelRenderer|undefined,bitmap:HTMLCanvasElement|undefined,roomBitmap:HTMLCanvasElement|undefined,frame=0,previous=0,elapsed=0,running=!inspect,complete=false,prepared=false,stage="",visibleDuration=0;
    let measuredAt=0,observer:PerformanceObserver|undefined;
    const supported=typeof PerformanceObserver!=="undefined"?PerformanceObserver.supportedEntryTypes.filter(type=>type==="longtask"||type==="long-animation-frame"):[];
    if(supported.length){observer=new PerformanceObserver(list=>{for(const entry of list.getEntries())if(entry.startTime>=measuredAt&&measuredAt)longFrames.push({type:entry.entryType,duration:Math.round(entry.duration)});});for(const type of supported)observer.observe({type});}
    const ctx=energy.current!.getContext("2d")!;
    const dpr=Math.min(devicePixelRatio,1.5,2304/viewport.width,1600/viewport.height);energy.current!.width=viewport.width*dpr;energy.current!.height=viewport.height*dpr;ctx.scale(dpr,dpr);
    const titles=(value:number)=>sourceTitles.forEach(title=>{title.style.opacity=String(value);});
    function drawEnergy(state:EntryFrame){
      const {width,height}=viewport;ctx.clearRect(0,0,width,height);
      if(state.time<=ENTRY.impact+90){
        const fade=1-smooth(interval(state.time,ENTRY.impact,90));
        for(let i=16;i>0;i--){const a=entryFrame(Math.max(0,Math.min(ENTRY.impact,state.time)-i*7),width,height,origin).meteor,b=entryFrame(Math.max(0,Math.min(ENTRY.impact,state.time)-(i-1)*7),width,height,origin).meteor;
          ctx.strokeStyle=`rgba(233,222,199,${(1-i/17)*.72*fade})`;ctx.lineWidth=.4+(1-i/17)*1.1;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
        ctx.fillStyle=`rgba(255,241,214,${fade})`;ctx.beginPath();ctx.arc(state.meteor.x,state.meteor.y,1.8,0,Math.PI*2);ctx.fill();
      }
      if(state.time>=ENTRY.impact&&state.impact>0){const r=12+smooth(interval(state.time,ENTRY.impact,230))*43;const glow=ctx.createRadialGradient(origin.x,origin.y,0,origin.x,origin.y,r);glow.addColorStop(0,`rgba(239,206,153,${state.impact*.48})`);glow.addColorStop(.18,`rgba(215,171,106,${state.impact*.18})`);glow.addColorStop(1,"rgba(215,171,106,0)");ctx.fillStyle=glow;ctx.fillRect(origin.x-r,origin.y-r,r*2,r*2);}
      if(renderer?.backend==="css-3d"&&state.time>=ENTRY.impact){ctx.lineWidth=.8;ctx.strokeStyle=`rgba(203,171,120,${state.crackFade*.8})`;pieces.forEach((piece,i)=>{const count=interval(state.time,ENTRY.impact+i*24,ENTRY.cracks)*(piece.ray.length-1);ctx.beginPath();ctx.moveTo(origin.x,origin.y);for(let j=1;j<=Math.floor(count);j++)ctx.lineTo(piece.ray[j].x,piece.ray[j].y);ctx.stroke();});}
    }
    function render(time:number){
      if(!prepared||abort.signal.aborted)return;
      const began=performance.now(),state=entryFrame(time,viewport.width,viewport.height,origin);
      if(reduced){element.style.opacity=String(1-smooth(time/duration));}
      else{
        renderer!.draw(state);source.current!.style.visibility=time<ENTRY.impact?"visible":"hidden";titles(state.titles);
        const factor=state.distance/state.z,px=viewport.width/2+(origin.x-viewport.width/2)*(1-state.camera)*factor,py=viewport.height/2+(origin.y-viewport.height/2)*(1-state.camera)*factor;
        light.current!.style.transform=`translate3d(${px-viewport.width/2}px,${py-viewport.height/2}px,0) scale(${.45+state.camera*.9})`;
        light.current!.style.opacity=String(state.light*.42);drawEnergy(state);
      }
      if(stage!==state.stage){stage=state.stage;element.dataset.stage=stage;}
      if(inspect){element.dataset.inspectedTime=String(Math.round(time));element.dataset.camera=JSON.stringify({progress:state.camera,scale:state.roomScale,x:state.roomX,y:state.roomY});}
      if(!inspect)renderCosts.push(performance.now()-began);
    }
    function finish(){
      if(complete||abort.signal.aborted)return;complete=true;cancelAnimationFrame(frame);observer?.disconnect();
      const sorted=[...gaps].sort((a,b)=>a-b),costs=[...renderCosts].sort((a,b)=>a-b);
      scene.dataset.entryTiming=JSON.stringify({durationMs:Math.round(elapsed),preparationMs:Math.round(measuredAt-startedPreparation),fromClickMs:scene.dataset.entryClickAt?Math.round(performance.now()-Number(scene.dataset.entryClickAt)):null,frames:gaps.length,averageFps:visibleDuration?Math.round(gaps.length*1000/visibleDuration):0,p95GapMs:Math.round(sorted[Math.floor(sorted.length*.95)]||0),maxGapMs:Math.round(sorted.at(-1)||0),over34ms:gaps.filter(n=>n>34).length,over50ms:gaps.filter(n=>n>50).length,cpuP95Ms:Number((costs[Math.floor(costs.length*.95)]||0).toFixed(2)),observerTypes:supported,longFrames,backend:renderer?.backend||"reduced-motion",vertices:renderer?.vertices||0,texturePixels:renderer?.texturePixels||0});
      onComplete();
    }
    function tick(now:number){
      if(abort.signal.aborted||complete||!running||document.hidden){frame=0;previous=0;return;}
      if(previous){const delta=now-previous;elapsed+=delta;gaps.push(delta);visibleDuration+=delta;}previous=now;
      render(Math.min(duration,elapsed));if(elapsed>=duration){finish();return;}frame=requestAnimationFrame(tick);
    }
    const seek=(time:number)=>{running=false;cancelAnimationFrame(frame);frame=0;previous=0;elapsed=Math.max(0,Math.min(duration-1,time));render(elapsed);};
    inspection.current={seek,play:()=>{if(complete)return;running=true;previous=0;if(prepared&&!frame)frame=requestAnimationFrame(tick);}};
    const visibility=()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;previous=0;}else if(running&&prepared&&!complete&&!frame)frame=requestAnimationFrame(tick);};
    document.addEventListener("visibilitychange",visibility);
    void(async()=>{
      try{
        if(!reduced){bitmap=await preparePaintedSurface(scene,viewport.width,viewport.height,stars.current,abort.signal);if(abort.signal.aborted)return;roomBitmap=prepareRoomSurface(artwork,viewport.width,viewport.height);renderer=createPeelRenderer(surface.current!,fallback.current!,bitmap,roomBitmap,pieces,viewport.width,viewport.height,origin);artwork.style.visibility="hidden";}
        if(abort.signal.aborted){renderer?.dispose();return;}prepared=true;measuredAt=performance.now();element.dataset.ready="true";element.dataset.backend=renderer?.backend||"reduced-motion";scene.dataset.entryClonedNodes=String(source.current!.querySelectorAll("*").length);scene.dataset.entryLiveRenderers=String(activeEntryRenderers());render(elapsed);if(running&&!document.hidden)frame=requestAnimationFrame(tick);
      }catch(error){if(!abort.signal.aborted){scene.dataset.entryFailure=String(error);onError();}}
    })();
    return()=>{abort.abort();complete=true;cancelAnimationFrame(frame);observer?.disconnect();document.removeEventListener("visibilitychange",visibility);renderer?.dispose();if(bitmap){bitmap.width=1;bitmap.height=1;}if(roomBitmap){roomBitmap.width=1;roomBitmap.height=1;}scene.dataset.entryLiveRenderers=String(activeEntryRenderers());artwork.style.visibility=oldVisibility;inspection.current=null;};
  },[ready,reduced,origin,viewport,pieces,onComplete,onError,inspect]);

  return <>
    {inspect&&<EntryInspector control={inspection} duration={reduced?ROOM.reducedMs:ENTRY.duration}/>}
    <div className="room-entry room-entry-cinematic" ref={root} aria-hidden="true" data-stage="preparing" data-reduced={reduced||undefined}>
      <div className="room-aperture-light" ref={light}/>
      <div className="room-entry-source" ref={source}/>
      <canvas className="room-peel-surface" ref={surface}/><div className="room-peel-fallback" ref={fallback}/>
      <canvas className="room-entry-energy" ref={energy}/>
    </div>
  </>;
}
