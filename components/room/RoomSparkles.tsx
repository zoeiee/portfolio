"use client";

import { useEffect, useRef } from "react";
import { ROOM } from "@/lib/impossible-room/config";
import type { RoomObjectId } from "@/lib/impossible-room/content";
import { objectSparkles, sparkleAt } from "@/lib/impossible-room/sparkles";

export function RoomSparkles({ objects, paused }: { objects: readonly RoomObjectId[]; paused: boolean }) {
  const ref=useRef<HTMLCanvasElement>(null), clock=useRef(0);
  const key=objects.join(",");
  useEffect(()=>{
    const canvas=ref.current!,ctx=canvas.getContext("2d"); if(!ctx)return;
    // Nothing is illuminated during the entrance/fog. Avoid allocating a full
    // drawing surface and sprite until the first real sparkle is visible.
    if(!key){canvas.width=1;canvas.height=1;canvas.dataset.particles="0";return;}
    const dpr=Math.min(devicePixelRatio,1.25);
    canvas.width=ROOM.width*dpr; canvas.height=ROOM.height*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
    const particles=key ? key.split(",").flatMap(id=>objectSparkles(id as RoomObjectId)) : [];
    canvas.dataset.particles=String(particles.length);
    const halo=document.createElement("canvas"); halo.width=48;halo.height=48;
    const light=halo.getContext("2d")!;
    const gradient=light.createRadialGradient(24,24,0,24,24,24);
    gradient.addColorStop(0,"#fff4cfdd");gradient.addColorStop(.12,"#ffe0a888");gradient.addColorStop(.4,"#e9b74d22");gradient.addColorStop(1,"#d9a95600");
    light.fillStyle=gradient;light.fillRect(0,0,48,48);
    let frame=0,previous=0,lastDraw=0;
    function draw() {
      ctx!.clearRect(0,0,ROOM.width,ROOM.height);
      for(const particle of particles) {
        const p=sparkleAt(particle,clock.current/1000);
        ctx!.globalAlpha=p.alpha;
        const radius=p.size*(particle.flare?6:4.5);
        ctx!.drawImage(halo,p.x-radius,p.y-radius,radius*2,radius*2);
        ctx!.fillStyle=particle.flare?"#fff5d9":"#f6d68f";
        if(particle.flare) {
          const r=p.size*2.8;
          ctx!.beginPath();ctx!.moveTo(p.x,p.y-r*1.4);ctx!.quadraticCurveTo(p.x+.3,p.y-.3,p.x+r,p.y);ctx!.quadraticCurveTo(p.x+.3,p.y+.3,p.x,p.y+r*1.4);ctx!.quadraticCurveTo(p.x-.3,p.y+.3,p.x-r,p.y);ctx!.quadraticCurveTo(p.x-.3,p.y-.3,p.x,p.y-r*1.4);ctx!.fill();
        } else {ctx!.beginPath();ctx!.arc(p.x,p.y,p.size*.62,0,Math.PI*2);ctx!.fill();}
      }
      ctx!.globalAlpha=1;
    }
    function tick(now:number) {
      if(paused||document.hidden||!particles.length){frame=0;previous=0;return;}
      if(previous)clock.current+=Math.min(now-previous,60);previous=now;
      if(now-lastDraw>=1000/30){draw();lastDraw=now;}
      frame=requestAnimationFrame(tick);
    }
    function visibility(){if(document.hidden){cancelAnimationFrame(frame);frame=0;previous=0;}else if(!paused&&!frame&&particles.length)frame=requestAnimationFrame(tick);}
    draw();if(!paused&&particles.length)frame=requestAnimationFrame(tick);
    document.addEventListener("visibilitychange",visibility);
    return()=>{cancelAnimationFrame(frame);document.removeEventListener("visibilitychange",visibility);};
  },[key,paused]);
  return <canvas ref={ref} className="room-golden-sparkles" data-objects={key} aria-hidden="true" />;
}
