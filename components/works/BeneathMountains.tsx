"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { WORKS_PROJECTS } from "@/data/projects";
import type { Point } from "@/lib/scene-config";
import { GEOLOGY_ART, homeCamera, overviewScale, parentRoute, placeChambers, readWorksRoute, SECTION, SURFACE_PANORAMA, sectionHeight, surfaceRoute, worksPath, type Chamber, type Pose, type WorksRoute } from "@/lib/works/model";
import { WorldCamera } from "@/lib/works/world-camera";
import { SCENE } from "@/lib/scene-config";
import { MountainSection } from "./MountainSection";
import { ChamberInterior } from "./ChamberInterior";
import { CaveStoneTone } from "./CaveStoneTone";
import "./mountains.css";

const chambers = placeChambers(WORKS_PROJECTS), height = sectionHeight(chambers);
let prepared:Promise<void>|undefined;
const detailSources=["/images/works/chamber-hearth-natural.webp","/images/works/chamber-lantern-natural.webp"];
const detailFor=(project:WorksRoute["project"])=>project?.chamberArtwork?.startsWith("/")&&!project.chamberArtwork.startsWith("//")?project.chamberArtwork:detailSources[Math.max(0,chambers.findIndex(item=>item.project.id===project?.id))%2];
export function preloadMountains() {
  if (!prepared) {
    prepared = Promise.all([SCENE.photograph,SCENE.starPhotograph,SURFACE_PANORAMA,GEOLOGY_ART,"/images/works/underground-lower-rock.webp",...detailSources,...WORKS_PROJECTS.flatMap(project=>project.chamberArtwork?[project.chamberArtwork]:[])].map(src=>{const image=new Image();image.src=src;return image.decode();})).then(()=>undefined).catch(error => { prepared=undefined; throw error; });
  }
  return prepared;
}
const level = (route:WorksRoute) => route.project ? route.layer === "overview" ? 1 : 2 : 0;
type Phase = "preparing"|"entering"|"open"|"returning";

export default function BeneathMountains({reduced,direct=false,onArrive,onExit,onExitStart}: {
  origin:Point; reduced:boolean; direct?:boolean; onArrive:()=>void; onExit:()=>void; onExitStart:()=>void;
}) {
  const root=useRef<HTMLElement>(null), viewport=useRef<HTMLDivElement>(null), camera=useRef<HTMLDivElement>(null), mapHeading=useRef<HTMLHeadingElement>(null);
  const surface=useRef<HTMLDivElement>(null), world=useRef<WorldCamera|null>(null);
  const alive=useRef(true), leaving=useRef(false), session=useRef(""), floor=useRef(0), lastPath=useRef<string|null>(null);
  const pan=useRef({x:0,y:0}), initialFrame=useRef(false);
  const selectedChamber=useRef(chambers[0]?.project.id), restoreMapFocus=useRef(false);
  const [route,setRoute]=useState<WorksRoute>(()=>readWorksRoute(location.hash));
  const routeRef=useRef(route);
  const [phase,setPhase]=useState<Phase>("preparing");
  const [assetsReady,setAssetsReady]=useState(false);
  const [travelling,setTravelling]=useState(false), [error,setError]=useState(false), [attempt,setAttempt]=useState(0);
  const [view,setView]=useState({width:0,height:0});
  const [home,setHome]=useState<Pose>({x:0,y:0,scale:1});
  const mapScale=view.width ? overviewScale(view,home) : 1;
  const worldHeight=Math.max(height,view.height/mapScale);
  const path=worksPath(route), chamber=chambers.find(item=>item.project.id===route.project?.id);

  const arrive=useCallback(()=>{if(leaving.current)return;setPhase("open");onArrive();},[onArrive]);
  const exit=useCallback((changeHistory=true)=>{
    if(leaving.current)return;
    leaving.current=true;
    setPhase("returning");onExitStart();
    if(changeHistory && /^#works(?:\/|$)/.test(location.hash)){
      const mark=history.state?.mountainArchive;
      if(!direct && mark?.session===session.current) history.go(-(mark.level+1));
      else history.replaceState(history.state,"",location.pathname+location.search);
    }
    if(!world.current||phase==="preparing"){onExit();return;}
  },[direct,onExit,onExitStart,phase]);

  const navigate=useCallback((next:WorksRoute,mode:"push"|"replace"|"none"="push")=>{
    if(leaving.current || worksPath(next)===worksPath(routeRef.current))return;
    if(mode!=="none"){
      history[mode==="push"?"pushState":"replaceState"]({...history.state,mountainArchive:{session:session.current,level:level(next)}},"",worksPath(next));
      if(mode==="replace")floor.current=Math.min(floor.current,level(next));
    }
    if(routeRef.current.project&&!next.project)restoreMapFocus.current=true;
    if(viewport.current){viewport.current.scrollTo({left:viewport.current.scrollLeft,top:viewport.current.scrollTop,behavior:"instant"});pan.current={x:viewport.current.scrollLeft,y:viewport.current.scrollTop};}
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

    };
  },[direct]);

  useEffect(()=>{
    let disposed=false;
    void preloadMountains().then(()=>{
      if(disposed||leaving.current)return;
      setAssetsReady(true);
    }).catch(()=>{if(!disposed)setError(true);});
    return()=>{disposed=true;};
  },[attempt]);

  useLayoutEffect(()=>{
    world.current=new WorldCamera(root.current!,viewport.current!,camera.current!,surface.current!,chambers);
    return()=>world.current?.dispose();
  },[]);

  useLayoutEffect(()=>{
    const element=viewport.current!;
    const observer=new ResizeObserver(entries=>{
      const box=entries[0].contentRect;
      const source=root.current!.closest(".landing-scene")!.querySelector<HTMLElement>(":scope > .scene-content .mountain-photograph")!;
      setHome(homeCamera(source.getBoundingClientRect()));
      setView({width:box.width,height:box.height});
    });observer.observe(element);return()=>observer.disconnect();
  },[]);

  const frameChamber=useCallback((target:Chamber)=>{
    if(routeRef.current.project || !viewport.current || !camera.current)return;
    const box=viewport.current.getBoundingClientRect();
    const scale=mapScale;
    const x=Math.max(0,Math.min(SECTION.width*scale-box.width,target.x*scale-box.width*.5));
    const y=Math.max(0,Math.min(worldHeight*scale-box.height,target.y*scale-box.height*.55));
    const point=target.x*scale-viewport.current.scrollLeft, pointY=target.y*scale-viewport.current.scrollTop;
    if(point<70 || point>box.width-70 || pointY<100 || pointY>box.height-70)viewport.current.scrollTo({left:x,top:y,behavior:reduced?"instant":"smooth"});
  },[mapScale,reduced,worldHeight]);

  useLayoutEffect(()=>{
    if(!assetsReady||!view.width||!world.current||(leaving.current&&phase!=="returning"))return;
    if(!initialFrame.current){
      initialFrame.current=true;
      if(view.width<700)viewport.current!.scrollLeft=Math.max(0,700*mapScale-view.width*.5);
      pan.current={x:viewport.current!.scrollLeft,y:viewport.current!.scrollTop};
    }
    world.current.configure(view,home,mapScale,phase==="entering");
    // Reveal only after decoded artwork and the measured surface share a camera.
    // A fulfilled preload can otherwise outrun the first ResizeObserver delivery.
    if(phase==="preparing"){
      let disposed=false;
      const images=[...root.current!.querySelectorAll<HTMLImageElement>(".mountain-camera img")];
      void Promise.all(images.map(image=>image.decode())).then(()=>{
        if(disposed||leaving.current)return;
        if(direct)arrive();else setPhase("entering");
      }).catch(()=>{if(!disposed)setError(true);});
      return()=>{disposed=true;};
    }
    if(phase==="returning"){
      world.current.returnHome(reduced,Boolean(routeRef.current.project),()=>{if(alive.current)onExit();});return;
    }
    if(phase==="entering"){
      lastPath.current=path;
      world.current.enter(reduced,()=>{if(alive.current&&!leaving.current){if(root.current)root.current.dataset.entryDuration=root.current.dataset.cameraDuration;arrive();}});
      return;
    }
    const changed=lastPath.current!==null&&lastPath.current!==path;
    const inside=Boolean(route.project)&&lastPath.current?.split("/")[1]===route.project?.slug;
    lastPath.current=path;
    const complete=()=>{
      if(!alive.current||leaving.current||worksPath(routeRef.current)!==path)return;
      setTravelling(false);
      if(!route.project)requestAnimationFrame(()=>{
        if(restoreMapFocus.current){
          restoreMapFocus.current=false;
          root.current?.querySelector<HTMLButtonElement>(`[data-chamber="${selectedChamber.current}"]`)?.focus({preventScroll:true});
        }
        else mapHeading.current?.focus({preventScroll:true});
      });
    };
    if(changed||world.current.moving)world.current.travel(route,reduced,inside,complete);
    else {world.current.settle(route);const frame=requestAnimationFrame(complete);return()=>cancelAnimationFrame(frame);}
  },[arrive,assetsReady,direct,home,mapScale,onExit,path,phase,reduced,route,view]);

  useEffect(()=>{
    const locationChanged=()=>{
      if(!/^#works(?:\/|$)/.test(location.hash)){exit(false);return;}
      const next=readWorksRoute(location.hash);
      if(leaving.current){leaving.current=false;routeRef.current=next;setRoute({...next});setTravelling(true);arrive();return;}
      navigate(next,"none");
    };
    const keydown=(event:KeyboardEvent)=>{
      if(event.key==="Escape"){event.preventDefault();if(phase!=="open")exit();else up();return;}
      if(event.key!=="Tab")return;
      const controls=[...root.current!.querySelectorAll<HTMLElement>('a[href],button:not(:disabled),select,[tabindex="0"]')].filter(node=>!node.closest("[inert]")&&node.getClientRects().length);
      event.preventDefault();
      if(!controls.length)return;
      // Keep every essential control reachable, including browsers whose
      // native Tab order skips buttons. Focus also frames offscreen projects.
      const index=controls.indexOf(document.activeElement as HTMLElement);
      const next=index<0?(event.shiftKey?controls.length-1:0):(index+(event.shiftKey?-1:1)+controls.length)%controls.length;
      controls[next].focus({preventScroll:true});
    };
    window.addEventListener("popstate",locationChanged);window.addEventListener("hashchange",locationChanged);window.addEventListener("keydown",keydown);
    return()=>{window.removeEventListener("popstate",locationChanged);window.removeEventListener("hashchange",locationChanged);window.removeEventListener("keydown",keydown);};
  },[arrive,exit,navigate,phase,up]);

  const enterChamber=(target:Chamber)=>{
    selectedChamber.current=target.project.id;
    navigate({project:target.project,layer:"overview"});
  };
  const mapActive=phase==="open"&&!route.project&&!travelling;
  const projectActive=phase==="open"&&Boolean(route.project)&&!travelling;
  return <section ref={root} className="works-world geology-world" role="dialog" aria-modal="true" aria-labelledby="works-dialog-title" tabIndex={-1}
    data-home-art={SCENE.photograph} data-phase={phase} data-view={route.project?"chamber":"section"} data-travelling={travelling||undefined} data-layer={route.layer} data-pannable={SECTION.width*mapScale>view.width+1||worldHeight*mapScale>view.height+1||undefined}>
    <CaveStoneTone/>
    <div className="geology-viewport" ref={viewport} data-locked={!mapActive||undefined} onScroll={()=>{if(mapActive){pan.current={x:viewport.current!.scrollLeft,y:viewport.current!.scrollTop};}}}>
      <div className="geology-extent" style={{width:SECTION.width*mapScale,height:worldHeight*mapScale}}>
        <div className="mountain-camera" ref={camera} style={{width:SECTION.width,height:worldHeight}}>
          <div className="surface-envelope"><div className="surface-parallax"><div className="world-surface" ref={surface} aria-hidden="true"/></div></div>
          <MountainSection chambers={chambers} height={worldHeight} detailFor={detailFor} active={mapActive} onFrame={frameChamber} onEnter={enterChamber}/>
        </div>
      </div>
    </div>
    <header className="geology-navigation">
      <button onClick={()=>{if(phase!=="open")exit();else up();}}>{route.project ? "← Back" : "← Home"}</button>
      {mapActive && <label className="chamber-index">
        All projects ({chambers.length}) ↓
        <select aria-label="Open a project" defaultValue="" onChange={event=>{
          const target=chambers.find(item=>item.project.slug===event.target.value);
          if(target)enterChamber(target);
        }}>
          <option value="" disabled>Choose a project</option>
          {chambers.map(({project})=><option key={project.id} value={project.slug}>{project.title}</option>)}
        </select>
      </label>}
    </header>
    <h2 className="sr-only" id="works-dialog-title" ref={mapHeading} tabIndex={-1}>My Works</h2>
    {route.project&&<ChamberInterior project={route.project} active={projectActive} variant={chamber?.variant??0}/>}
    {error&&<div className="geology-error" role="alert"><p>The mountain illustration couldn’t be loaded.</p><button onClick={()=>{setError(false);setAttempt(value=>value+1);}}>Try again</button><button onClick={()=>exit()}>← Home</button></div>}
    <span className="sr-only" role="status" aria-live="polite">{phase!=="open"?"Opening the mountain cross-section.":travelling?route.project?`Entering ${route.project.title}.`:"Returning to the mountain section.":route.project?`${route.project.title}. ${route.layer}. Escape returns one level.`:`${chambers.length} project chambers. Explore the mountain section. Escape returns home.`}</span>
  </section>;
}
