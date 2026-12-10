import { fallbackLight } from "./fallback";
import { getSceneGeometry } from "../scene-math";
import { RIDGE } from "../scene-config";
import { AuroraClock, auroraSize, horizonComposition, type AuroraComposition } from "./model";
import { auroraFragment, auroraVertex } from "./shaders";

type Domain={x:number;width:number;height:number;referenceWidth:number;referenceHeight:number;composition:AuroraComposition};
type Painter={canvas:HTMLCanvasElement;backend:string;draw:(time:number,domain:Domain,quality:number)=>void;dispose:()=>void};
type View={world:HTMLElement|null;host:HTMLElement;painter:Painter;domain:Domain;disposed:boolean};
const owners=new WeakMap<HTMLElement,AuroraSession>();

function canvasFor(host:HTMLElement) {
  const canvas=document.createElement("canvas");canvas.className="aurora-canvas";canvas.setAttribute("aria-hidden","true");host.replaceChildren(canvas);return canvas;
}
function fallback(canvas:HTMLCanvasElement):Painter {
  const ctx=canvas.getContext("2d");let pixels:ImageData|undefined,last=-Infinity,lastDomain:Domain|undefined;
  return {canvas,backend:"canvas-2d",draw(time,d){
    if(!ctx||(time-last<1/30&&lastDomain===d))return;last=time;lastDomain=d;
    const scale=Math.min(1,144/Math.max(d.width,d.height)),width=Math.max(1,Math.round(d.width*scale)),height=Math.max(1,Math.round(d.height*scale));
    if(canvas.width!==width||canvas.height!==height||!pixels){canvas.width=width;canvas.height=height;pixels=ctx.createImageData(width,height);}
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const light=fallbackLight((d.x+x/width*d.width)/d.referenceWidth,y/height*d.height/d.referenceHeight,time,d.composition),at=(y*width+x)*4;
      for(let channel=0;channel<4;channel++)pixels.data[at+channel]=Math.round(Math.max(0,Math.min(1,light[channel]))*255);
    }
    ctx.putImageData(pixels,0,0);
  },dispose(){canvas.remove();}};
}
function createPainter(host:HTMLElement,onLost:()=>void):Painter {
  let canvas=canvasFor(host);
  const gl=canvas.getContext("webgl",{alpha:true,antialias:false,depth:false,stencil:false,premultipliedAlpha:false,preserveDrawingBuffer:false,powerPreference:"low-power"});
  if(!gl)return fallback(canvas);
  const shaders:WebGLShader[]=[];let program:WebGLProgram|null=null,buffer:WebGLBuffer|null=null;
  try{
    for(const [type,source]of [[gl.VERTEX_SHADER,auroraVertex],[gl.FRAGMENT_SHADER,auroraFragment]] as const){
      const shader=gl.createShader(type)!;gl.shaderSource(shader,source);gl.compileShader(shader);shaders.push(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader)||"Aurora compilation failed");
    }
    program=gl.createProgram()!;shaders.forEach(shader=>gl.attachShader(program!,shader));gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program)||"Aurora linking failed");
    gl.useProgram(program);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const position=gl.getAttribLocation(program,"position");gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
    const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
    const pixels=new Uint8Array(256*256*4);let seed=82317;
    for(let i=0;i<pixels.length;i++){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;pixels[i]=seed>>>24;}
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
    gl.uniform1i(gl.getUniformLocation(program,"u_noise"),0);
    const time=gl.getUniformLocation(program,"u_time"),window=gl.getUniformLocation(program,"u_window"),clear=gl.getUniformLocation(program,"u_clear");
    const pools=[0,1,2].map(i=>gl.getUniformLocation(program!,`u_pool${i}`));
    const lost=(event:Event)=>{event.preventDefault();onLost();};canvas.addEventListener("webglcontextlost",lost);
    return {canvas,backend:"webgl",draw(t,d,quality){
      const size=auroraSize(d.width,d.height,quality);
      if(canvas.width!==size.width||canvas.height!==size.height){canvas.width=size.width;canvas.height=size.height;}
      gl.viewport(0,0,canvas.width,canvas.height);gl.uniform1f(time,t);gl.uniform1f(clear,d.composition.clear);
      d.composition.pools.forEach((pool,i)=>gl.uniform4f(pools[i],pool.x,pool.base,pool.width,pool.height));gl.uniform4f(window,d.x/d.referenceWidth,0,d.width/d.referenceWidth,d.height/d.referenceHeight);gl.drawArrays(gl.TRIANGLES,0,3);
    },dispose(){canvas.removeEventListener("webglcontextlost",lost);gl.deleteTexture(texture);gl.deleteBuffer(buffer);gl.deleteProgram(program);shaders.forEach(shader=>gl.deleteShader(shader));gl.getExtension("WEBGL_lose_context")?.loseContext();canvas.remove();}};
  }catch{
    if(buffer)gl.deleteBuffer(buffer);if(program)gl.deleteProgram(program);shaders.forEach(shader=>gl.deleteShader(shader));
    gl.getExtension("WEBGL_lose_context")?.loseContext();canvas=canvasFor(host);return fallback(canvas);
  }
}

/** A single clock draws only the visible home OR world view. Clones share phase
 * and source coordinates; no canvas copy, layout read or React render per frame. */
class AuroraSession {
  private clock=new AuroraClock();
  private views=new Map<HTMLElement,View>();
  private frame=0;
  private disposed=false;
  private quality=1;
  private windowStart=0;
  private frames=0;
  private slow=0;
  private last=0;
  private observer:MutationObserver;
  private resizeObserver:ResizeObserver;
  private reduced=matchMedia("(prefers-reduced-motion: reduce)");
  constructor(private root:HTMLElement,private home:HTMLElement){
    this.attach(home);
    this.observer=new MutationObserver(this.refresh);
    this.observer.observe(root,{attributes:true,attributeFilter:["data-motion","data-journey","data-works-open"]});
    this.resizeObserver=new ResizeObserver(this.resize);this.resizeObserver.observe(root);
    void document.fonts.ready.then(()=>{if(!this.disposed)this.resize();});
    document.addEventListener("visibilitychange",this.refresh);this.reduced.addEventListener("change",this.refresh);this.resize();
  }
  private active(){
    if(this.root.dataset.worksOpen){const view=[...this.views.values()].find(view=>view.host!==this.home&&view.host.isConnected);if(view&&view.world?.dataset.phase!=="preparing")return view;}
    return this.views.get(this.home)!;
  }
  private running(){return !document.hidden&&!this.reduced.matches&&this.root.dataset.motion!=="paused"&&(!this.root.dataset.journey||Boolean(this.root.dataset.worksOpen));}
  private composition(){
    const root=this.root.getBoundingClientRect(),subtitle=this.root.querySelector<HTMLElement>(".introduction-line")?.getBoundingClientRect();
    return horizonComposition(this.root.clientWidth,this.root.clientHeight,subtitle?(subtitle.bottom-root.top)/this.root.clientHeight:.51);
  }
  private resize=()=>{
    const width=this.root.clientWidth,height=this.root.clientHeight,composition=this.composition();
    for(const view of this.views.values()){
      view.domain={x:view.host===this.home?0:parseFloat(view.host.style.left)||0,width:view.host===this.home?width:parseFloat(view.host.style.width)||width,height,referenceWidth:width,referenceHeight:height,composition};
    }
    for(const view of this.views.values())this.clip(view);
    this.draw(this.active());this.refresh();
  };
  attach(host:HTMLElement){
    this.prune();
    const old=this.views.get(host);if(old)return old;
    const view={} as View;
    Object.assign(view,{host,world:host.closest<HTMLElement>(".geology-world"),disposed:false,domain:{x:host===this.home?0:parseFloat(host.style.left)||0,width:host===this.home?this.root.clientWidth:parseFloat(host.style.width)||this.root.clientWidth,height:this.root.clientHeight,referenceWidth:this.root.clientWidth,referenceHeight:this.root.clientHeight,composition:this.composition()}});
    view.painter=createPainter(host,()=>{if(view.disposed)return;view.painter.dispose();view.painter=fallback(canvasFor(host));this.draw(view);});
    this.views.set(host,view);owners.set(host,this);this.clip(view);this.draw(view);this.refresh();return view;
  }
  private clip(view:View){
    const geometry=getSceneGeometry(this.root.clientWidth,this.root.clientHeight),d=view.domain;
    // Continue the traced original ridge into the existing panoramic wings.
    const ridge=[{x:-.5,y:.65},{x:-.35,y:.64},{x:-.2,y:.665},{x:-.1,y:.676},...RIDGE,{x:1.12,y:.54},{x:1.25,y:.565},{x:1.38,y:.54},{x:1.5,y:.52}];
    view.host.style.clipPath=`polygon(0px 0px,${d.width}px 0px,${ridge.toReversed().map(point=>`${geometry.left+point.x*geometry.photoWidth-d.x}px ${geometry.top+point.y*geometry.photoHeight-8}px`).join(",")})`;
  }
  private draw(view:View){
    view.painter.draw(this.clock.seconds,view.domain,this.quality);
    if(!view.host.dataset.auroraReady){view.host.dataset.auroraReady="true";}
    if(view.host.dataset.auroraBackend!==view.painter.backend)view.host.dataset.auroraBackend=view.painter.backend;
  }
  private prune(){for(const [host,view]of this.views)if(!host.isConnected&&host!==this.home){view.disposed=true;view.painter.dispose();owners.delete(host);this.views.delete(host);}}
  private refresh=()=>{
    if(this.disposed)return;
    this.prune();
    if(!this.running()){cancelAnimationFrame(this.frame);this.frame=0;this.clock.advance(performance.now(),false);this.last=0;this.windowStart=0;this.frames=0;this.slow=0;this.draw(this.active());}
    else if(!this.frame)this.frame=requestAnimationFrame(this.tick);
  };
  private tick=(now:number)=>{
    this.frame=0;if(this.disposed||!this.running()){this.clock.advance(now,false);return;}
    this.prune();
    this.clock.advance(now,true);
    if(this.last&&now-this.last>27)this.slow++;this.last=now;this.frames++;
    const active=this.active();this.draw(active);
    if(!this.windowStart)this.windowStart=now;
    if(now-this.windowStart>1800){
      this.root.dataset.auroraFps=String(Math.round(this.frames*1000/(now-this.windowStart)));
      this.root.dataset.auroraTime=this.clock.seconds.toFixed(3);
      if(this.slow/this.frames>.18&&this.quality>.55){this.quality=Math.max(.55,this.quality*.85);this.root.dataset.auroraQuality=this.quality.toFixed(2);}
      this.windowStart=now;this.frames=0;this.slow=0;
    }
    this.frame=requestAnimationFrame(this.tick);
  };
  copy(source:HTMLElement,host:HTMLElement,freeze:boolean){
    const sourceView=this.views.get(source);if(!sourceView)return;
    if(freeze){const canvas=canvasFor(host);canvas.width=sourceView.painter.canvas.width;canvas.height=sourceView.painter.canvas.height;this.draw(sourceView);canvas.getContext("2d")?.drawImage(sourceView.painter.canvas,0,0);host.dataset.auroraBackend="snapshot";host.dataset.auroraReady="true";}
    else this.attach(host);
    source.dataset.auroraPhase=this.clock.seconds.toFixed(3);host.dataset.auroraPhase=this.clock.seconds.toFixed(3);
  }
  snapshot(host:HTMLElement,ctx:CanvasRenderingContext2D,rect:DOMRect){
    const view=this.views.get(host);if(!view)return;this.draw(view);
    const coordinates=[...host.style.clipPath.matchAll(/(-?[\d.]+)px\s+(-?[\d.]+)px/g)];
    ctx.save();if(coordinates.length){ctx.beginPath();coordinates.forEach((point,i)=>{const x=rect.x+Number(point[1]),y=rect.y+Number(point[2]);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);});ctx.closePath();ctx.clip();}
    ctx.drawImage(view.painter.canvas,rect.x,rect.y,rect.width,rect.height);ctx.restore();
  }
  dispose(){
    this.disposed=true;cancelAnimationFrame(this.frame);this.observer.disconnect();this.resizeObserver.disconnect();document.removeEventListener("visibilitychange",this.refresh);this.reduced.removeEventListener("change",this.refresh);
    this.views.forEach(view=>{view.disposed=true;view.painter.dispose();owners.delete(view.host);});this.views.clear();
  }
}
export function createAurora(host:HTMLElement){return new AuroraSession(host.closest<HTMLElement>(".landing-scene")!,host);}
export function cloneAurora(source:HTMLElement,copy:HTMLElement,freeze=false){
  const original=source.querySelector<HTMLElement>(".aurora-sky"),target=copy.querySelector<HTMLElement>(".aurora-sky");
  if(original&&target)owners.get(original)?.copy(original,target,freeze);
}
export function paintAurora(host:HTMLElement,ctx:CanvasRenderingContext2D,rect:DOMRect){owners.get(host)?.snapshot(host,ctx,rect);}
