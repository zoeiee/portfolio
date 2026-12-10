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
