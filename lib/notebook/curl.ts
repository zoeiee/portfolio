import { curlPoint, NOTEBOOK } from "./model.ts";

/** Narrow, paint-contained strips bend one shared HTML sheet. Typography,
 * figures and ruling therefore follow the same surface without rasterization. */
export function createPageCurl(host:HTMLElement,front:HTMLElement,back:HTMLElement,direction:1|-1,mobile:boolean,complete:()=>void){
  const rect=host.getBoundingClientRect(),width=rect.width/(mobile?1:2),height=rect.height,sign=mobile?1:direction;
  const hinge=mobile?0:width,slice=width/NOTEBOOK.strips;
  host.style.perspective=`${Math.max(1000,width*3.8)}px`;
  const scrub=(original:HTMLElement,offset:number)=>{const node=original.cloneNode(true) as HTMLElement;node.inert=true;node.removeAttribute("id");node.querySelectorAll("[id]").forEach(n=>n.removeAttribute("id"));node.setAttribute("aria-hidden","true");node.style.cssText=`position:absolute;left:${-offset}px;top:0;width:${width}px;height:${height}px;visibility:visible;`;return node;};
  const strips=Array.from({length:NOTEBOOK.strips},(_,i)=>{
    const strip=document.createElement("div");strip.className="notebook-curl-strip";strip.style.width=`${slice+.7}px`;strip.style.height=`${height}px`;
    const face=document.createElement("div"),reverse=document.createElement("div"),shade=document.createElement("div");face.className="notebook-curl-face";reverse.className="notebook-curl-back";shade.className="notebook-curl-shade";
    face.appendChild(scrub(front,sign===1?i*slice:width-(i+1)*slice));reverse.appendChild(scrub(back,sign===1?width-(i+1)*slice:i*slice));strip.append(face,reverse,shade);host.appendChild(strip);return {strip,shade};
  });
  const shadow=document.createElement("div");shadow.className="notebook-cast-shadow";shadow.style.width=`${width}px`;shadow.style.left=mobile?"0":direction===1?"50%":"0";host.prepend(shadow);
  const world=host.closest<HTMLElement>(".works-world")!,inspect=process.env.NODE_ENV==="development"&&new URLSearchParams(location.search).has("inspectNotebook");
  let raf=0,previous=0,elapsed=0,disposed=false,running=!inspect;
  const draw=(raw:number)=>{const progress=mobile&&direction===-1?1-raw:raw;
    strips.forEach(({strip,shade},i)=>{const point=curlPoint((i+.5)*slice,width,progress);strip.style.transform=`translate3d(${hinge+sign*point.x-slice/2}px,0,${point.z}px) rotateY(${-sign*point.angle}rad)`;shade.style.opacity=String(Math.sin(raw*Math.PI)*(.08+Math.abs(Math.sin(point.angle))*.17));});
    shadow.style.opacity=String(Math.sin(raw*Math.PI)*.32);shadow.style.transform=`scaleX(${.22+Math.abs(Math.cos(raw*Math.PI))*.78})`;
  };
  function tick(now:number){if(disposed||document.hidden||!running){raf=0;previous=0;return;}if(previous)elapsed+=now-previous;previous=now;const p=Math.min(1,elapsed/NOTEBOOK.turnMs);draw(p);if(p===1){complete();return;}raf=requestAnimationFrame(tick);}
  const visibility=()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;previous=0;}else if(!raf&&!disposed&&running)raf=requestAnimationFrame(tick);};
  const inspectEvent=(event:Event)=>{const detail=(event as CustomEvent).detail;if(detail.kind==="turn-seek"){running=false;cancelAnimationFrame(raf);raf=0;previous=0;elapsed=Math.max(0,Math.min(NOTEBOOK.turnMs-1,detail.ms));draw(elapsed/NOTEBOOK.turnMs);world.dataset.inspectedTurn=String(elapsed);}else if(detail.kind==="turn-play"){running=true;previous=0;if(!raf)raf=requestAnimationFrame(tick);}};
  if(inspect)world.addEventListener("notebook-inspect",inspectEvent);
  document.addEventListener("visibilitychange",visibility);draw(0);if(running)raf=requestAnimationFrame(tick);
  return()=>{disposed=true;cancelAnimationFrame(raf);document.removeEventListener("visibilitychange",visibility);if(inspect)world.removeEventListener("notebook-inspect",inspectEvent);strips.forEach(({strip})=>strip.remove());shadow.remove();};
}
