import { contactApproach, CONTACT_SCENE, type ContactPoint } from "./model";

type Property="transform"|"opacity";
type Track={node:HTMLElement;properties:Property[];frames:Keyframe[]};
type Snapshot={node:HTMLElement;values:Record<string,string>};

/** The existing landscape remains mounted. A painted foreground approaches its
 * contact marker, on the same compositor clock as the quiet background move. */
export class ContactCamera {
  private backdrop:HTMLElement;
  private labels:HTMLElement[];
  private art:HTMLElement;
  private copy:HTMLElement;
  private back:HTMLElement;
  private snow:HTMLElement;
  private beacon:HTMLElement;
  private snapshots:Snapshot[]=[];
  private animations:Animation[]=[];
  private tracks:Track[]=[];
  private token=0;
  private reduced=false;
  private ready=false;
  private leaving=false;
  private disposed=false;
  private duration=0;
  private lastSize="";
  private origin:ContactPoint;
  private approach:ReturnType<typeof contactApproach>;
  private visibility=()=>this.animations.forEach(animation=>document.hidden?animation.pause():animation.play());

  constructor(private root:HTMLElement,origin:ContactPoint,private arrived:()=>void,private returned:()=>void) {
    const scene=root.closest<HTMLElement>(".landing-scene")!;
    this.backdrop=scene.querySelector<HTMLElement>(":scope > .scene-content .landscape")!;
    this.labels=[...scene.querySelectorAll<HTMLElement>(":scope > .scene-content .scene-introduction,:scope > .scene-content .mountain-navigation,:scope > .scene-content .scene-footer")];
    this.art=root.querySelector<HTMLElement>(".contact-art")!;this.copy=root.querySelector<HTMLElement>(".contact-content")!;
    this.back=root.querySelector<HTMLElement>(".contact-back")!;this.snow=root.querySelector<HTMLElement>(".contact-snow")!;this.beacon=root.querySelector<HTMLElement>(".contact-beacon")!;
    for(const node of [this.backdrop,...this.labels])this.snapshots.push({node,values:Object.fromEntries(["transform","transform-origin","opacity","will-change"].map(property=>[property,node.style.getPropertyValue(property)]))});
    this.origin=origin;this.approach=contactApproach(this.view(),origin);this.measure();
    document.addEventListener("visibilitychange",this.visibility);
  }
  private view(){return {width:this.root.clientWidth,height:this.root.clientHeight};}
  private measure(){
    const view=this.view();this.lastSize=`${view.width}/${view.height}`;
    const marker=this.root.closest(".landing-scene")?.querySelector<HTMLElement>('[data-category="contact"] .peak-marker')?.getBoundingClientRect();
    if(marker?.width)this.origin={x:marker.left+marker.width/2,y:marker.top+marker.height/2};
    const bounds=this.backdrop.parentElement!.getBoundingClientRect();
    this.approach=contactApproach(view,this.origin,{left:bounds.left,top:bounds.top,width:bounds.width,height:bounds.height});
    const {frame,painting}=this.approach;
    Object.assign(this.art.style,{left:`${frame.left}px`,top:`${frame.top}px`,width:`${frame.width}px`,height:`${frame.height}px`,transformOrigin:`${painting.window.x/painting.width*100}% ${painting.window.y/painting.height*100}%`});
    this.backdrop.style.transformOrigin=`${this.origin.x-bounds.left}px ${this.origin.y-bounds.top}px`;
    this.root.dataset.artWidth=String(frame.width);this.root.dataset.artHeight=String(frame.height);
  }
  private stop(){
    ++this.token;
    for(const track of this.tracks){const current=getComputedStyle(track.node);for(const property of track.properties)track.node.style[property]=current[property];track.node.style.willChange="";}
    this.animations.forEach(animation=>animation.cancel());this.animations=[];this.tracks=[];
  }
  private run(tracks:Track[],duration:number,complete:()=>void){
    this.stop();const token=this.token;this.duration=duration;this.tracks=tracks;
    for(const track of tracks)track.node.style.willChange=track.properties.join(",");
    const start=performance.now();this.animations=tracks.map(track=>track.node.animate(track.frames,{duration,easing:"cubic-bezier(.32,0,.18,1)",fill:"both"}));
    const clock=document.timeline.currentTime;if(clock!==null)this.animations.forEach(animation=>animation.startTime=clock);
    if(document.hidden)this.animations.forEach(animation=>animation.pause());
    void Promise.all(this.animations.map(animation=>animation.finished)).then(()=>{
      if(token!==this.token||this.disposed)return;
      for(const track of tracks){const last=track.frames.at(-1)!;for(const property of track.properties)track.node.style[property]=String(last[property]);track.node.style.willChange="";}
      this.animations.forEach(animation=>animation.cancel());this.animations=[];this.tracks=[];
      this.root.dataset.cameraDuration=String(Math.round(performance.now()-start));complete();
    }).catch(()=>undefined);
  }
  enter(reduced:boolean,direct:boolean){
    if(this.disposed||this.leaving)return;this.reduced=reduced;this.ready=true;this.measure();
    const {from,backdrop,window}=this.approach;
    const beaconFrom=`translate3d(${this.origin.x-4}px,${this.origin.y-4}px,0) scale(.75)`,beaconTo=`translate3d(${window.x-4}px,${window.y-4}px,0) scale(1.3)`;
    this.root.dataset.cameraState="APPROACHING_CABIN";
    const tracks:Track[]=[
      {node:this.backdrop,properties:["transform"],frames:[{transform:"none"},{transform:backdrop}]},
      {node:this.art,properties:["transform","opacity"],frames:[{transform:from,opacity:0,offset:0},{transform:"none",opacity:1,offset:1}]},
      {node:this.beacon,properties:["transform","opacity"],frames:[{transform:beaconFrom,opacity:0,offset:0},{opacity:.85,offset:.08},{opacity:0,offset:.64},{transform:beaconTo,opacity:0,offset:1}]},
      ...this.labels.map(node=>({node,properties:["opacity" as const],frames:[{opacity:1,offset:0},{opacity:0,offset:.23},{opacity:0,offset:1}]})),
      {node:this.copy,properties:["opacity","transform"],frames:[{opacity:0,transform:"translateY(6px)",offset:0},{opacity:0,transform:"translateY(6px)",offset:.76},{opacity:1,transform:"none",offset:1}]},
      {node:this.back,properties:["opacity"],frames:[{opacity:1},{opacity:1}]},
      {node:this.snow,properties:["opacity"],frames:[{opacity:0,offset:0},{opacity:0,offset:.14},{opacity:1,offset:1}]},
    ];
    this.run(tracks,direct||reduced?0:CONTACT_SCENE.entryMs,()=>{this.root.dataset.cameraState="AT_CABIN";this.arrived();});
  }
  exit(){
    if(this.leaving||this.disposed)return;this.leaving=true;
    if(!this.ready){this.returned();return;}
    this.stop();this.root.dataset.cameraState="RETURNING_HOME";
    const {from,painting}=this.approach,rect=this.art.getBoundingClientRect(),window={x:rect.left+rect.width*painting.window.x/painting.width,y:rect.top+rect.height*painting.window.y/painting.height},beaconFrom=`translate3d(${window.x-4}px,${window.y-4}px,0) scale(1.3)`,beaconTo=`translate3d(${this.origin.x-4}px,${this.origin.y-4}px,0) scale(.75)`;
    const current=(node:HTMLElement,property:Property)=>getComputedStyle(node)[property];
    const tracks:Track[]=[
      {node:this.backdrop,properties:["transform"],frames:[{transform:current(this.backdrop,"transform")},{transform:"none"}]},
      {node:this.art,properties:["transform","opacity"],frames:[{transform:current(this.art,"transform"),opacity:current(this.art,"opacity")},{transform:from,opacity:0}]},
      ...this.labels.map(node=>({node,properties:["opacity" as const],frames:[{opacity:current(node,"opacity"),offset:0},{opacity:0,offset:.52},{opacity:1,offset:1}]})),
      {node:this.copy,properties:["opacity"],frames:[{opacity:current(this.copy,"opacity"),offset:0},{opacity:0,offset:.18},{opacity:0,offset:1}]},
      {node:this.back,properties:["opacity"],frames:[{opacity:current(this.back,"opacity")},{opacity:0}]},
      {node:this.snow,properties:["opacity"],frames:[{opacity:current(this.snow,"opacity")},{opacity:0}]},
      {node:this.beacon,properties:["transform","opacity"],frames:[{transform:beaconFrom,opacity:0,offset:0},{opacity:.65,offset:.8},{transform:beaconTo,opacity:0,offset:1}]},
    ];
    this.run(tracks,this.reduced?0:CONTACT_SCENE.exitMs,()=>this.returned());
  }
  resize(){
    if(this.disposed)return;
    const view=this.view();if(`${view.width}/${view.height}`===this.lastSize)return;
    const scene=this.root.closest<HTMLElement>(".landing-scene")!,marker=scene.querySelector<HTMLElement>('[data-category="contact"] .peak-marker')?.getBoundingClientRect();
    if(marker)this.origin={x:marker.left+marker.width/2,y:marker.top+marker.height/2};
    if(!this.ready){this.measure();return;}
    const moving=this.animations.length>0;
    const progress=moving?Number(this.animations[0]?.effect?.getComputedTiming().progress??0):1,remaining=Math.max(90,this.duration*(1-progress));
    this.stop();this.measure();
    if(this.leaving){
      this.beacon.style.opacity="0";
      const tracks:Track[]=[{node:this.backdrop,properties:["transform"],frames:[{transform:this.backdrop.style.transform},{transform:"none"}]},{node:this.art,properties:["transform","opacity"],frames:[{transform:this.art.style.transform,opacity:this.art.style.opacity},{transform:this.approach.from,opacity:0}]},...this.labels.map(node=>({node,properties:["opacity" as const],frames:[{opacity:getComputedStyle(node).opacity},{opacity:1}]}))];
      this.copy.style.opacity=this.back.style.opacity=this.snow.style.opacity="0";
      this.run(tracks,this.reduced?0:remaining,()=>this.returned());return;
    }
    if(moving){
      const track:Track[]=[{node:this.backdrop,properties:["transform"],frames:[{transform:this.backdrop.style.transform},{transform:this.approach.backdrop}]},{node:this.art,properties:["transform","opacity"],frames:[{transform:this.art.style.transform,opacity:this.art.style.opacity},{transform:"none",opacity:1}]}];
      this.labels.forEach(label=>label.style.opacity="0");this.beacon.style.opacity="0";
      this.run(track,this.reduced?0:remaining,()=>{this.copy.style.opacity=this.back.style.opacity=this.snow.style.opacity="1";this.copy.style.transform="none";this.root.dataset.cameraState="AT_CABIN";this.arrived();});
    }else {this.backdrop.style.transform=this.approach.backdrop;this.art.style.transform="none";}
  }
  setReduced(value:boolean){this.reduced=value;if(value)this.animations.forEach(animation=>animation.finish());}
  dispose(){
    this.disposed=true;this.stop();document.removeEventListener("visibilitychange",this.visibility);
    for(const {node,values}of this.snapshots)for(const[property,value]of Object.entries(values)){if(value)node.style.setProperty(property,value);else node.style.removeProperty(property);}
  }
}
