import { fracturePolygons } from "../math.ts";
import type { Point } from "../../scene-config.ts";

export const ENTRY = { duration:2800, impact:640, cracks:650, peelStart:980, peelSpan:1480, stagger:32, cameraStart:1450, cameraEnd:2800 } as const;
export const clamp01=(v:number)=>Math.max(0,Math.min(1,v));
export const smooth=(v:number)=>{const p=clamp01(v);return p*p*(3-2*p);};
export const glide=(v:number)=>{const p=clamp01(v);return p*p*p*(p*(p*6-15)+10);};
export const interval=(time:number,start:number,length:number)=>clamp01((time-start)/length);

export type Fracture={ ray:Point[]; points:Point[]; axis:Point; reach:number; delay:number };
export function createFractures(width:number,height:number,impact:Point):Fracture[]{
  const origin={x:impact.x/width,y:impact.y/height};
  const base=fracturePolygons(origin);
  // Shared deterministic, irregular edges are constructed once. The same
  // coordinates drive the growing cracks and the boundaries of both sheets.
  const rays=base.map((piece,index)=>{
    const ray:Point[]=[];
    for(let segment=0;segment<piece.ray.length-1;segment++){
      const a=piece.ray[segment],b=piece.ray[segment+1];
      for(let j=0;j<4;j++){
        const t=j/4,noise=j?Math.sin((index+1)*71+segment*19+j*8)*2.4:0;
        ray.push({x:(a.x+(b.x-a.x)*t)*width+noise,y:(a.y+(b.y-a.y)*t)*height-noise*.6});
      }
    }
    const end=piece.ray.at(-1)!;ray.push({x:end.x*width,y:end.y*height});return ray;
  });
  return rays.map((ray,index)=>{
    const next=rays[(index+1)%rays.length];
    const points=[...ray,...next.slice(1).reverse()];
    const edge=ray.at(-1)!,other=next.at(-1)!;
    const dx=(edge.x+other.x)/2-impact.x,dy=(edge.y+other.y)/2-impact.y,length=Math.hypot(dx,dy);
    const axis={x:dx/length,y:dy/length};
    const reach=Math.max(...points.map(p=>(p.x-impact.x)*axis.x+(p.y-impact.y)*axis.y));
    return {ray,points,axis,reach,delay:ENTRY.peelStart+index*ENTRY.stagger};
  });
}

export function entryFrame(time:number,width:number,height:number,impact:Point){
  const camera=glide(interval(time,ENTRY.cameraStart,ENTRY.cameraEnd-ENTRY.cameraStart));
  const distance=Math.max(height,width*.65)*1.1;
  // The room is a distant plane; the near canvas carries the stronger
  // parallax. This keeps its established framing intact during the dolly.
  const z=distance*(1-camera*.38),depth=distance*12;
  const roomScale=(distance*.62+depth)/(z+depth);
  const ix=impact.x-width/2,iy=impact.y-height/2;
  const roomX=camera===1?0:ix*(1-camera)*distance/(z+depth),roomY=camera===1?0:iy*(1-camera)*distance/(z+depth);
  const flight=clamp01(time/ENTRY.impact),p=Math.expm1(flight*.9)/Math.expm1(.9);
  const start={x:Math.min(width*.94,impact.x+width*.37),y:Math.max(height*.04,impact.y-height*.63)};
  const control={x:start.x+(impact.x-start.x)*.38,y:start.y+(impact.y-start.y)*.26};
  const meteor={x:(1-p)*(1-p)*start.x+2*(1-p)*p*control.x+p*p*impact.x,y:(1-p)*(1-p)*start.y+2*(1-p)*p*control.y+p*p*impact.y};
  const tangent={x:2*(1-p)*(control.x-start.x)+2*p*(impact.x-control.x),y:2*(1-p)*(control.y-start.y)+2*p*(impact.y-control.y)};
  const opening=smooth(interval(time,ENTRY.peelStart,1150));
  return {time,camera,distance,z,roomScale,roomX,roomY,meteor,tangent,
    sourceMix:smooth(interval(time,450,190)),titles:1-smooth(interval(time,180,380)),
    impact:smooth(interval(time,ENTRY.impact,110))*(1-smooth(interval(time,ENTRY.impact+160,360))),
    light:opening*(1-smooth(interval(time,2280,520))),
    crackFade:1-smooth(interval(time,ENTRY.peelStart+30,230)),
    stage:time<ENTRY.impact?"meteor":time<ENTRY.peelStart?"fracture":time<ENTRY.cameraStart?"peeling":time<ENTRY.duration?"gliding":"arrived",
  };
}

export type EntryFrame=ReturnType<typeof entryFrame>;

function cross(a:Point,b:Point,c:Point){return (b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);}
export function triangulate(points:Point[]):[Point,Point,Point][]{
  const area=points.reduce((sum,p,i)=>{const q=points[(i+1)%points.length];return sum+p.x*q.y-q.x*p.y;},0);
  const sign=area>=0?1:-1,ids=points.map((_,i)=>i),triangles:[Point,Point,Point][]=[];
  let guard=points.length*points.length;
  while(ids.length>3&&guard-->0){
    let cut=false;
    for(let i=0;i<ids.length;i++){
      const a=points[ids[(i+ids.length-1)%ids.length]],b=points[ids[i]],c=points[ids[(i+1)%ids.length]];
      if(cross(a,b,c)*sign<=.00001)continue;
      const inside=ids.some(id=>{const p=points[id];if(p===a||p===b||p===c)return false;return cross(a,b,p)*sign>=-.00001&&cross(b,c,p)*sign>=-.00001&&cross(c,a,p)*sign>=-.00001;});
      if(inside)continue;triangles.push([a,b,c]);ids.splice(i,1);cut=true;break;
    }
    if(!cut)break;
  }
  if(ids.length===3)triangles.push([points[ids[0]],points[ids[1]],points[ids[2]]]);
  return triangles;
}

export function createSheetMesh(fractures:Fracture[],width:number,height:number,subdivisions=8){
  const vertices:number[]=[];
  for(const piece of fractures)for(const [a,b,c] of triangulate(piece.points)){
    const point=(i:number,j:number)=>({x:a.x+(b.x-a.x)*i/subdivisions+(c.x-a.x)*j/subdivisions,y:a.y+(b.y-a.y)*i/subdivisions+(c.y-a.y)*j/subdivisions});
    const push=(p:Point)=>vertices.push(p.x/width,p.y/height,piece.axis.x,-piece.axis.y,piece.reach,piece.delay);
    for(let i=0;i<subdivisions;i++)for(let j=0;j<subdivisions-i;j++){
      push(point(i,j));push(point(i+1,j));push(point(i,j+1));
      if(i+j<subdivisions-1){push(point(i+1,j));push(point(i+1,j+1));push(point(i,j+1));}
    }
  }
  return new Float32Array(vertices);
}
