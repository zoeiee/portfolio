import { contactSeed } from "./model";

type Flake={x:number;y:number;speed:number;drift:number;radius:number;alpha:number;phase:number};
/** One local clock for the two quiet environmental effects; no React frame work. */
export function createContactAtmosphere(snow:HTMLCanvasElement,smoke:HTMLCanvasElement,root:HTMLElement) {
  const sky=snow.getContext("2d"),air=smoke.getContext("2d");
  if(!sky||!air)return {setPaused:(value:boolean)=>{void value;},dispose:()=>{}};
  let width=1,height=1,elapsed=0,last=0,paintedAt=0,frame=0,paused=true,disposed=false;
  const flakes:Flake[]=Array.from({length:96},(_,i)=>({x:contactSeed(i+1),y:contactSeed(i+213),speed:9+contactSeed(i+503)*24,drift:-3+contactSeed(i+87)*7,radius:.35+contactSeed(i+91)**3*1.35,alpha:.12+contactSeed(i+700)*.35,phase:contactSeed(i+889)*Math.PI*2}));
  const brush=document.createElement("canvas");brush.width=brush.height=96;
  const pigment=brush.getContext("2d")!;
  const haze=pigment.createRadialGradient(48,48,2,48,48,47);
  haze.addColorStop(0,"rgba(183,192,211,.47)");haze.addColorStop(.32,"rgba(173,184,205,.28)");haze.addColorStop(1,"rgba(173,184,205,0)");
  pigment.fillStyle=haze;pigment.fillRect(0,0,96,96);
  function size(){
    const dpr=Math.min(devicePixelRatio||1,1.5);
    width=Math.max(1,snow.clientWidth);height=Math.max(1,snow.clientHeight);
    snow.width=Math.round(width*dpr);snow.height=Math.round(height*dpr);sky!.setTransform(dpr,0,0,dpr,0,0);
    smoke.width=Math.max(1,Math.round(smoke.clientWidth*dpr));smoke.height=Math.max(1,Math.round(smoke.clientHeight*dpr));
    air!.setTransform(smoke.width/400,0,0,smoke.height/390,0,0);
    draw();
  }
  function draw(){
    const t=elapsed/1000;sky!.clearRect(0,0,width,height);
    const count=width<700?43:Math.min(96,Math.round(width/17));
    sky!.fillStyle="#dce2ec";
    for(const flake of flakes.slice(0,count)){
      const x=((flake.x*width+flake.drift*t+Math.sin(t*.13+flake.phase)*9)%(width+48)+width+48)%(width+48)-24;
      const y=(flake.y*(height+48)+t*flake.speed)%(height+48)-24,r=flake.radius;
      sky!.globalAlpha=flake.alpha;sky!.beginPath();sky!.moveTo(x-r*.8,y);sky!.lineTo(x+r*.15,y-r);sky!.lineTo(x+r,y+r*.15);sky!.lineTo(x-r*.1,y+r*.8);sky!.closePath();sky!.fill();
    }
    sky!.globalAlpha=1;air!.clearRect(0,0,400,390);
    for(let i=0;i<22;i++){
      const life=14+contactSeed(i+910)*11,p=((t+contactSeed(i+44)*life)%life)/life;
      const x=150+Math.sin(p*2.6+i)*9+p*(18+contactSeed(i+88)*35),y=316-p*310;
      const radius=5+p*(24+contactSeed(i+32)*20);
      air!.globalAlpha=Math.sin(p*Math.PI)**1.3*.13;
      air!.drawImage(brush,x-radius,y-radius*.95,radius*2,radius*1.9);
    }
    air!.globalAlpha=1;
  }
  function tick(now:number){
    if(disposed||paused||document.hidden)return;
    if(last)elapsed+=Math.min(now-last,100);last=now;
    if(now-paintedAt>=1000/30-1){draw();paintedAt=now;}
    frame=requestAnimationFrame(tick);
  }
  function schedule(){cancelAnimationFrame(frame);last=0;if(!paused&&!document.hidden&&!disposed)frame=requestAnimationFrame(tick);else draw();}
  const observer=new ResizeObserver(size);observer.observe(snow);observer.observe(smoke);
  const visibility=()=>schedule();document.addEventListener("visibilitychange",visibility);size();
  return {
    setPaused(value:boolean){if(value===paused)return;paused=value;schedule();},
    dispose(){disposed=true;cancelAnimationFrame(frame);observer.disconnect();document.removeEventListener("visibilitychange",visibility);root.removeAttribute("data-atmosphere");},
  };
}
