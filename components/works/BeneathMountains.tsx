"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { WORKS_PROJECTS } from "@/data/projects";
import type { Point } from "@/lib/scene-config";
import { cameraPose, GEOLOGY_ART, parentRoute, placeChambers, poseTransform, readWorksRoute, SECTION, sectionHeight, surfaceRoute, worksPath, type Chamber, type WorksRoute } from "@/lib/works/model";
import { MountainSection } from "./MountainSection";
import { ChamberInterior } from "./ChamberInterior";
import "./mountains.css";

const chambers = placeChambers(WORKS_PROJECTS), height = sectionHeight(chambers);
let prepared:Promise<void>|undefined;
const detailSources=["/images/works/chamber-hearth.webp","/images/works/chamber-lantern.webp"];
const detailFor=(project:WorksRoute["project"])=>project?.chamberArtwork?.startsWith("/")&&!project.chamberArtwork.startsWith("//")?project.chamberArtwork:detailSources[Math.max(0,chambers.findIndex(item=>item.project.id===project?.id))%2];
export function preloadMountains() {
  if (!prepared) {
    prepared = Promise.all([GEOLOGY_ART,...detailSources,...WORKS_PROJECTS.flatMap(project=>project.chamberArtwork?[project.chamberArtwork]:[])].map(src=>{const image=new Image();image.src=src;return image.decode();})).then(()=>undefined).catch(error => { prepared=undefined; throw error; });
  }
  return prepared;
}
const level = (route:WorksRoute) => route.project ? route.layer === "overview" ? 1 : 2 : 0;
type Phase = "preparing"|"entering"|"open"|"returning";

export default function BeneathMountains({origin,reduced,direct=false,onArrive,onExit,onExitStart}: {
  origin:Point; reduced:boolean; direct?:boolean; onArrive:()=>void; onExit:()=>void; onExitStart:()=>void;
}) {
  const root=useRef<HTMLElement>(null), viewport=useRef<HTMLDivElement>(null), camera=useRef<HTMLDivElement>(null), mapHeading=useRef<HTMLHeadingElement>(null);
  const frontLeft=useRef<HTMLDivElement>(null), frontRight=useRef<HTMLDivElement>(null);
  const entryAnimations=useRef<Animation[]>([]), travelAnimation=useRef<Animation|null>(null), exitAnimation=useRef<Animation|null>(null);
  const alive=useRef(true), leaving=useRef(false), session=useRef(""), floor=useRef(0), lastPath=useRef<string|null>(null);
  const pan=useRef({x:0,y:0}), framed=useRef(0), initialFrame=useRef(false);
  const selectedChamber=useRef(chambers[0]?.project.id), restoreMapFocus=useRef(false);
  const [route,setRoute]=useState<WorksRoute>(()=>readWorksRoute(location.hash));
  const routeRef=useRef(route);
  const [detailProject,setDetailProject]=useState(route.project);
  const [travelKind,setTravelKind]=useState<"chamber"|"layer">("chamber");
  const [phase,setPhase]=useState<Phase>("preparing");
  const [travelling,setTravelling]=useState(false), [error,setError]=useState(false), [attempt,setAttempt]=useState(0);
  const [view,setView]=useState({width:0,height:0});
  const [frameIndex,setFrameIndex]=useState(0);
  const mapScale=view.width ? Math.max(view.width/SECTION.width, view.height/SECTION.height) : 1;
  const path=worksPath(route), chamber=chambers.find(item=>item.project.id===route.project?.id);

  const arrive=useCallback(()=>{if(leaving.current)return;setPhase("open");onArrive();},[onArrive]);
  const exit=useCallback((changeHistory=true)=>{
    if(leaving.current)return;
    leaving.current=true;
    const element=root.current;
    [viewport.current,frontLeft.current,frontRight.current].forEach(node=>{if(node){const style=getComputedStyle(node);node.style.transform=style.transform;node.style.opacity=style.opacity;node.style.clipPath=style.clipPath;}});
    entryAnimations.current.forEach(animation=>animation.cancel());
    travelAnimation.current?.cancel();
    setPhase("returning");onExitStart();
    if(changeHistory && /^#works(?:\/|$)/.test(location.hash)){
      const mark=history.state?.mountainArchive;
      if(!direct && mark?.session===session.current) history.go(-(mark.level+1));
      else history.replaceState(history.state,"",location.pathname+location.search);
    }
    if(!element){onExit();return;}
    const fade=element.animate([{opacity:1},{opacity:0}],{duration:changeHistory&&!reduced?SECTION.exitMs:0,easing:"ease-out",fill:"forwards"});
    exitAnimation.current=fade;
    void fade.finished.then(()=>{if(alive.current)onExit();}).catch(()=>undefined);
  },[direct,onExit,onExitStart,reduced]);

  const navigate=useCallback((next:WorksRoute,mode:"push"|"replace"|"none"="push")=>{
    if(leaving.current || worksPath(next)===worksPath(routeRef.current))return;
    if(mode!=="none"){
      history[mode==="push"?"pushState":"replaceState"]({...history.state,mountainArchive:{session:session.current,level:level(next)}},"",worksPath(next));
      if(mode==="replace")floor.current=Math.min(floor.current,level(next));
    }
    if(routeRef.current.project&&!next.project)restoreMapFocus.current=true;
    setTravelKind(routeRef.current.project?.id===next.project?.id?"layer":"chamber");
    if(next.project)setDetailProject(next.project);
    routeRef.current=next;setTravelling(true);setRoute(next);
  },[]);
  const up=useCallback((wholeSection=false)=>{
    const current=routeRef.current, next=wholeSection?surfaceRoute:parentRoute(current);
    if(!next){exit();return;}
    const mark=history.state?.mountainArchive;
    if(mark?.session===session.current && mark.level>floor.current && level(next)>=floor.current)history.go(level(next)-mark.level);
    else navigate(next,"replace");
  },[exit,navigate]);

  useEffect(()=>{
    alive.current=true;
    const overflow=document.body.style.overflow;document.body.style.overflow="hidden";
    session.current=crypto.randomUUID();floor.current=direct?level(routeRef.current):0;
    history.replaceState({...history.state,mountainArchive:{session:session.current,level:level(routeRef.current)}},"",worksPath(routeRef.current));
    root.current?.focus({preventScroll:true});
    return()=>{
      alive.current=false;document.body.style.overflow=overflow;
      entryAnimations.current.forEach(animation=>animation.cancel());travelAnimation.current?.cancel();exitAnimation.current?.cancel();
    };
  },[direct]);

  useEffect(()=>{
    let disposed=false;
    void preloadMountains().then(()=>{
      if(disposed||leaving.current)return;
      if(direct)arrive();else setPhase("entering");
    }).catch(()=>{if(!disposed)setError(true);});
    return()=>{disposed=true;};
  },[arrive,attempt,direct]);

  useLayoutEffect(()=>{
    const element=viewport.current!;
    const observer=new ResizeObserver(entries=>{
      const box=entries[0].contentRect;
      setView({width:box.width,height:box.height});
    });observer.observe(element);return()=>observer.disconnect();
  },[]);

  const frameChamber=useCallback((target:Chamber,move=false)=>{
    if(routeRef.current.project || !viewport.current || !camera.current)return;
    const box=viewport.current.getBoundingClientRect();
    const scale=Math.max(box.width/SECTION.width,box.height/SECTION.height);
    const x=Math.max(0,Math.min(SECTION.width*scale-box.width,target.x*scale-box.width*.5));
    const y=Math.max(0,Math.min(height*scale-box.height,target.y*scale-box.height*.55));
    const index=chambers.indexOf(target);framed.current=index;setFrameIndex(index);
    const point=target.x*scale-viewport.current.scrollLeft, pointY=target.y*scale-viewport.current.scrollTop;
    if(move || point<70 || point>box.width-70 || pointY<100 || pointY>box.height-70)viewport.current.scrollTo({left:x,top:y,behavior:reduced?"instant":"smooth"});
  },[reduced]);

  useLayoutEffect(()=>{
    if(!view.width||!camera.current)return;
    if(!initialFrame.current){
      initialFrame.current=true;
      if(view.width<700){viewport.current!.scrollLeft=Math.max(0,chambers[0].x*mapScale-view.width*.5);pan.current.x=viewport.current!.scrollLeft;}
    }
    const element=camera.current, target=poseTransform(cameraPose(chamber,view,mapScale,pan.current,route.layer));
    const from=getComputedStyle(element).transform;
    travelAnimation.current?.cancel();element.style.transform=target;
    const changed=lastPath.current!==null&&lastPath.current!==path;
    const inside=lastPath.current?.split("/")[1]===route.project?.slug;
    lastPath.current=path;
    const duration=phase!=="open"||reduced||!changed?0:inside?SECTION.depthMs:SECTION.travelMs;
    if(!duration){
      const frame=requestAnimationFrame(()=>{setTravelling(false);if(phase==="open"&&!route.project)mapHeading.current?.focus({preventScroll:true});});
      return()=>cancelAnimationFrame(frame);
    }
    let active=true;
    const started=performance.now();
    const animation=element.animate([{transform:from==="none"?target:from},{transform:target}],{duration,easing:"cubic-bezier(.24,.06,.18,1)",fill:"both"});
    travelAnimation.current=animation;
    void animation.finished.then(()=>{
      if(!active||leaving.current)return;
      animation.cancel();element.style.transform=target;setTravelling(false);
      if(root.current)root.current.dataset.cameraDuration=String(Math.round(performance.now()-started));
      if(!route.project)requestAnimationFrame(()=>root.current?.querySelector<HTMLButtonElement>(`[data-chamber="${chambers[framed.current]?.project.id}"]`)?.focus({preventScroll:true}));
    }).catch(()=>undefined);
    return()=>{active=false;};
  },[chamber,mapScale,path,phase,reduced,route.layer,route.project,view]);

  useEffect(()=>{
    if(phase!=="entering"||!frontLeft.current||!frontRight.current)return;
    const element=root.current!, scene=element.closest<HTMLElement>(".landing-scene")!;
    const source=scene.querySelector<HTMLElement>(":scope > .scene-content .landscape")!;
    const titles=[...scene.querySelectorAll<HTMLElement>(":scope > .scene-content .scene-introduction,:scope > .scene-content .mountain-navigation,:scope > .scene-content .scene-footer")];
    const saved=titles.map(title=>title.style.opacity);
    [frontLeft.current,frontRight.current].forEach(half=>{
      const copy=source.cloneNode(true) as HTMLElement;copy.style.zIndex="0";half.replaceChildren(copy);
    });
    const width=element.clientWidth, tall=element.clientHeight;
    const cut=Math.min(.78,Math.max(.24,origin.x/width))*100;
    frontLeft.current.style.clipPath=`polygon(0 0,${cut}% 0,${cut}% 100%,0 100%)`;
    frontRight.current.style.clipPath=`polygon(${cut}% 0,100% 0,100% 100%,${cut}% 100%)`;
    const duration=reduced?140:SECTION.entryMs;
    const shiftX=(width*.5-origin.x)*.32, shiftY=(tall*.62-origin.y)*.32;
    const group:Animation[]=[];
    [frontLeft.current,frontRight.current].forEach((half,index)=>{
      half.style.transformOrigin=`${origin.x}px ${origin.y}px`;
      group.push(half.animate(reduced?[{opacity:1},{opacity:0}]:[
        {transform:"translate3d(0,0,0) scale(1)",opacity:0,offset:0},
        {transform:"translate3d(0,0,0) scale(1)",opacity:1,offset:.07},
        {transform:`translate3d(${shiftX}px,${shiftY}px,0) scale(1.24)`,opacity:1,offset:.33},
        {transform:`translate3d(${shiftX+(index===0?-1:1)*width*1.1}px,${shiftY+20}px,0) scale(1.29)`,opacity:1,offset:1},
      ],{duration,easing:"cubic-bezier(.3,.02,.24,1)",fill:"both"}));
    });
    const reveal=viewport.current!.animate(reduced?[{opacity:0},{opacity:1}]:[
      {clipPath:`inset(0 ${100-cut}% 0 ${cut}%)`,transform:"translate3d(0,0,0) scale(1.1)",offset:0},
      {clipPath:`inset(0 ${100-cut}% 0 ${cut}%)`,transform:"translate3d(0,0,0) scale(1.1)",offset:.27},
      {clipPath:"inset(0 0 0 0)",transform:"translate3d(0,0,0) scale(1)",offset:1},
    ],{duration,fill:"both",easing:"cubic-bezier(.25,.03,.2,1)"});
    group.push(reveal,...titles.map(title=>title.animate([{opacity:1},{opacity:0}],{duration:reduced?80:380,fill:"both"})));
    entryAnimations.current=group;
    const clock=document.timeline.currentTime;if(clock!==null)group.forEach(animation=>{animation.startTime=clock;});
    const started=performance.now();let active=true;
    const visibility=()=>group.forEach(animation=>{if(document.hidden)animation.pause();else animation.play();});document.addEventListener("visibilitychange",visibility);
    void reveal.finished.then(()=>{if(active&&!leaving.current){element.dataset.entryDuration=String(Math.round(performance.now()-started));arrive();}}).catch(()=>undefined);
    return()=>{active=false;document.removeEventListener("visibilitychange",visibility);group.forEach(animation=>animation.cancel());titles.forEach((title,i)=>{title.style.opacity=saved[i];});};
  },[arrive,origin.x,origin.y,phase,reduced]);

  useEffect(()=>{
    const locationChanged=()=>{if(!/^#works(?:\/|$)/.test(location.hash)){exit(false);return;}navigate(readWorksRoute(location.hash),"none");};
    const keydown=(event:KeyboardEvent)=>{
      if(event.key==="Escape"){event.preventDefault();if(phase!=="open")exit();else up();return;}
      if(event.key!=="Tab")return;
      const controls=[...root.current!.querySelectorAll<HTMLElement>('a[href],button:not(:disabled),[tabindex="0"]')].filter(node=>!node.closest("[inert]")&&node.getClientRects().length);
      const first=controls[0],last=controls.at(-1),focus=document.activeElement;
      if(!first||!last){event.preventDefault();return;}
      if(event.shiftKey&&(focus===first||!controls.includes(focus as HTMLElement))){event.preventDefault();last.focus();}
      else if(!event.shiftKey&&(focus===last||!controls.includes(focus as HTMLElement))){event.preventDefault();first.focus();}
    };
    window.addEventListener("popstate",locationChanged);window.addEventListener("hashchange",locationChanged);window.addEventListener("keydown",keydown);
    return()=>{window.removeEventListener("popstate",locationChanged);window.removeEventListener("hashchange",locationChanged);window.removeEventListener("keydown",keydown);};
  },[exit,navigate,phase,up]);

  const mapActive=phase==="open"&&!route.project&&!travelling;
  useEffect(()=>{
    if(mapActive&&restoreMapFocus.current){restoreMapFocus.current=false;root.current?.querySelector<HTMLButtonElement>(`[data-chamber="${selectedChamber.current}"]`)?.focus({preventScroll:true});}
  },[mapActive]);
  const projectActive=phase==="open"&&Boolean(route.project)&&!travelling;
  return <section ref={root} className="works-world geology-world" role="dialog" aria-modal="true" aria-labelledby="works-dialog-title" tabIndex={-1}
    data-phase={phase} data-view={route.project?"chamber":"section"} data-travelling={travelling||undefined} data-layer={route.layer} data-framed={frameIndex} data-pannable={SECTION.width*mapScale>view.width+1||height*mapScale>view.height+1||undefined}>
    <div className="geology-viewport" ref={viewport} data-locked={!mapActive||undefined} onScroll={()=>{if(mapActive){pan.current={x:viewport.current!.scrollLeft,y:viewport.current!.scrollTop};const middle=(pan.current.x+view.width*.5)/mapScale;const index=chambers.reduce((best,item,i)=>Math.abs(item.x-middle)<Math.abs(chambers[best].x-middle)?i:best,0);if(index!==framed.current){framed.current=index;setFrameIndex(index);}}}}>
      <div className="geology-extent" style={{width:SECTION.width*mapScale,height:height*mapScale}}>
        <div className="mountain-camera" ref={camera} style={{width:SECTION.width,height}}>
          <MountainSection chambers={chambers} height={height} active={mapActive} onFrame={frameChamber} onEnter={target=>{selectedChamber.current=target.project.id;framed.current=chambers.indexOf(target);navigate({project:target.project,layer:"overview"});}}/>
        </div>
      </div>
    </div>
    {detailProject&&<div className="chamber-detail" data-variant={Math.max(0,chambers.findIndex(item=>item.project.id===detailProject.id))%2} data-active={phase==="open"&&Boolean(route.project)&&(!travelling||travelKind==="layer")||undefined} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={detailFor(detailProject)} width="1600" height="1000" alt="" decoding="async"/>
    </div>}
    <header className="geology-navigation">
      <button onClick={()=>{if(phase!=="open")exit();else up();}}>{route.project ? route.layer!=="overview" ? "← chamber" : "← mountain section" : "← mountains"}</button>
      <span className="geology-location">{route.project?route.project.title:"My Works"}{route.project&&<button className="geology-home" onClick={()=>exit()}>back home ↗</button>}</span>
    </header>
    <div className="atlas-heading" aria-hidden={Boolean(route.project)||undefined} inert={!mapActive||undefined}>
      <p>My Works</p><h2 id="works-dialog-title" ref={mapHeading} tabIndex={-1}>Beneath the <br/><em>Mountains</em></h2>
    </div>
    {route.project&&<ChamberInterior project={route.project} layer={route.layer} active={projectActive} variant={chamber?.variant??0} onLayer={id=>navigate({project:route.project,layer:id},route.layer!=="overview"?"replace":"push")} onOverview={()=>up()}/>}
    <footer className="geology-footer" inert={phase!=="open"||travelling||undefined}>
      <span>{route.project ? route.layer==="overview"?"Within the mountain": "A deeper layer" : `${String(chambers.length).padStart(2,"0")} chambers · a growing archive`}</span>
      {!route.project&&<><span className="desktop-section-hint">Select a chamber to explore <span aria-hidden="true">↘</span></span><nav className="atlas-framing" aria-label="Frame a project chamber"><span>drag to explore</span>{chambers.map((item,i)=><button key={item.project.id} aria-label={`Frame ${item.project.title}`} aria-current={frameIndex===i?"location":undefined} onClick={()=>frameChamber(item,true)}>{String(i+1).padStart(2,"0")}</button>)}</nav></>}
    </footer>
    {!direct&&(phase==="preparing"||phase==="entering"||phase==="returning")&&<div className="mountain-exterior" aria-hidden="true"><div ref={frontLeft} className="exterior-half"/><div ref={frontRight} className="exterior-half"/></div>}
    {error&&<div className="geology-error" role="alert"><p>The mountain illustration couldn’t be loaded.</p><button onClick={()=>{setError(false);setAttempt(value=>value+1);}}>Try again</button><button onClick={()=>exit()}>back to the mountains</button></div>}
    <span className="sr-only" role="status" aria-live="polite">{phase!=="open"?"Opening the mountain cross-section.":travelling?route.project?`Entering ${route.project.title}.`:"Returning to the mountain section.":route.project?`${route.project.title}. ${route.layer}. Escape returns one level.`:"Two project chambers. Explore the mountain section. Escape returns home."}</span>
  </section>;
}
