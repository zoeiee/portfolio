import { contactSeed, starPath, type ContactPoint } from "./model";

type Star={point:ContactPoint;warm:number;alpha:number;trail:number};
/** A transparent 2D layer on the story's one clock. No independent animation,
 * WebGL, React frame updates, or alteration of the source painting. */
export function createContactAtmosphere(canvas:HTMLCanvasElement) {
  const ctx=canvas.getContext("2d");let width=1,height=1;
  const flakes=Array.from({length:78},(_,i)=>({x:contactSeed(i+1),y:contactSeed(i+213),speed:10+contactSeed(i+503)*27,drift:-5+contactSeed(i+87)*9,r:.35+contactSeed(i+91)**3*1.25,alpha:.14+contactSeed(i+700)*.35,phase:contactSeed(i+889)*Math.PI*2}));
  function resize(){const dpr=Math.min(devicePixelRatio||1,1.5);width=canvas.clientWidth;height=canvas.clientHeight;canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx?.setTransform(dpr,0,0,dpr,0,0);}
  function draw(time:number,snow:number,star:Star|null,origin:ContactPoint,storyTime:number){
    if(!ctx)return;ctx.clearRect(0,0,width,height);const t=time/1000;
    for(const f of flakes.slice(0,width<700?38:Math.min(78,Math.round(width/20)))){
      const x=((f.x*width+f.drift*t+Math.sin(t*.13+f.phase)*8)%(width+40)+width+40)%(width+40)-20,y=(f.y*(height+40)+t*f.speed)%(height+40)-20;
      ctx.globalAlpha=f.alpha*snow;ctx.fillStyle="#cddcf0";ctx.beginPath();ctx.moveTo(x-f.r*.8,y);ctx.lineTo(x+f.r*.1,y-f.r);ctx.lineTo(x+f.r,y+f.r*.15);ctx.lineTo(x-f.r*.1,y+f.r*.8);ctx.closePath();ctx.fill();
    }
    if(star&&star.alpha>0){
      const {point:p,warm,alpha,trail}=star,color=`${Math.round(219+warm*22)},${Math.round(231-warm*39)},${Math.round(246-warm*125)}`;
      if(trail>0){const previous=starPath(Math.max(0,storyTime-125),origin,{width,height}),gradient=ctx.createLinearGradient(previous.x,previous.y,p.x,p.y);gradient.addColorStop(0,`rgba(${color},0)`);gradient.addColorStop(1,`rgba(${color},${alpha*trail*.65})`);ctx.globalAlpha=1;ctx.strokeStyle=gradient;ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(previous.x,previous.y);ctx.lineTo(p.x,p.y);ctx.stroke();}
      const light=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,12);light.addColorStop(0,`rgba(${color},${alpha*.65})`);light.addColorStop(.24,`rgba(${color},${alpha*.2})`);light.addColorStop(1,`rgba(${color},0)`);ctx.globalAlpha=1;ctx.fillStyle=light;ctx.fillRect(p.x-12,p.y-12,24,24);ctx.fillStyle=`rgba(${color},${alpha})`;ctx.beginPath();ctx.arc(p.x,p.y,1.6+warm*.3,0,Math.PI*2);ctx.fill();
    }
    ctx.globalAlpha=1;
  }
  resize();return{resize,draw,clear:()=>ctx?.clearRect(0,0,width,height)};
}
