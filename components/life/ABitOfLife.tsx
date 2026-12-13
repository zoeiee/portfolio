"use client";
import { useCallback,useEffect,useLayoutEffect,useRef,useState,type CSSProperties } from "react";
import { LIFE_COLUMNS,LIFE_NOTES,LIFE_PHOTOS,nextLifePhoto,type LifePhoto } from "@/data/life";
import { SCENE,type Point } from "@/lib/scene-config";
import { LifeEntry } from "@/lib/life/entry";
import { SemesterGraph,CaffeineDoodle,TinySpark } from "./LifeDoodles";
import { LifePhotoDialog } from "./LifePhotoDialog";
import "./life.css";

let prepared:Promise<void>|undefined;let decoded:HTMLImageElement[]=[];
export function preloadLife(){
  if(!prepared){decoded=[...LIFE_COLUMNS.map(column=>column[0].src),SCENE.photograph,SCENE.starPhotograph].map(src=>{const image=new Image();image.src=src;return image;});prepared=Promise.all([...decoded.map(image=>image.decode()),document.fonts.load('400 30px "Life Hand"'),document.fonts.load('400 100px "Life Scribble"'),document.fonts.load('400 70px "Life Serif"')]).then(()=>undefined).catch(error=>{prepared=undefined;decoded=[];throw error;});}return prepared;
}
type Phase="preparing"|"entering"|"open"|"returning";
export default function ABitOfLife({origin,reduced,direct=false,onArrive,onExit}:{origin:Point;reduced:boolean;direct?:boolean;onArrive:()=>void;onExit:()=>void}){
  const root=useRef<HTMLElement>(null),title=useRef<HTMLHeadingElement>(null),entry=useRef<LifeEntry|null>(null),phaseRef=useRef<Phase>("preparing"),reducedRef=useRef(reduced),selectedRef=useRef<number|null>(null),photoButtons=useRef(new Map<string,HTMLButtonElement>()),lastPhoto=useRef<string|null>(null);
  const [phase,setPhase]=useState<Phase>("preparing"),[selected,setSelected]=useState<number|null>(null),[tidy,setTidy]=useState(false),[failed,setFailed]=useState(false),[attempt,setAttempt]=useState(0);
  const selectPhoto=useCallback((index:number|null)=>{selectedRef.current=index;setSelected(index);},[]);
  const closePhoto=useCallback(()=>selectPhoto(null),[selectPhoto]);
  useLayoutEffect(()=>{if(selected===null&&lastPhoto.current&&phaseRef.current==="open")photoButtons.current.get(lastPhoto.current)?.focus({preventScroll:true});},[selected]);
  const exit=useCallback((changeHistory=true)=>{
    if(phaseRef.current==="returning")return;phaseRef.current="returning";setPhase("returning");selectPhoto(null);
    if(changeHistory&&location.hash==="#life"){if(history.state?.lifePage&&!direct)history.back();else history.replaceState(history.state,"",location.pathname+location.search);}
    if(entry.current)entry.current.exit();else onExit();
  },[direct,onExit,selectPhoto]);
  useLayoutEffect(()=>{
    let disposed=false,resizeFrame=0;const previous=document.body.style.overflow;document.body.style.overflow="hidden";
    const controller=new LifeEntry(root.current!,origin,()=>{if(disposed||phaseRef.current==="returning")return;phaseRef.current="open";setPhase("open");onArrive();},()=>{if(!disposed)onExit();});entry.current=controller;
    let size=`${root.current!.clientWidth}/${root.current!.clientHeight}`;
    const observer=new ResizeObserver(()=>{const next=`${root.current!.clientWidth}/${root.current!.clientHeight}`;if(next===size)return;size=next;cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(()=>controller.resize());});observer.observe(root.current!);
    void preloadLife().then(()=>Promise.all([...root.current!.querySelectorAll<HTMLImageElement>('.life-stack > .life-photo:first-child img')].map(image=>image.decode()))).then(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))).then(()=>{if(disposed||phaseRef.current==="returning")return;phaseRef.current="entering";setPhase("entering");controller.enter(reducedRef.current,direct);}).catch(()=>{if(!disposed)setFailed(true);});
    return()=>{disposed=true;cancelAnimationFrame(resizeFrame);observer.disconnect();controller.dispose();entry.current=null;document.body.style.overflow=previous;};
  },[attempt,direct,onArrive,onExit,origin]);
  useEffect(()=>{reducedRef.current=reduced;entry.current?.setReduced(reduced);},[reduced]);
  useEffect(()=>{if(phase==="open")title.current?.focus({preventScroll:true});},[phase]);
  useEffect(()=>{
    const pop=()=>{if(location.hash!=="#life")exit(false);};
    const keydown=(event:KeyboardEvent)=>{
      const index=selectedRef.current;
      if(event.key==="Escape"){event.preventDefault();if(index!==null)closePhoto();else exit();return;}
      if(index!==null&&(event.key==="ArrowLeft"||event.key==="ArrowRight")){event.preventDefault();selectPhoto(nextLifePhoto(index,event.key==="ArrowLeft"?-1:1));return;}
      if(event.key!=="Tab")return;
      const scope=root.current!.querySelector(index!==null?'.life-lightbox':'.life-ui')!;
      const controls=[...scope.querySelectorAll<HTMLElement>('button:not(:disabled),a[href]')].filter(n=>!n.closest('[inert]'));
      if(!controls.length)return;event.preventDefault();const active=controls.indexOf(document.activeElement as HTMLElement);controls[active<0?(event.shiftKey?controls.length-1:0):(active+(event.shiftKey?-1:1)+controls.length)%controls.length].focus();
    };
    window.addEventListener('keydown',keydown);window.addEventListener('popstate',pop);window.addEventListener('hashchange',pop);
    return()=>{window.removeEventListener('keydown',keydown);window.removeEventListener('popstate',pop);window.removeEventListener('hashchange',pop);};
  },[closePhoto,exit,selectPhoto]);
  const renderPhoto=(photo:LifePhoto)=>{const index=LIFE_PHOTOS.findIndex(item=>item.id===photo.id);return <figure className="life-photo" key={photo.id} data-photo={photo.id} data-tone={photo.tone} style={{'--life-tilt':`${photo.tilt}deg`} as CSSProperties}>
    <button className="life-photo-open" ref={node=>{if(node)photoButtons.current.set(photo.id,node);else photoButtons.current.delete(photo.id);}} aria-label={`Open photo: ${photo.alt}`} onClick={()=>{lastPhoto.current=photo.id;selectPhoto(index);}}>
      {/* The complete photograph, without filters, crops or generated changes. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo.src} width={photo.width} height={photo.height} alt={photo.alt} loading={['0628','0593','0599'].includes(photo.id)?'eager':'lazy'} decoding="async"/>
      <span className="life-photo-tag">{photo.tag}</span><span className="life-photo-number" aria-hidden="true">{String(index+1).padStart(2,'0')}</span>
    </button>
    {photo.note&&<figcaption className="life-caption">{LIFE_NOTES[photo.note]}</figcaption>}
    {photo.note==='odd'&&<SemesterGraph/>}{photo.note==='caffeine'&&<CaffeineDoodle/>}
  </figure>;};
  return <section ref={root} className="life-page" data-phase={phase} data-tidy={tidy||undefined} data-reduced={reduced||undefined} role="dialog" aria-modal={selected===null||undefined} aria-labelledby="life-title" tabIndex={-1}>
    <div className="life-atmosphere" aria-hidden="true"/>
    <div className="life-ui" inert={selected!==null||undefined}>
      <div className="life-scroll" inert={phase!=="open"||undefined}>
        <div className="life-content">
          <header className="life-introduction">
            <p className="life-eyebrow">A bit of life <span>·</span> the camera-roll edition</p>
            <h2 id="life-title" ref={title} tabIndex={-1}>off the <span>syllabus.</span><i className="life-title-star"><TinySpark/></i></h2>
            <p className="life-intro-note">campus, curiosity &amp; a sleep schedule under construction.</p>
            <span className="life-ungraded" aria-hidden="true">ungraded,<br/>thankfully.</span>
          </header>
          <div className="life-gallery" id="life-camera-roll" aria-label="Eleven moments from Aditi’s camera roll">
            {LIFE_COLUMNS.map((column,index)=><div className="life-stack" key={index}>{column.map(renderPhoto)}{index===1&&<aside className="life-team-note"><span aria-hidden="true" className="life-note-arrow">↖</span><p>{LIFE_NOTES.teamwork}</p><span className="life-note-label" aria-hidden="true">the real group project</span></aside>}</div>)}
            <footer className="life-ending"><TinySpark/><p>to be continued, probably from the library.</p><button onClick={()=>exit()}>back to the mountains ↗</button></footer>
          </div>
        </div>
      </div>
      <button className="life-home" onClick={()=>exit()}>← Home</button>
      <div className="life-tools" inert={phase!=="open"||undefined}><span>{LIFE_PHOTOS.length} little moments</span><button onClick={()=>setTidy(value=>!value)} aria-pressed={tidy}>{tidy?'Bring back the chaos':'Tidy up'} <span aria-hidden="true">↝</span></button></div>
    </div>
    <span className="life-entry-star" aria-hidden="true"/>
    {selected!==null&&<LifePhotoDialog key={LIFE_PHOTOS[selected].id} index={selected} onChange={selectPhoto} onClose={closePhoto}/>}
    {failed&&<div className="life-error" role="alert"><p>The camera roll couldn’t be loaded.</p><button onClick={()=>{setFailed(false);setAttempt(v=>v+1);}}>Try again</button><button onClick={()=>exit()}>← Home</button></div>}
  </section>;
}
