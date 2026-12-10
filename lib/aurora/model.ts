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

export type AuroraComposition = { fadeStart: number; fadeEnd: number; aspect: number };

/** The primary light stays in the top quarter. It dissolves completely before
 * the actual title begins, including short landscape viewports. */
export function upperSkyComposition(width: number, height: number, titleTop = .335): AuroraComposition {
  const fadeEnd = Math.max(.04, Math.min(.285, titleTop - .045));
  const fadeStart = Math.max(0, Math.min(.225, fadeEnd - .06));
  return { fadeStart, fadeEnd, aspect: width / Math.max(1, height) };
}
