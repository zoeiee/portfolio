import { ROOM_OBJECTS } from "./config.ts";
import type { RoomObjectId } from "./content.ts";

type Point = { x: number; y: number };
type Edge = { a: Point; b: Point; length: number; nx: number; ny: number };
export type Sparkle = Point & { nx: number; ny: number; size: number; phase: number; duration: number; spread: number; flare: boolean };

/** Sample the actual traced silhouettes, including disjoint desk/window shapes.
 * The emitted dust follows each object's perimeter, never a floating circle. */
function perimeter(path: string) {
  const polygons: Point[][] = [];
  let polygon: Point[] = [];
  for (const token of path.matchAll(/([ML])\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)|Z/g)) {
    if (token[0] === "Z") { if (polygon.length > 2) polygons.push(polygon); polygon = []; }
    else { if (token[1] === "M" && polygon.length) polygons.push(polygon); if (token[1] === "M") polygon = []; polygon.push({x:Number(token[2]),y:Number(token[3])}); }
  }
  if (polygon.length > 2) polygons.push(polygon);
  return polygons.flatMap(points => {
    const area = points.reduce((sum,a,i) => { const b=points[(i+1)%points.length]; return sum+a.x*b.y-b.x*a.y; },0);
    return points.map((a,i): Edge => {
      const b=points[(i+1)%points.length], dx=b.x-a.x, dy=b.y-a.y, length=Math.hypot(dx,dy), sign=area>=0?1:-1;
      return {a,b,length,nx:sign*dy/length,ny:-sign*dx/length};
    }).filter(edge=>edge.length>0);
  });
}
const counts: Record<RoomObjectId,number> = {mirror:108,desk:56,bookshelf:100,frame:68,window:96,door:96};
export function objectSparkles(id: RoomObjectId): Sparkle[] {
  const index=ROOM_OBJECTS.findIndex(object=>object.id===id), edges=perimeter(ROOM_OBJECTS[index].path);
  const total=edges.reduce((sum,edge)=>sum+edge.length,0);
  let seed=9137+index*4919;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  return Array.from({length:counts[id]},(_,i)=>{
    let distance=((i+random())/counts[id])*total;
    let edge=edges[edges.length-1];
    for (const candidate of edges) { edge=candidate; if(distance<=edge.length)break; distance-=edge.length; }
    const ratio=distance/edge.length;
    return {x:edge.a.x+(edge.b.x-edge.a.x)*ratio,y:edge.a.y+(edge.b.y-edge.a.y)*ratio,nx:edge.nx,ny:edge.ny,size:.7+random()*1.55,phase:random(),duration:3.2+random()*5.5,spread:4+random()*19,flare:i%9===0};
  });
}
export function sparkleAt(sparkle: Sparkle, seconds: number) {
  const life=(seconds/sparkle.duration+sparkle.phase)%1, bloom=Math.sin(life*Math.PI);
  const outward=3+sparkle.spread*bloom, sideways=Math.sin(seconds*.42+sparkle.phase*19)*4;
  return {x:sparkle.x+sparkle.nx*outward-sparkle.ny*sideways,y:sparkle.y+sparkle.ny*outward+sparkle.nx*sideways-life*6,alpha:.12+.88*Math.pow(bloom,1.6),size:sparkle.size*(.65+.35*bloom)};
}
