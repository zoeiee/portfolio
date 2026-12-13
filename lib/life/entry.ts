import type {Point} from "../scene-config";
type Track={node:HTMLElement;frames:Keyframe[];properties:("transform"|"opacity")[]};
/** A short star-to-camera-roll entrance over the still-mounted homepage. */
export class LifeEntry{
  private hero:HTMLElement;private gallery:HTMLElement;private shade:HTMLElement;private star:HTMLElement;private tools:HTMLElement;
  private labels:{node:HTMLElement;opacity:string}[];private tracks:Track[]=[];private animations:Animation[]=[];private token=0;private ready=false;private leaving=false;private disposed=false;private reduced=false;
  private visibility=()=>this.animations.forEach(a=>document.hidden?a.pause():a.play());
  constructor(private root:HTMLElement,private origin:Point,private arrived:()=>void,private returned:()=>void){
    const node=(s:string)=>root.querySelector<HTMLElement>(s)!;this.hero=node('.life-introduction');this.gallery=node('.life-gallery');this.shade=node('.life-atmosphere');this.star=node('.life-entry-star');this.tools=node('.life-tools');
    this.labels=[...root.closest('.landing-scene')!.querySelectorAll<HTMLElement>(':scope > .scene-content .scene-introduction,:scope > .scene-content .mountain-navigation,:scope > .scene-content .scene-footer')].map(node=>({node,opacity:node.style.opacity}));document.addEventListener('visibilitychange',this.visibility);
  }
  private stop(){this.token++;for(const t of this.tracks){const s=getComputedStyle(t.node);for(const p of t.properties)t.node.style[p]=s[p];t.node.style.willChange='';}this.animations.forEach(a=>a.cancel());this.animations=[];this.tracks=[];}
  private run(tracks:Track[],duration:number,done:()=>void){this.stop();const token=this.token;this.tracks=tracks;for(const t of tracks)t.node.style.willChange=t.properties.join(',');this.animations=tracks.map(t=>t.node.animate(t.frames,{duration,easing:'cubic-bezier(.25,.7,.2,1)',fill:'both'}));const clock=document.timeline.currentTime;if(clock!==null)this.animations.forEach(a=>a.startTime=clock);if(document.hidden)this.visibility();void Promise.all(this.animations.map(a=>a.finished)).then(()=>{if(this.disposed||token!==this.token)return;for(const t of tracks){const end=t.frames.at(-1)!;for(const p of t.properties)t.node.style[p]=String(end[p]);t.node.style.willChange='';}this.animations.forEach(a=>a.cancel());this.animations=[];this.tracks=[];done();}).catch(()=>{});}
  enter(reduced:boolean,direct:boolean){if(this.disposed||this.leaving)return;this.ready=true;this.reduced=reduced;const r=this.root.querySelector('.life-title-star')!.getBoundingClientRect(),end={x:r.x+r.width/2,y:r.y+r.height/2},start=`translate3d(${this.origin.x}px,${this.origin.y}px,0)`,target=`translate3d(${end.x}px,${end.y}px,0)`;
    this.run([
      {node:this.shade,properties:['opacity'],frames:[{opacity:0},{opacity:1}]},
      ...this.labels.map(({node})=>({node,properties:['opacity' as const],frames:[{opacity:1,offset:0},{opacity:0,offset:.4},{opacity:0,offset:1}]})),
      {node:this.hero,properties:['opacity','transform'],frames:[{opacity:0,transform:'translateY(12px)',offset:0},{opacity:0,transform:'translateY(12px)',offset:.18},{opacity:1,transform:'none',offset:1}]},
      {node:this.gallery,properties:['opacity','transform'],frames:[{opacity:0,transform:'translateY(18px)',offset:0},{opacity:0,transform:'translateY(18px)',offset:.35},{opacity:1,transform:'none',offset:1}]},
      {node:this.tools,properties:['opacity'],frames:[{opacity:0},{opacity:1}]},
      {node:this.star,properties:['opacity','transform'],frames:[{opacity:0,transform:start,offset:0},{opacity:reduced||direct?0:.85,transform:`translate3d(${(this.origin.x+end.x)/2}px,${Math.min(this.origin.y,end.y)-55}px,0)`,offset:.42},{opacity:0,transform:target,offset:1}]},
    ],reduced||direct?180:1550,this.arrived);
  }
  exit(){if(this.disposed||this.leaving)return;this.leaving=true;if(!this.ready){this.returned();return;}this.stop();const opacity=(n:HTMLElement)=>getComputedStyle(n).opacity;
    this.run([{node:this.shade,properties:['opacity'],frames:[{opacity:opacity(this.shade)},{opacity:0}]},{node:this.hero,properties:['opacity'],frames:[{opacity:opacity(this.hero)},{opacity:0}]},{node:this.gallery,properties:['opacity'],frames:[{opacity:opacity(this.gallery)},{opacity:0}]},{node:this.tools,properties:['opacity'],frames:[{opacity:opacity(this.tools)},{opacity:0}]},{node:this.star,properties:['opacity'],frames:[{opacity:opacity(this.star)},{opacity:0}]},...this.labels.map(({node})=>({node,properties:['opacity' as const],frames:[{opacity:opacity(node)},{opacity:1}]}))],this.reduced?140:650,this.returned);
  }
  setReduced(value:boolean){this.reduced=value;if(value)this.animations.forEach(a=>a.finish());}
  resize(){this.animations.forEach(a=>a.finish());}
  dispose(){this.disposed=true;this.stop();document.removeEventListener('visibilitychange',this.visibility);for(const {node,opacity}of this.labels)node.style.opacity=opacity;}
}
