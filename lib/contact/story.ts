import { CONTACT_SCENE, contactFrame, smooth, mix, type ContactPoint, type ContactStage } from "./model";
import { createContactAtmosphere } from "./atmosphere";

type Snapshot={node:HTMLElement;opacity:string;willChange:string};
/** One timestamp clock coordinates all four beats, weather and return. The
 * uploaded image has no transform track, and the homepage never unmounts. */
export class ContactStory {
  private scene:HTMLElement;private copy:HTMLElement;private far:HTMLElement;private near:HTMLElement;private veil:HTMLElement;
  private image:HTMLImageElement;private weather:ReturnType<typeof createContactAtmosphere>;private labels:Snapshot[];
  private raf=0;private last=0;private elapsed=0;private weatherTime=0;private lastPaint=-1000;
  private reduced=false;private short=false;private started=false;private disposed=false;private returning=false;private settled=false;
  private returnTime=0;private returnReveal=0;private returnCopy=0;private returnLabels=1;private lastReveal=0;private lastCopy=0;private lastLabels=1;
  private stage:ContactStage="homepage";private view={width:1,height:1};private window:ContactPoint={x:0,y:0};
  private visibility=()=>{this.last=0;this.root.dataset.hidden=document.hidden?"true":"false";cancelAnimationFrame(this.raf);if(!document.hidden&&this.started&&!this.disposed)this.raf=requestAnimationFrame(this.tick);};
  constructor(private root:HTMLElement,private origin:ContactPoint,private changed:(stage:ContactStage)=>void,private arrived:()=>void,private returned:()=>void){
    const parent=root.closest(".landing-scene")!;
    this.scene=root.querySelector<HTMLElement>(".contact-scene")!;this.copy=root.querySelector<HTMLElement>(".contact-content")!;this.image=root.querySelector<HTMLImageElement>(".contact-original")!;
    this.far=root.querySelector<HTMLElement>(".contact-forest-far")!;this.near=root.querySelector<HTMLElement>(".contact-forest-near")!;this.veil=root.querySelector<HTMLElement>(".contact-snow-veil")!;
    this.weather=createContactAtmosphere(root.querySelector<HTMLCanvasElement>(".contact-weather")!);
    this.labels=[...parent.querySelectorAll<HTMLElement>(":scope > .scene-content .scene-introduction,:scope > .scene-content .mountain-navigation,:scope > .scene-content .scene-footer")].map(node=>({node,opacity:node.style.opacity,willChange:node.style.willChange}));
    this.root.dataset.story="homepage";this.resize();document.addEventListener("visibilitychange",this.visibility);
  }
  resize(){
    this.view={width:this.root.clientWidth,height:this.root.clientHeight};const sceneRect=this.scene.getBoundingClientRect(),stacked=matchMedia("(max-aspect-ratio:3/2) and (max-width:1100px)").matches;
    const width=stacked?sceneRect.width:Math.max(sceneRect.width,sceneRect.height*CONTACT_SCENE.width/CONTACT_SCENE.height),height=width*CONTACT_SCENE.height/CONTACT_SCENE.width;
    const art=this.image.parentElement!;Object.assign(art.style,{width:`${width}px`,height:`${height}px`,top:stacked?"0px":`${(sceneRect.height-height)/2}px`,bottom:"auto"});
    const rect=this.image.getBoundingClientRect();
    this.window={x:rect.left+rect.width*CONTACT_SCENE.window.x/CONTACT_SCENE.width,y:rect.top+rect.height*CONTACT_SCENE.window.y/CONTACT_SCENE.height};
    const marker=this.root.closest(".landing-scene")?.querySelector<HTMLElement>('[data-category="contact"] .peak-marker')?.getBoundingClientRect();if(marker?.width)this.origin={x:marker.left+marker.width/2,y:marker.top+marker.height/2};
    this.weather.resize();if(this.started)this.paint();
  }
  start(reduced:boolean,direct:boolean){if(this.disposed||this.returning)return;this.started=true;this.reduced=reduced;this.short=reduced||direct;this.elapsed=0;this.last=0;this.resize();this.paint();this.raf=requestAnimationFrame(this.tick);}
  private state(stage:ContactStage){if(stage===this.stage)return;this.stage=stage;this.root.dataset.story=stage;this.changed(stage);}
  private mask(progress:number){
    this.lastReveal=progress;
    this.scene.style.opacity=progress>0?"1":"0";
    const edge=110-progress*120;
    this.scene.style.maskImage=progress>=1?"none":`linear-gradient(90deg,transparent ${edge-7}%,#000 ${edge+3}%)`;
  }
  private labelOpacity(value:number){this.lastLabels=value;for(const {node}of this.labels)node.style.opacity=String(value);}
  private paint(){
    const t=this.elapsed,frame=contactFrame(t,this.origin,this.window,this.view);
    if(this.returning){
      const p=smooth(0,this.reduced?220:CONTACT_SCENE.timing.return,this.returnTime);
      this.state("returning");this.mask(this.returnReveal*(1-p));this.copy.style.opacity=String(this.returnCopy*(1-smooth(0,.35,p)));this.labelOpacity(mix(this.returnLabels,1,smooth(.35,1,p)));
      this.far.style.opacity="0";this.near.style.opacity=String(Math.sin(p*Math.PI)*.85);this.near.style.transform=`translate3d(${mix(this.view.width*.95,-this.view.width*1.65,p)}px,0,0)`;
      this.veil.style.opacity=String(Math.sin(p*Math.PI)*.5);this.veil.style.transform=`translate3d(${mix(this.view.width,-this.view.width*.2,p)}px,0,0)`;
      this.weather.draw(this.weatherTime,1-p,{point:{x:mix(this.window.x,this.origin.x,p),y:mix(this.window.y,this.origin.y,p)},warm:1,alpha:Math.sin(p*Math.PI)*.7,trail:0},this.origin,1200);return;
    }
    if(this.short){
      const p=smooth(0,this.reduced?650:340,t);this.scene.style.maskImage="none";this.scene.style.opacity=String(p);this.lastReveal=p;
      this.labelOpacity(1-p);this.lastCopy=smooth(.3,1,p);this.copy.style.opacity=String(this.lastCopy);this.far.style.opacity=this.near.style.opacity=this.veil.style.opacity="0";
      this.state(p>=1?"open":"reveal");this.weather.draw(this.weatherTime,this.reduced?.55:p,null,this.origin,1200);return;
    }
    this.state(frame.stage);this.mask(frame.reveal);this.labelOpacity(frame.labels);this.lastCopy=frame.copy;this.copy.style.opacity=String(frame.copy);
    this.far.style.opacity=String(frame.far*.72);this.far.style.transform=`translate3d(${frame.farX}px,0,0)`;
    this.near.style.opacity=String(frame.near);this.near.style.transform=`translate3d(${frame.nearX}px,0,0)`;
    this.veil.style.opacity=String(frame.reveal>0&&frame.reveal<1?Math.sin(frame.reveal*Math.PI)*.6:0);this.veil.style.transform=`translate3d(${(1-frame.reveal)*this.view.width}px,0,0)`;
    if(this.elapsed-this.lastPaint>32||frame.stage!=="open"){this.weather.draw(this.weatherTime,frame.snow,frame.star,this.origin,t);this.lastPaint=t;}
  }
  private tick=(now:number)=>{
    if(this.disposed||document.hidden)return;const dt=this.last?Math.min(60,now-this.last):0;this.last=now;
    if(!this.reduced)this.weatherTime+=dt;
    if(this.returning)this.returnTime+=dt;else if(!this.settled)this.elapsed+=dt;
    if(!this.settled||this.returning)this.paint();else if(!this.reduced&&now-this.lastPaint>32){this.weather.draw(this.weatherTime,1,null,this.origin,4500);this.lastPaint=now;}
    const duration=this.short?(this.reduced?650:340):CONTACT_SCENE.timing.arrival;
    if(!this.returning&&!this.settled&&this.elapsed>=duration){this.settled=true;this.state("open");this.root.dataset.transitionMs=String(Math.round(this.elapsed));this.arrived();}
    if(this.returning&&this.returnTime>=(this.reduced?220:CONTACT_SCENE.timing.return)){this.returned();return;}
    this.raf=requestAnimationFrame(this.tick);
  };
  setReduced(value:boolean){this.reduced=value;if(value&&this.started&&!this.settled&&!this.returning){this.short=true;this.elapsed=650;this.paint();}else if(value&&this.settled)this.weather.draw(this.weatherTime,.55,null,this.origin,4500);}
  exit(){if(this.disposed||this.returning)return;if(!this.started){this.returned();return;}this.resize();this.returning=true;this.returnReveal=this.lastReveal;this.returnCopy=this.lastCopy;this.returnLabels=this.lastLabels;this.returnTime=0;this.last=0;this.state("returning");}
  dispose(){this.disposed=true;cancelAnimationFrame(this.raf);document.removeEventListener("visibilitychange",this.visibility);this.weather.clear();for(const s of this.labels){s.node.style.opacity=s.opacity;s.node.style.willChange=s.willChange;}}
}
