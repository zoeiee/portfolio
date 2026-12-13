import { courierPoint, type ContactPoint } from "./model";
/** Only the entry/return courier needs canvas. It becomes empty and idle after
 * arrival; the final constellation uses a handful of CSS opacity animations. */
export function createCourier(canvas:HTMLCanvasElement){
  const ctx=canvas.getContext("2d");let width=1,height=1;
  function resize(){const dpr=Math.min(devicePixelRatio||1,1.5);width=canvas.clientWidth;height=canvas.clientHeight;canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx?.setTransform(dpr,0,0,dpr,0,0);}
  function clear(){ctx?.clearRect(0,0,width,height);}
  function draw(progress:number,alpha:number,from:ContactPoint,to:ContactPoint){
    if(!ctx)return;clear();if(alpha<=0)return;const p=courierPoint(progress,from,to,{width,height}),tail=courierPoint(Math.max(0,progress-.075),from,to,{width,height});
    const line=ctx.createLinearGradient(tail.x,tail.y,p.x,p.y);line.addColorStop(0,"rgba(216,224,223,0)");line.addColorStop(1,`rgba(216,224,223,${alpha*.7})`);ctx.strokeStyle=line;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(tail.x,tail.y);ctx.lineTo(p.x,p.y);ctx.stroke();
    const glow=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,13);glow.addColorStop(0,`rgba(222,224,207,${alpha*.65})`);glow.addColorStop(.22,`rgba(207,215,214,${alpha*.2})`);glow.addColorStop(1,"rgba(207,215,214,0)");ctx.fillStyle=glow;ctx.fillRect(p.x-13,p.y-13,26,26);ctx.fillStyle=`rgba(235,237,225,${alpha})`;ctx.beginPath();ctx.arc(p.x,p.y,1.8,0,Math.PI*2);ctx.fill();
  }
  resize();return{resize,draw,clear};
}
