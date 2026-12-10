import { getSceneGeometry, ridgeYAt } from "../scene-math.ts";

/** One visible-time clock survives homepage/world view changes. */
export class AuroraClock {
  seconds=18;
  private previous:number|null=null;
  advance(now:number,running:boolean) {
    if(running&&this.previous!==null)this.seconds+=Math.max(0,now-this.previous)/1000;
    this.previous=running?now:null;
    return this.seconds;
  }
}

export function auroraSize(width:number,height:number,quality=1) {
  const scale=Math.min(1,Math.sqrt(780_000/Math.max(1,width*height)))*Math.max(.5,Math.min(1,quality));
  return {width:Math.max(1,Math.round(width*scale)),height:Math.max(1,Math.round(height*scale))};
}

export type AuroraPool = { x: number; base: number; width: number; height: number };
export type AuroraComposition = { pools: readonly AuroraPool[]; clear: number };

/** Distant lights rise only a little above the existing mountain/cloud horizon.
 * The title's actual lower edge defines a completely unlit part of the sky. */
export function horizonComposition(width: number, height: number, titleBottom = .51): AuroraComposition {
  const geometry = getSceneGeometry(width, height);
  const clear = Math.max(0, Math.min(1, titleBottom + .045));
  const portrait = width / height < .8;
  const pools = [
    { x: .225, width: portrait ? .12 : .082, height: portrait ? .18 : .245, cap: .76 },
    { x: .415, width: portrait ? .09 : .067, height: portrait ? .13 : .17, cap: .80 },
    { x: .855, width: portrait ? .12 : .09, height: portrait ? .14 : .18, cap: .79 },
  ].map(pool => {
    const base = Math.min(pool.cap, ridgeYAt(pool.x * width, geometry.ridge) / height - .012);
    return { x: pool.x, base, width: pool.width, height: Math.max(.04, Math.min(pool.height, base - clear + .035)) };
  });
  return { pools, clear };
}
