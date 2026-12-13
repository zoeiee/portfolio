import { POST_TIMING,postFrame,courierPoint,smooth,mix,type ContactPoint,type ContactStage } from "./model";
import { createCourier } from "./atmosphere";

type Snapshot={node:HTMLElement;opacity:string};
/** The constellation and contact coordinates emerge in the existing sky.
 * One clock owns entry and return; it stops entirely at rest. */
export class ContactStory {
  private labels:Snapshot[];private courier:ReturnType<typeof createCourier>;
  private shade:HTMLElement;private heading:HTMLElement;private map:HTMLElement;private panel:HTMLElement;private contents:HTMLElement;
  private paths:SVGPathElement[];private raf=0;private last=0;private time=0;private returnTime=0;
  private reduced=false;private quiet=false;private started=false;private settled=false;private disposed=false;private returning=false;
  private exitVisual={shade:0,heading:0,map:0,panel:0,contents:0,drawing:0};private exitCourier:ContactPoint={x:0,y:0};
  private stage:ContactStage="homepage";private anchor:ContactPoint={x:0,y:0};private homeAlpha=1;private exitHomeAlpha=0;
  private visibility=()=>{this.last=0;this.root.dataset.hidden=document.hidden?"true":"false";cancelAnimationFrame(this.raf);if(!document.hidden&&this.started&&(!this.settled||this.returning)&&!this.disposed)this.raf=requestAnimationFrame(this.tick);};
  constructor(private root:HTMLElement,private origin:ContactPoint,private changed:(stage:ContactStage)=>void,private arrived:()=>void,private returned:()=>void){
    const parent=root.closest(".landing-scene")!;const node=(selector:string)=>root.querySelector<HTMLElement>(selector)!;
    this.shade=node(".post-shade");this.heading=node(".post-introduction");this.map=node(".post-map");this.panel=node(".post-contact-shell");this.contents=node(".post-contact-contents");
    this.paths=[...root.querySelectorAll<SVGPathElement>(".post-draw")];this.courier=createCourier(root.querySelector<HTMLCanvasElement>(".post-courier")!);
    this.labels=[...parent.querySelectorAll<HTMLElement>(":scope > .scene-content .scene-introduction,:scope > .scene-content .mountain-navigation,:scope > .scene-content .scene-footer")].map(node=>({node,opacity:node.style.opacity}));
    this.root.dataset.story="homepage";this.resize();document.addEventListener("visibilitychange",this.visibility);
  }
  resize(){const star=this.root.querySelector<SVGElement>(".post-heart")!.getBoundingClientRect();this.anchor={x:star.x+star.width/2,y:star.y+star.height/2};const marker=this.root.closest(".landing-scene")?.querySelector<HTMLElement>('[data-category="contact"] .peak-marker')?.getBoundingClientRect();if(marker?.width)this.origin={x:marker.left+marker.width/2,y:marker.top+marker.height/2};this.courier.resize();if(this.started)this.paint();}
  private state(value:ContactStage){if(this.stage===value)return;this.stage=value;this.root.dataset.story=value;this.changed(value);}
  private labelsOpacity(alpha:number){this.homeAlpha=alpha;for(const {node}of this.labels)node.style.opacity=String(alpha);}
  start(reduced:boolean,direct:boolean){if(this.disposed||this.returning)return;this.started=true;this.reduced=reduced;this.quiet=reduced||direct;this.time=0;this.last=0;this.resize();this.paint();this.raf=requestAnimationFrame(this.tick);}
  private paint(){
    if(this.returning){const p=smooth(0,this.reduced?240:POST_TIMING.return,this.returnTime);this.state("returning");this.shade.style.opacity=String(this.exitVisual.shade*(1-p));this.heading.style.opacity=String(this.exitVisual.heading*(1-p));this.map.style.opacity=String(this.exitVisual.map*(1-p));this.panel.style.opacity=String(this.exitVisual.panel*(1-smooth(0,.7,p)));this.contents.style.opacity=String(this.exitVisual.contents*(1-smooth(0,.35,p)));this.labelsOpacity(mix(this.exitHomeAlpha,1,smooth(.3,1,p)));this.paths.forEach(path=>path.style.strokeDashoffset=String(1-this.exitVisual.drawing*(1-p)));if(!this.reduced)this.courier.draw(p,Math.sin(p*Math.PI)*.7,this.exitCourier,this.origin);return;}
    const f=postFrame(this.time),quiet=this.quiet?smooth(0,POST_TIMING.quiet,this.time):null;
    this.state(quiet===null?f.stage:quiet>=1?"open":"revealing");this.shade.style.opacity=String(quiet??f.sky);this.heading.style.opacity=String(quiet??f.heading);this.heading.style.transform=`translateY(${8*(1-(quiet??f.heading))}px)`;this.map.style.opacity=String(quiet??f.map);
    this.panel.style.opacity=String(quiet??f.panel);this.panel.style.transform=`translateY(${8*(1-(quiet??f.panel))}px)`;
    this.contents.style.opacity=String(quiet??f.contents);this.paths.forEach(path=>path.style.strokeDashoffset=String(1-(quiet??f.drawing)));this.labelsOpacity(quiet===null?f.home:1-quiet);
    if(!this.quiet)this.courier.draw(f.flight,f.courier,this.origin,this.anchor);
  }
  private tick=(now:number)=>{
    if(this.disposed||document.hidden)return;const dt=this.last?Math.min(80,now-this.last):0;this.last=now;if(this.returning)this.returnTime+=dt;else this.time+=dt;this.paint();
    if(this.returning&&this.returnTime>=(this.reduced?240:POST_TIMING.return)){this.courier.clear();this.returned();return;}
    if(!this.returning&&this.time>=(this.quiet?POST_TIMING.quiet:POST_TIMING.arrival)){this.settled=true;this.state("open");this.courier.clear();this.root.dataset.transitionMs=String(Math.round(this.time));this.arrived();return;}
    this.raf=requestAnimationFrame(this.tick);
  };
  setReduced(value:boolean){this.reduced=value;if(value&&this.started&&!this.settled&&!this.returning){this.quiet=true;this.time=POST_TIMING.quiet;this.courier.clear();this.paint();}}
  exit(){if(this.disposed||this.returning)return;if(!this.started){this.returned();return;}this.resize();const opacity=(node:HTMLElement)=>Number(getComputedStyle(node).opacity),f=postFrame(this.time),q=this.quiet?smooth(0,POST_TIMING.quiet,this.time):null;
    this.exitVisual={shade:opacity(this.shade),heading:opacity(this.heading),map:opacity(this.map),panel:opacity(this.panel),contents:opacity(this.contents),drawing:q??f.drawing};
    this.exitCourier=courierPoint(f.flight,this.origin,this.anchor,{width:this.root.clientWidth,height:this.root.clientHeight});
    this.returning=true;this.exitHomeAlpha=this.homeAlpha;this.returnTime=0;this.last=0;this.state("returning");cancelAnimationFrame(this.raf);this.raf=requestAnimationFrame(this.tick);}
  dispose(){this.disposed=true;cancelAnimationFrame(this.raf);document.removeEventListener("visibilitychange",this.visibility);this.courier.clear();for(const {node,opacity}of this.labels)node.style.opacity=opacity;}
}
