export type ContactPoint={x:number;y:number};
export type ContactStage="homepage"|"tracing"|"revealing"|"open"|"returning";
export const POST_TIMING={flight:1100,reveal:1500,arrival:3000,return:950,quiet:380} as const;
export const clamp=(n:number)=>Math.max(0,Math.min(1,n));
export const smooth=(start:number,end:number,value:number)=>{const p=clamp((value-start)/(end-start));return p*p*(3-2*p);};
export const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
/** One small courier crosses the unchanged mountain world. No artwork moves. */
export function courierPoint(progress:number,from:ContactPoint,to:ContactPoint,view:{width:number;height:number}){
  const p=clamp(progress),lift=Math.min(view.height*.24,190),a={x:mix(from.x,to.x,.3),y:Math.min(from.y,to.y)-lift},b={x:mix(from.x,to.x,.75),y:to.y-lift*.4};
  return{x:(1-p)**3*from.x+3*(1-p)**2*p*a.x+3*(1-p)*p*p*b.x+p**3*to.x,y:(1-p)**3*from.y+3*(1-p)**2*p*a.y+3*(1-p)*p*p*b.y+p**3*to.y};
}
export function postFrame(time:number){
  return{stage:(time<POST_TIMING.reveal?"tracing":time<POST_TIMING.arrival?"revealing":"open") as ContactStage,
    home:1-smooth(0,650,time),sky:smooth(350,1150,time),heading:smooth(500,1400,time),map:smooth(650,1450,time),
    drawing:smooth(850,2000,time),panel:smooth(1250,1750,time),contents:smooth(1650,POST_TIMING.arrival,time),
    flight:smooth(0,POST_TIMING.flight,time),courier:1-smooth(1050,1450,time)};
}
