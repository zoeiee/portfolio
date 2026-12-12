import { syncSkyMotion } from "../scene-motion";
import { cameraFlight, cameraPose, portalClip, poseTransform, SECTION, surfaceDepthScale, type Chamber, type Pose, type View, type WorksRoute, SURFACE_PANORAMA, surfacePanoramaRect } from "./model";

type Track = { node:HTMLElement; frames:Keyframe[]; properties:("transform"|"clipPath"|"opacity")[] };
const poseOf=(node:HTMLElement):Pose=>{const matrix=new DOMMatrix(getComputedStyle(node).transform);return {x:matrix.e,y:matrix.f,scale:matrix.a};};

/** A single compositor timeline owns the surface, cave entrances and return.
 * No requestAnimationFrame rendering loop and no per-frame React updates. */
export class WorldCamera {
  private animations:Animation[]=[];
  private tracks:Track[]=[];
  private generation=0;
  private titles:HTMLElement[]=[];
  private home:Pose={x:0,y:0,scale:1};
  private view:View={width:1,height:1};
  private mapScale=1;
  private surfaceDepth=1;
  private measured="";
  private surfacePlane:HTMLElement;
  private duration=0;
  private visibility=()=>this.animations.forEach(animation=>document.hidden?animation.pause():animation.play());

  constructor(private root:HTMLElement,private viewport:HTMLElement,private camera:HTMLElement,private surface:HTMLElement,private chambers:readonly Chamber[]) {
    this.surfacePlane=root.querySelector<HTMLElement>(".surface-parallax")!;
    document.addEventListener("visibilitychange",this.visibility);
  }
  configure(view:View,home:Pose,mapScale:number,showTitles:boolean) {
    this.view=view;this.home=home;this.mapScale=mapScale;
    this.surfaceDepth=surfaceDepthScale(home,mapScale);
    const key=[view.width,view.height,home.x,home.y,home.scale].join("/");
    if(key===this.measured)return;
    this.measured=key;
    const titleOpacity=this.titles[0]?getComputedStyle(this.titles[0]).opacity:showTitles?"1":"0";
    const scene=this.root.closest<HTMLElement>(".landing-scene")!;
    const source=scene.querySelector<HTMLElement>(":scope > .scene-content")!;
    const copy=source.cloneNode(true) as HTMLElement;
    copy.classList.add("world-home-content");copy.style.opacity="1";copy.style.transition="none";
    copy.inert=true;copy.setAttribute("aria-hidden","true");
    copy.querySelectorAll("[id]").forEach(node=>node.removeAttribute("id"));
    // Freeze runtime geometry; keep appearance inherited from the homepage so
    // the surface never retains a separately copied or stale theme.
    for(const property of scene.style)if(property.startsWith("--"))copy.style.setProperty(property,scene.style.getPropertyValue(property));
    const size=source.getBoundingClientRect();
    // Extend the original atmospheric layers outside the old viewport. Their
    // original gradient dimensions/texture origin stay fixed, avoiding a
    // rectangular screenshot edge when the camera sees more of the world.
    for(const [selector,paint,end]of [[".sky-foundation","--surface-sky-paint","--surface-sky-end"],[".cloud-atmosphere","--surface-haze-paint","--surface-haze-end"],[".landscape-shade","--surface-shadow-paint","--surface-shadow-end"]]){
      const layer=copy.querySelector<HTMLElement>(selector)!;
      // Preserve the original paint tile and alpha stops exactly. The second
      // layer continues only its final colour below the original viewport.
      Object.assign(layer.style,{left:"-3000px",right:"-3000px",bottom:"-3000px",
        backgroundImage:`var(${paint}),linear-gradient(transparent ${size.height}px,var(${end}) ${size.height}px)`,
        backgroundSize:`${size.width}px ${size.height}px,100% 100%`,backgroundPosition:"3000px 0px,0px 0px",backgroundRepeat:"repeat-x,no-repeat"});
    }
    const sky=copy.querySelector<HTMLElement>(".photographic-stars")!,skyPaint=copy.querySelector<HTMLElement>(".painted-sky-motion")!;
    Object.assign(sky.style,{left:"-3000px",right:"-3000px",clipPath:"none"});
    const textureWidth=Math.max(size.width+80,innerHeight*2.2);
    Object.assign(skyPaint.style,{backgroundSize:`${textureWidth}px auto`,backgroundPosition:`${3000+(size.width+80-textureWidth)*.52}px 0px`,backgroundRepeat:"repeat-x"});
    const photograph=copy.querySelector<HTMLElement>(".mountain-photograph")!;
    Object.assign(photograph.style,{visibility:"hidden",maskImage:"linear-gradient(to bottom,transparent 0%,transparent 25%,#000 43%,#000 100%)"});
    // An actual panoramic outpaint fills the extra world coordinates. The
    // unchanged original is copied losslessly into its centre; one paint layer
    // prevents a compositing seam. The original DOM rectangle stays registered.
    // Keep the decoded panorama when measurements change during a flight.
    // Replacing it with a fresh img can expose an undecoded surface for a frame.
    const panorama=this.surface.querySelector<HTMLImageElement>(".surface-panorama")??document.createElement("img");
    if(panorama.getAttribute("src")!==SURFACE_PANORAMA)panorama.src=SURFACE_PANORAMA;
    panorama.alt="";panorama.className="surface-panorama";
    const photoStyle=getComputedStyle(source.querySelector<HTMLElement>(".mountain-photograph")!);
    const box=surfacePanoramaRect({left:parseFloat(photoStyle.left),top:parseFloat(photoStyle.top),width:parseFloat(photoStyle.width),height:parseFloat(photoStyle.height)});
    Object.assign(panorama.style,{width:`${box.width}px`,height:`${box.height}px`,left:`${box.left}px`,top:`${box.top}px`,zIndex:"5",maskImage:"linear-gradient(to bottom,transparent 0%,transparent 25%,#000 43%,#000 100%)"});
    photograph.before(panorama);
    const vignette=copy.querySelector<HTMLElement>(".scene-vignette")!;
    Object.assign(vignette.style,{left:"-3000px",right:"-3000px",bottom:"-3000px",maskImage:"none"});
    vignette.style.setProperty("--surface-vignette-size",`${size.width*Math.SQRT1_2}px ${size.height*.63*Math.SQRT2}px`);
    vignette.style.setProperty("--surface-vignette-origin",`${3000+size.width*.5}px ${size.height*.37}px`);
    Object.assign(this.surface.style,{left:`${-home.x/home.scale}px`,top:`${-home.y/home.scale}px`,width:`${size.width}px`,height:`${size.height}px`,transform:`scale(${1/home.scale})`});
    this.surface.replaceChildren(copy);syncSkyMotion(source,copy);
    // Reuse the frozen original star frame as well as the exact photo/layers.
    const stars=scene.querySelector<HTMLCanvasElement>(":scope > .starfield-canvas");
    if(stars){const snapshot=document.createElement("canvas");snapshot.width=stars.width;snapshot.height=stars.height;snapshot.className="world-star-snapshot";snapshot.getContext("2d")?.drawImage(stars,0,0);this.surface.append(snapshot);}
    this.titles=[...copy.querySelectorAll<HTMLElement>(".scene-introduction,.mountain-navigation,.scene-footer")];
    this.titles.forEach(title=>title.style.opacity=showTitles?titleOpacity:"0");
  }
  private scroll(){return {x:this.viewport.scrollLeft,y:this.viewport.scrollTop};}
  private homePose():Pose {const pan=this.scroll();return {...this.home,x:this.home.x+pan.x,y:this.home.y+pan.y};}
  private portal(chamber:Chamber){return this.root.querySelector<HTMLElement>(`[data-portal="${chamber.project.id}"]`);}
  private stop() {
    ++this.generation;
    // Freeze before cancelling so reversal starts at the actual displayed frame.
    for(const track of this.tracks){const style=getComputedStyle(track.node);for(const property of track.properties)track.node.style[property]=style[property];track.node.style.willChange="";}
    this.animations.forEach(animation=>animation.cancel());this.animations=[];this.tracks=[];
  }
  private run(tracks:Track[],duration:number,state:string,complete:()=>void) {
    this.stop();const token=this.generation;
    this.root.dataset.cameraState=state;
    const started=performance.now();this.tracks=tracks;this.duration=duration;
    for(const track of tracks)track.node.style.willChange=track.properties.map(property=>property==="clipPath"?"clip-path":property).join(",");
    this.animations=tracks.map(track=>track.node.animate(track.frames,{duration,easing:"cubic-bezier(.42,0,.18,1)",fill:"both"}));
    const clock=document.timeline.currentTime;if(clock!==null)this.animations.forEach(animation=>animation.startTime=clock);
    void Promise.all(this.animations.map(animation=>animation.finished)).then(()=>{
      if(token!==this.generation)return;
      for(const track of tracks){const last=track.frames.at(-1)!;for(const property of track.properties)track.node.style[property]=String(last[property]);track.node.style.willChange="";}
      this.animations.forEach(animation=>animation.cancel());this.animations=[];this.tracks=[];
      this.root.dataset.cameraDuration=String(Math.round(performance.now()-started));complete();
    }).catch(()=>undefined);
  }
  get moving(){return this.animations.length>0;}
  private remaining(){const progress=Number(this.animations[0]?.effect?.getComputedTiming().progress??0);return Math.max(100,this.duration*(1-progress));}
  private clips(selected:Chamber|undefined,reverse=false):Track[] {
    return this.chambers.flatMap(chamber=>{
      const node=this.portal(chamber);if(!node)return [];
      const current=getComputedStyle(node).clipPath;
      const target=portalClip(chamber,chamber===selected);
      return [{node,properties:["clipPath" as const],frames:reverse
        ? [{clipPath:current,offset:0},{clipPath:target,offset:.66},{clipPath:target,offset:1}]
        : [{clipPath:current,offset:0},{clipPath:current,offset:.24},{clipPath:target,offset:.93},{clipPath:target,offset:1}]}];
    });
  }
  settle(route:WorksRoute) {
    this.stop();const selected=this.chambers.find(chamber=>chamber.project.id===route.project?.id);
    this.camera.style.transform=poseTransform(cameraPose(selected,this.view,this.mapScale,this.scroll(),route.layer));
    this.surfacePlane.style.transform=`scale(${this.surfaceDepth})`;
    this.chambers.forEach(chamber=>{const node=this.portal(chamber);if(node)node.style.clipPath=portalClip(chamber,chamber===selected);});
    this.titles.forEach(title=>title.style.opacity="0");
    this.root.dataset.cameraState=selected?"CHAMBER_INTERIOR":"UNDERGROUND_OVERVIEW";
  }
  enter(reduced:boolean,complete:()=>void) {
    const continuing=this.moving&&this.root.dataset.cameraState==="DESCENDING_TO_UNDERGROUND",remaining=this.remaining();
    const from=this.homePose(),to=cameraPose(undefined,this.view,this.mapScale,this.scroll());
    const flight=cameraFlight(continuing?poseOf(this.camera):from,to,continuing?poseOf(this.surfacePlane).scale:1,this.surfaceDepth);
    if(!continuing)this.camera.style.transform=poseTransform(from);
    this.chambers.forEach(chamber=>{const node=this.portal(chamber);if(node)node.style.clipPath=portalClip(chamber);});
    const tracks:Track[]=[{node:this.camera,properties:["transform"],frames:flight.map(frame=>({transform:poseTransform(frame.pose),offset:frame.offset}))},
      {node:this.surfacePlane,properties:["transform"],frames:flight.map(frame=>({transform:`scale(${frame.depth})`,offset:frame.offset}))},
      ...this.titles.map(node=>({node,properties:["opacity" as const],frames:[{opacity:continuing?getComputedStyle(node).opacity:1,offset:0},{opacity:0,offset:.24},{opacity:0,offset:1}]}))];
    this.run(tracks,reduced?0:continuing?remaining:SECTION.entryMs,"DESCENDING_TO_UNDERGROUND",()=>{this.root.dataset.cameraState="UNDERGROUND_OVERVIEW";complete();});
  }
  travel(route:WorksRoute,reduced:boolean,depth:boolean,complete:()=>void) {
    const continuing=this.moving&&["ENTERING_CHAMBER","CHAMBER_INTERIOR","RETURNING_TO_OVERVIEW"].includes(this.root.dataset.cameraState??""),remaining=this.remaining();
    const selected=this.chambers.find(chamber=>chamber.project.id===route.project?.id);
    const target=poseTransform(cameraPose(selected,this.view,this.mapScale,this.scroll(),route.layer));
    const current=getComputedStyle(this.camera).transform;
    const tracks:Track[]=[{node:this.camera,properties:["transform"],frames:[{transform:current},{transform:target}]},...this.clips(selected,!selected)];
    this.run(tracks,reduced?0:continuing?remaining:depth?SECTION.depthMs:SECTION.travelMs,selected?depth?"CHAMBER_INTERIOR":"ENTERING_CHAMBER":"RETURNING_TO_OVERVIEW",()=>{this.root.dataset.cameraState=selected?"CHAMBER_INTERIOR":"UNDERGROUND_OVERVIEW";complete();});
  }
  returnHome(reduced:boolean,fromChamber:boolean,complete:()=>void) {
    const continuing=this.moving&&this.root.dataset.cameraState==="RETURNING_HOME",remaining=this.remaining();
    fromChamber=fromChamber&&!continuing;
    const current=poseOf(this.camera),home=this.homePose(),middle=cameraPose(undefined,this.view,this.mapScale,this.scroll());
    const flight=cameraFlight(fromChamber?middle:current,home,fromChamber?this.surfaceDepth:poseOf(this.surfacePlane).scale,1);
    const cameraFrames=flight.map(frame=>({transform:poseTransform(frame.pose),offset:(fromChamber?.46:0)+frame.offset*(fromChamber?.54:1)}));
    const depthFrames=flight.map(frame=>({transform:`scale(${frame.depth})`,offset:(fromChamber?.46:0)+frame.offset*(fromChamber?.54:1)}));
    if(fromChamber){cameraFrames.unshift({transform:poseTransform(current),offset:0});depthFrames.unshift({transform:getComputedStyle(this.surfacePlane).transform,offset:0});}
    const tracks:Track[]=[{node:this.camera,properties:["transform"],frames:cameraFrames},
      {node:this.surfacePlane,properties:["transform"],frames:depthFrames},
      ...this.clips(undefined,true),...this.titles.map(node=>({node,properties:["opacity" as const],frames:[{opacity:getComputedStyle(node).opacity,offset:0},{opacity:0,offset:.7},{opacity:1,offset:1}]}))];
    this.run(tracks,reduced?0:continuing?remaining:fromChamber?SECTION.entryMs:SECTION.exitMs,"RETURNING_HOME",complete);
  }
  dispose(){this.stop();document.removeEventListener("visibilitychange",this.visibility);}
}
