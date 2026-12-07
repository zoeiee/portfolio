"use client";

import { useCallback,useEffect,useLayoutEffect,useMemo,useRef,useState } from "react";
import { PUBLISHED_PROJECTS } from "@/data/projects";
import { buildNotebookPages,nextPage,resolvePage,visiblePages,NOTEBOOK } from "@/lib/notebook/model";
import type { Point } from "@/lib/scene-config";
import { GraphNotebook,type TurnPlan } from "./GraphNotebook";
import { MyWorksEntryTransition } from "./MyWorksEntryTransition";
import { NotebookInspector } from "./NotebookInspector";
import "./notebook.css";

function initialPage(){try{const hash=decodeURIComponent(location.hash.slice(1)).split("/");return hash[1]||sessionStorage.getItem("portfolio.notebook.page")||"introduction";}catch{return "introduction";}}

export default function MyWorks({origin,reduced,direct=false,onArrive,onExit,onExitStart}:{origin:Point;reduced:boolean;direct?:boolean;onArrive:()=>void;onExit:()=>void;onExitStart:()=>void}){
  const root=useRef<HTMLElement>(null),busy=useRef(false),serial=useRef(0),exitTimer=useRef<ReturnType<typeof setTimeout>|null>(null),finishRef=useRef<()=>void>(()=>{}),pointer=useRef<{x:number;y:number}|null>(null);
  const pages=useMemo(()=>buildNotebookPages(PUBLISHED_PROJECTS),[]);
  const [mobile,setMobile]=useState(()=>innerWidth<NOTEBOOK.breakpoint),[pageId,setPageId]=useState(initialPage),[plan,setPlan]=useState<TurnPlan|null>(null),[phase,setPhase]=useState<"entering"|"open"|"returning">(direct?"open":"entering");
  const cursor=resolvePage(pageId,pages,mobile),view=visiblePages(cursor,pages,mobile),current=useRef(cursor),phaseRef=useRef(phase);
  useLayoutEffect(()=>{current.current=cursor;phaseRef.current=phase;},[cursor,phase]);
  const focusPage=useCallback(()=>{requestAnimationFrame(()=>{const heading=root.current?.querySelector<HTMLElement>(".notebook-left h2,.notebook-right h2");if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}});},[]);
  const remember=useCallback((index:number,historyMode:"push"|"replace"|"none"="push")=>{
    const id=index===-1?"cover":pages[index]?.id||"introduction";current.current=index;setPageId(id);
    try{sessionStorage.setItem("portfolio.notebook.page",id==="cover"?"introduction":id);}catch{}
    if(historyMode!=="none"){const hash=index===0?"#works":`#works/${encodeURIComponent(id)}`;if(location.hash!==hash)history[historyMode==="push"?"pushState":"replaceState"]({...history.state,worksNotebook:true},"",hash);}
  },[pages]);
  const exit=useCallback((updateHistory=true)=>{
    if(phaseRef.current==="returning")return;phaseRef.current="returning";serial.current++;busy.current=false;setPlan(null);setPhase("returning");onExitStart();
    if(updateHistory&&location.hash.startsWith("#works"))history.replaceState(history.state,"",location.pathname+location.search);
    exitTimer.current=setTimeout(onExit,updateHistory?(reduced?80:NOTEBOOK.exitMs):0);
  },[onExit,onExitStart,reduced]);
  const finish=useCallback(()=>{finishRef.current();},[]);
  const turnTo=useCallback((target:number|null,historyMode:"push"|"none"="push")=>{
    const from=current.current;if(target===null||target===from||busy.current||phaseRef.current!=="open")return;
    const direction=target>from?1:-1,key=++serial.current;
    if(reduced){remember(target,historyMode);focusPage();return;}
    busy.current=true;
    finishRef.current=()=>{if(serial.current!==key)return;busy.current=false;remember(target,historyMode);setPlan(null);focusPage();};
    setPlan({from,to:target,direction,key});
  },[reduced,remember,focusPage]);
  const turn=useCallback((direction:1|-1)=>turnTo(nextPage(current.current,direction,pages.length,mobile)),[turnTo,pages,mobile]);
  const selectProject=useCallback((slug:string)=>{const index=pages.findIndex(page=>page.id===slug);if(index>=0)turnTo(mobile?index:Math.floor(index/2)*2);},[pages,mobile,turnTo]);
  const selectIndex=useCallback(()=>{const index=pages.findIndex(page=>page.kind==="index");turnTo(mobile?Math.max(0,index):Math.floor(Math.max(0,index)/2)*2);},[pages,mobile,turnTo]);
  const arrived=useCallback(()=>{phaseRef.current="open";setPhase("open");onArrive();focusPage();},[onArrive,focusPage]);

  useEffect(()=>{
    const previous=document.body.style.overflow;document.body.style.overflow="hidden";root.current?.focus({preventScroll:true});if(direct){onArrive();focusPage();}
    const media=matchMedia(`(max-width:${NOTEBOOK.breakpoint-1}px)`);
    const resize=()=>{if(busy.current)finishRef.current();setMobile(media.matches);};media.addEventListener("change",resize);window.addEventListener("resize",resize);
    return()=>{document.body.style.overflow=previous;media.removeEventListener("change",resize);window.removeEventListener("resize",resize);if(exitTimer.current)clearTimeout(exitTimer.current);};
  },[direct,onArrive,focusPage]);
  useEffect(()=>{
    const pop=()=>{if(!location.hash.startsWith("#works")){exit(false);return;}if(busy.current){serial.current++;busy.current=false;setPlan(null);}const requested=decodeURIComponent(location.hash.slice(1)).split("/")[1]||"introduction";remember(resolvePage(requested,pages,mobile),"none");focusPage();};
    window.addEventListener("popstate",pop);window.addEventListener("hashchange",pop);return()=>{window.removeEventListener("popstate",pop);window.removeEventListener("hashchange",pop);};
  },[exit,remember,pages,mobile,focusPage]);
  useEffect(()=>{
    const keydown=(event:KeyboardEvent)=>{
      if(event.key==="Escape"){event.preventDefault();event.stopPropagation();exit();return;}
      if(event.key==="Tab"){
        const focusable=[...root.current!.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],[tabindex="0"]')].filter(node=>node.getClientRects().length&&!node.closest('[inert]'));
        const first=focusable[0],last=focusable.at(-1);if(!first){event.preventDefault();return;}if(event.shiftKey&&(document.activeElement===first||!root.current!.contains(document.activeElement))){event.preventDefault();last!.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}return;
      }
      if((event.target as HTMLElement).closest("input,textarea,select,[contenteditable=true]"))return;
      if(["ArrowLeft","ArrowRight","Home","End"].includes(event.key)){event.preventDefault();if(event.key==="Home")turnTo(-1);else if(event.key==="End")turnTo(mobile?pages.length-1:Math.floor((pages.length-1)/2)*2);else turn(event.key==="ArrowRight"?1:-1);}
    };window.addEventListener("keydown",keydown);return()=>window.removeEventListener("keydown",keydown);
  },[exit,turn,turnTo,mobile,pages]);

  const previous=nextPage(cursor,-1,pages.length,mobile),next=nextPage(cursor,1,pages.length,mobile),turning=Boolean(plan),active=phase==="open";
  return <section ref={root} className="works-world" role="dialog" aria-modal="true" aria-labelledby="works-dialog-title" tabIndex={-1} data-phase={phase} data-page={cursor===-1?"cover":pages[cursor]?.id} data-published={PUBLISHED_PROJECTS.length} data-turning={turning||undefined} data-origin={`${origin.x},${origin.y}`} data-mobile={mobile||undefined}>
    <h2 id="works-dialog-title" className="sr-only">My Works — A graph-paper notebook</h2>
    <div className="works-environment" aria-hidden="true"/>
    <header className="works-header" inert={!active||undefined} aria-hidden={!active||undefined}><button className="works-return" onClick={()=>exit()} disabled={!active}>← <span>Return to the mountains</span></button><span className="works-header-label">My Works <i>/</i> A research notebook</span></header>
    <div className="works-book-region" inert={!active||undefined} aria-hidden={!active||undefined}
      onPointerDown={event=>{if((event.target as HTMLElement).closest("button,a,pre,details"))return;pointer.current={x:event.clientX,y:event.clientY};event.currentTarget.setPointerCapture(event.pointerId);}}
      onPointerCancel={()=>{pointer.current=null;}}
      onPointerUp={event=>{const start=pointer.current;pointer.current=null;if(!start)return;const dx=event.clientX-start.x,dy=event.clientY-start.y;if(Math.abs(dx)>64&&Math.abs(dy)<Math.abs(dx)*.65)turn(dx<0?1:-1);}}>
      <GraphNotebook view={view} fromView={visiblePages(plan?.from??cursor,pages,mobile)} toView={visiblePages(plan?.to??cursor,pages,mobile)} plan={plan} mobile={mobile} cursor={cursor} onComplete={finish} onProject={selectProject} onIndex={selectIndex} onPrevious={()=>turn(-1)} onNext={()=>turn(1)} canPrevious={previous!==null} canNext={next!==null}/>
    </div>
    <footer className="notebook-toolbar" inert={!active||undefined} aria-hidden={!active||undefined}>
      <span className="notebook-key-hint">{mobile?"Swipe to turn a page":"← → to turn pages"}</span>
      <nav aria-label="Notebook pages"><button onClick={()=>turn(-1)} disabled={!active||previous===null||turning} aria-label="Previous notebook page"><span aria-hidden="true">←</span><span>{cursor===0?"Cover":"Previous"}</span></button><span className="notebook-page-count" aria-live="polite">{cursor===-1?"Cover":mobile?`${String(cursor+1).padStart(2,"0")} / ${String(pages.length).padStart(2,"0")}`:`${String(cursor+1).padStart(2,"0")} — ${String(Math.min(cursor+2,pages.length)).padStart(2,"0")}`}</span><button onClick={()=>turn(1)} disabled={!active||next===null||turning} aria-label={cursor===-1?"Open notebook":"Next notebook page"}><span>{cursor===-1?"Open":"Next"}</span><span aria-hidden="true">→</span></button></nav>
      <span className="notebook-archive-status">{PUBLISHED_PROJECTS.length===0?"No published entries":`${PUBLISHED_PROJECTS.length} published ${PUBLISHED_PROJECTS.length===1?"entry":"entries"}`}</span>
    </footer>
    {phase==="entering"&&<MyWorksEntryTransition reduced={reduced} onComplete={arrived}/>}
    <NotebookInspector world={root} entering={phase==="entering"} turning={turning}/>
    <span className="sr-only" role="status" aria-live="polite">{phase==="entering"?"The night sky is becoming a graph-paper notebook.":phase==="returning"?"Returning to the mountains.":turning?"Turning the page.":`Notebook ${cursor===-1?"cover":`page ${cursor+1}`}. ${PUBLISHED_PROJECTS.length} published projects.`}</span>
  </section>;
}
