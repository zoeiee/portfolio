"use client";

import { useEffect,useRef } from "react";
import { NOTEBOOK } from "@/lib/notebook/model";
import { notebookEntryFrame,notebookStars,segment } from "@/lib/notebook/entry";

export function MyWorksEntryTransition({reduced,onComplete}:{reduced:boolean;onComplete:()=>void}){
  const root=useRef<HTMLDivElement>(null),canvas=useRef<HTMLCanvasElement>(null),left=useRef<HTMLDivElement>(null),right=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const element=root.current!,world=element.closest<HTMLElement>(".works-world")!,scene=world.closest<HTMLElement>(".landing-scene")!,book=world.querySelector<HTMLElement>(".notebook-stage")!,environment=world.querySelector<HTMLElement>(".works-environment")!;
    const titles=[...scene.querySelectorAll<HTMLElement>(":scope > .scene-content .scene-introduction,:scope > .scene-content .scene-footer,:scope > .scene-content .mountain-navigation")],sky=scene.querySelector<HTMLElement>(":scope > .starfield-canvas")!;
    const oldTitles=titles.map(n=>n.style.opacity),oldSky=sky.style.opacity;
    const inspect=process.env.NODE_ENV==="development"&&new URLSearchParams(location.search).has("inspectNotebook");
    let raf=0,time=0,previous=0,disposed=false,prepared=false,stage="",frames=0,largestGap=0,running=!inspect;
    const gaps:{at:number;gap:number}[]=[],costs:number[]=[],longTasks:{duration:number;type:string}[]=[],types=typeof PerformanceObserver==="undefined"?[]:PerformanceObserver.supportedEntryTypes.filter(t=>t==="longtask"||t==="long-animation-frame");let startedAt=0;
    const observer=types.length?new PerformanceObserver(list=>{for(const entry of list.getEntries())if(entry.startTime>=startedAt&&startedAt)longTasks.push({duration:Math.round(entry.duration),type:entry.entryType});}):null;types.forEach(type=>observer?.observe({type}));
    const width=innerWidth,height=innerHeight,mobile=matchMedia("(max-width: 1024px) and (orientation: portrait)").matches,box=book.querySelector<HTMLElement>(mobile?".register-page":".graph-notebook")!.getBoundingClientRect(),count=mobile?1:2,pw=box.width/count,ph=box.height;
    const ctx=canvas.current!.getContext("2d")!,dpr=Math.min(devicePixelRatio,1.5);canvas.current!.width=width*dpr;canvas.current!.height=height*dpr;ctx.scale(dpr,dpr);
    const stars=notebookStars(width,height),sx=parseFloat(scene.style.getPropertyValue("--sky-drift-x"))||0,sy=parseFloat(scene.style.getPropertyValue("--sky-drift-y"))||0,grid=parseFloat(getComputedStyle(world).getPropertyValue("--grid"))||NOTEBOOK.grid;
    const mix=(a:number,b:number,p:number)=>a+(b-a)*p;
    function render(ms:number){
      if(!prepared)return;const began=performance.now(),state=notebookEntryFrame(ms);ctx.clearRect(0,0,width,height);
      if(reduced){book.style.opacity=String(segment(ms,0,160));environment.style.opacity="1";return;}
      titles.forEach(title=>{title.style.opacity=String(state.labels);});sky.style.opacity=String(1-state.points);
      const ink=mix(215,43,state.paper),inkG=mix(228,61,state.paper),inkB=mix(235,77,state.paper);
      ctx.fillStyle=`rgba(${ink},${inkG},${inkB},${state.points*(1-state.paper*.65)*state.field})`;
      for(const star of stars){const x=mix(star.x+sx*.35,Math.round(star.x/grid)*grid,state.grid),y=mix(star.y+sy*.35,Math.round(star.y/grid)*grid,state.grid);ctx.beginPath();ctx.arc(x,y,mix(star.radius,1.45,state.points),0,Math.PI*2);ctx.fill();}
      ctx.strokeStyle=`rgba(${ink},${inkG},${inkB},${state.grid*.24*(1-state.paper)*state.field})`;ctx.lineWidth=.65;
      for(let x=0;x<=width;x+=grid){ctx.beginPath();ctx.moveTo(x,height*.5*(1-state.grid));ctx.lineTo(x,height*(.5+state.grid*.5));ctx.stroke();}
      for(let y=0;y<=height;y+=grid){ctx.beginPath();ctx.moveTo(width*.5*(1-state.grid),y);ctx.lineTo(width*(.5+state.grid*.5),y);ctx.stroke();}
      // A true parabola and its tangent, not scattered pseudo-equations.
      const cx=mix(width*.42,box.x+pw*.52,state.fold),cy=mix(height*.57,box.y+ph*.64,state.fold),unit=mix(Math.min(width*.14,140),Math.min(pw*.16,80),state.fold);
      ctx.globalAlpha=state.math;ctx.strokeStyle=`rgb(${ink},${inkG},${inkB})`;ctx.fillStyle=ctx.strokeStyle;ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(cx-unit*2.2,cy);ctx.lineTo(cx+unit*2.2,cy);ctx.moveTo(cx,cy+unit*.5);ctx.lineTo(cx,cy-unit*2);ctx.stroke();
      ctx.beginPath();for(let i=0;i<=90;i++){const x=-2+i*4/90,y=x*x*.4;const px=cx+x*unit,py=cy-y*unit;if(i)ctx.lineTo(px,py);else ctx.moveTo(px,py);}ctx.stroke();
      ctx.font='500 20px "Notebook Hand", cursive';ctx.fillText("y = x²",cx+unit*.7,cy-unit*1.6);ctx.fillText("x",cx+unit*2.25,cy+17);ctx.fillText("0",cx-15,cy+18);
      const gx=width*.77,gy=height*.35,r=Math.min(width*.06,50);ctx.beginPath();ctx.arc(gx,gy,r,0,Math.PI*2);ctx.moveTo(gx-r,gy);ctx.lineTo(gx+r,gy);ctx.lineTo(gx,gy-r);ctx.closePath();ctx.stroke();ctx.font='500 17px "Notebook Hand", cursive';ctx.fillText("a² + b² = c²",gx-r,gy+r+24);ctx.globalAlpha=1;
      [left.current!,right.current!].forEach((panel,i)=>{panel.style.display=mobile&&i===1?"none":"block";const targetX=box.x+i*pw,targetY=box.y,currentCx=mix(width*(i+.5)/count,targetX+pw/2,state.fold),currentCy=mix(height/2,targetY+ph/2,state.fold),scaleX=mix(width/count/pw,1,state.fold),scaleY=mix(height/ph,1,state.fold),angle=Math.sin(state.fold*Math.PI)*(i===0?-.25:.25);
        panel.style.width=`${pw}px`;panel.style.height=`${ph}px`;panel.style.left=`${targetX}px`;panel.style.top=`${targetY}px`;panel.style.opacity=String(state.paper*state.field);panel.style.transform=`translate3d(${currentCx-targetX-pw/2}px,${currentCy-targetY-ph/2}px,0) scale(${scaleX},${scaleY}) rotateY(${angle}rad)`;
      });
      book.style.opacity=String(state.book);environment.style.opacity=String(state.environment);
      if(stage!==state.stage){stage=state.stage;element.dataset.stage=stage;}
      costs.push(performance.now()-began);if(inspect)world.dataset.inspectedEntrance=String(ms);
    }
    function tick(now:number){if(disposed||document.hidden||!running){raf=0;previous=0;return;}if(previous){const gap=now-previous;time+=gap;frames++;largestGap=Math.max(largestGap,gap);if(gap>34)gaps.push({at:Math.round(time),gap:Math.round(gap)});}previous=now;const duration=reduced?180:NOTEBOOK.entryMs;render(Math.min(time,duration));if(time>=duration){costs.sort((a,b)=>a-b);world.dataset.entryTiming=JSON.stringify({duration:Math.round(time),frames,maxGap:Math.round(largestGap),reduced,gaps,cpuP95:costs[Math.floor(costs.length*.95)]||0,longTasks,observerTypes:types});onComplete();return;}raf=requestAnimationFrame(tick);}
    const visibility=()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;previous=0;}else if(prepared&&!disposed&&!raf&&running)raf=requestAnimationFrame(tick);};document.addEventListener("visibilitychange",visibility);
    const inspectEvent=(event:Event)=>{const detail=(event as CustomEvent).detail;if(detail.kind==="entry-seek"){running=false;cancelAnimationFrame(raf);raf=0;previous=0;time=Math.max(0,Math.min(NOTEBOOK.entryMs-1,detail.ms));render(time);}else if(detail.kind==="entry-play"){running=true;previous=0;if(prepared&&!raf)raf=requestAnimationFrame(tick);}};
    if(inspect)world.addEventListener("notebook-inspect",inspectEvent);
    book.style.opacity="0";environment.style.opacity="0";
    void document.fonts.load('500 70px "Notebook Hand"').catch(()=>{}).then(()=>{if(disposed)return;prepared=true;startedAt=performance.now();render(time);if(running)raf=requestAnimationFrame(tick);});
    return()=>{disposed=true;cancelAnimationFrame(raf);observer?.disconnect();document.removeEventListener("visibilitychange",visibility);if(inspect)world.removeEventListener("notebook-inspect",inspectEvent);book.style.opacity="";environment.style.opacity="";titles.forEach((title,i)=>{title.style.opacity=oldTitles[i];});sky.style.opacity=oldSky;ctx.clearRect(0,0,width,height);};
  },[reduced,onComplete]);
  return <div className="works-entry" ref={root} aria-hidden="true"><div className="entry-paper graph-paper" ref={left}/><div className="entry-paper graph-paper" ref={right}/><canvas className="works-mathematics" ref={canvas}/></div>;
}
