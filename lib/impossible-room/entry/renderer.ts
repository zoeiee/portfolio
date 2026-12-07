import { createSheetMesh, ENTRY, glide, interval, type EntryFrame, type Fracture } from "./motion.ts";
import type { Point } from "../../scene-config.ts";

let liveRenderers=0;
export const activeEntryRenderers=()=>liveRenderers;
export type PeelRenderer={ draw:(frame:EntryFrame)=>void; dispose:()=>void; backend:string; vertices:number; texturePixels:number };

const vertex=`
precision highp float;
attribute vec2 a_uv;
attribute vec2 a_axis;
attribute float a_reach;
attribute float a_delay;
uniform vec2 u_size;
uniform vec2 u_impact;
uniform float u_time;
uniform float u_camera;
uniform float u_distance;
varying vec2 v_uv;
varying float v_shade;
varying float v_back;
float smoothTravel(float p){p=clamp(p,0.,1.);return p*p*p*(p*(p*6.-15.)+10.);}
void main(){
  float p=smoothTravel((u_time-a_delay)/${ENTRY.peelSpan}.);
  vec2 origin=vec2(u_impact.x-u_size.x*.5,u_size.y*.5-u_impact.y);
  vec2 point=vec2(a_uv.x*u_size.x-u_size.x*.5,u_size.y*.5-a_uv.y*u_size.y);
  float r=dot(point-origin,a_axis);
  float d=clamp(a_reach-r,0.,a_reach);
  float angle=p*3.;
  float theta=angle*d/max(a_reach,1.);
  float radius=a_reach/max(angle,.0001);
  float curved=angle<.0001?r:a_reach-radius*sin(theta);
  float lift=radius*(1.-cos(theta))*.20;
  float retreat=pow(p,6.)*max(u_size.x,u_size.y)*1.55;
  point+=a_axis*(curved-r+retreat);
  float cameraZ=u_distance*(1.-u_camera*.38);
  float distance=cameraZ-lift;
  vec2 view=point-origin*u_camera;
  float near=u_distance*.08,far=u_distance*4.;
  float z=(far+near)/(far-near)*distance-2.*far*near/(far-near);
  gl_Position=vec4(view.x*2.*u_distance/u_size.x,view.y*2.*u_distance/u_size.y,z,distance);
  v_uv=a_uv;
  v_shade=.64+.36*max(cos(theta),0.);
  v_back=1.-smoothstep(-.15,.15,cos(theta));
}`;
const fragment=`
precision highp float;
uniform sampler2D u_paint;
uniform sampler2D u_seams;
uniform float u_mix;
uniform float u_time;
varying vec2 v_uv;
varying float v_shade;
varying float v_back;
void main(){
  vec4 paint=texture2D(u_paint,v_uv);
  vec4 seam=texture2D(u_seams,v_uv);
  float spread=clamp((u_time-${ENTRY.impact}.)/${ENTRY.cracks}.,0.,1.);
  float reveal=smoothstep(seam.b-.025,seam.b+.025,spread)*step(${ENTRY.impact}.,u_time);
  paint.rgb=mix(paint.rgb,vec3(.018,.021,.022),seam.r*seam.a*reveal*.85);
  paint.rgb+=vec3(.52,.37,.19)*seam.g*seam.a*reveal*.45;
  float linen=.94+.06*sin(v_uv.x*1900.)*sin(v_uv.y*1700.);
  vec3 back=vec3(.32,.275,.21)*linen;
  vec3 front=paint.rgb*v_shade+vec3(.09,.055,.022)*(1.-v_shade);
  gl_FragColor=vec4(mix(front,back,v_back),paint.a*u_mix);
}`;

const roomVertex=`precision highp float;
attribute vec2 a_position;varying vec2 v_uv;
void main(){v_uv=vec2(a_position.x*.5+.5,.5-a_position.y*.5);gl_Position=vec4(a_position,0.,1.);}`;
const roomFragment=`precision highp float;
uniform sampler2D u_room;uniform vec2 u_size;uniform vec2 u_offset;
uniform float u_scale;uniform float u_light;uniform vec2 u_glow;
varying vec2 v_uv;
void main(){
  vec2 point=(v_uv*u_size-u_offset-u_size*.5)/u_scale+u_size*.5;
  vec3 room=texture2D(u_room,(point/u_size+.6)/2.2).rgb;
  vec2 delta=(v_uv*u_size-u_glow)/max(u_size.x,u_size.y);
  float glow=exp(-dot(delta,delta)*10.)*u_light;
  gl_FragColor=vec4(room+vec3(.12,.074,.029)*glow,1.);
}`;

function fallback(container:HTMLElement,canvas:HTMLCanvasElement,surface:HTMLCanvasElement,room:HTMLCanvasElement,pieces:Fracture[],width:number,height:number,impact:Point):PeelRenderer{
  canvas.style.display="none";
  const back=document.createElement("canvas");back.width=room.width;back.height=room.height;back.getContext("2d")!.drawImage(room,0,0);back.style.cssText=`position:absolute;left:${-width*.6}px;top:${-height*.6}px;width:${width*2.2}px;height:${height*2.2}px;transform-origin:50% 50%;`;container.appendChild(back);
  const sheets=pieces.map(piece=>{
    const sheet=document.createElement("canvas");sheet.width=surface.width;sheet.height=surface.height;sheet.getContext("2d")!.drawImage(surface,0,0);
    sheet.style.cssText=`position:absolute;inset:0;width:100%;height:100%;transform-origin:${impact.x+piece.axis.x*piece.reach}px ${impact.y+piece.axis.y*piece.reach}px;clip-path:polygon(${piece.points.map(p=>`${p.x/width*100}% ${p.y/height*100}%`).join(",")});backface-visibility:visible;`;
    container.appendChild(sheet);return sheet;
  });
  liveRenderers++;
  return {backend:"css-3d",vertices:0,texturePixels:surface.width*surface.height*6+room.width*room.height,
    draw:frame=>{container.style.opacity=String(frame.sourceMix);back.style.transform=`translate3d(${frame.roomX}px,${frame.roomY}px,0) scale(${frame.roomScale})`;container.style.perspective=`${frame.distance}px`;
      sheets.forEach((sheet,i)=>{const piece=pieces[i],p=glide(interval(frame.time,piece.delay,ENTRY.peelSpan)),shift=Math.pow(p,6)*Math.max(width,height)*1.55;
        sheet.style.transform=`translate3d(${piece.axis.x*shift}px,${piece.axis.y*shift}px,${p*piece.reach*.15}px) rotate3d(${-piece.axis.y},${piece.axis.x},0,${p*100}deg)`;});},
    dispose:()=>{[back,...sheets].forEach(sheet=>{sheet.width=1;sheet.height=1;sheet.remove();});liveRenderers--;},
  };
}

export function createPeelRenderer(canvas:HTMLCanvasElement,container:HTMLElement,surface:HTMLCanvasElement,room:HTMLCanvasElement,pieces:Fracture[],width:number,height:number,impact:Point):PeelRenderer{
  const gl=canvas.getContext("webgl",{alpha:true,antialias:true,depth:true,premultipliedAlpha:true,powerPreference:"high-performance"});
  if(!gl){canvas.dataset.fallbackReason="WebGL context unavailable";return fallback(container,canvas,surface,room,pieces,width,height,impact);}
  const shaders:WebGLShader[]=[];let program:WebGLProgram|null=null,buffer:WebGLBuffer|null=null,texture:WebGLTexture|null=null,seamTexture:WebGLTexture|null=null;
  let roomProgram:WebGLProgram|null=null,roomBuffer:WebGLBuffer|null=null,roomTexture:WebGLTexture|null=null;
  try{
    function compile(type:number,source:string){const shader=gl!.createShader(type)!;shaders.push(shader);gl!.shaderSource(shader,source);gl!.compileShader(shader);if(!gl!.getShaderParameter(shader,gl!.COMPILE_STATUS))throw new Error(gl!.getShaderInfoLog(shader)||"Canvas shader failed");return shader;}
    program=gl.createProgram()!;gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program)||"Canvas program failed");
    gl.useProgram(program);const mesh=createSheetMesh(pieces,width,height);
    buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.STATIC_DRAW);
    const attributes=([["a_uv",2,0],["a_axis",2,2],["a_reach",1,4],["a_delay",1,5]] as const).map(([name,size,offset])=>({location:gl.getAttribLocation(program!,name),size,offset}));
    texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,surface);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    const seams=document.createElement("canvas");seams.width=surface.width;seams.height=surface.height;const ink=seams.getContext("2d")!;ink.scale(surface.width/width,surface.height/height);ink.lineCap="round";ink.lineJoin="round";
    pieces.forEach((piece,index)=>{let distance=0;for(let i=1;i<piece.ray.length;i++){
      const a=piece.ray[i-1],b=piece.ray[i],length=Math.hypot(b.x-a.x,b.y-a.y);
      const t0=Math.min(1,(index*24+distance/2.5)/ENTRY.cracks),t1=Math.min(1,(index*24+(distance+length)/2.5)/ENTRY.cracks);distance+=length;
      for(const [lineWidth,green]of [[2.4,0],[.65,255]]){const color=ink.createLinearGradient(a.x,a.y,b.x,b.y);color.addColorStop(0,`rgb(255,${green},${Math.round(t0*255)})`);color.addColorStop(1,`rgb(255,${green},${Math.round(t1*255)})`);ink.strokeStyle=color;ink.lineWidth=lineWidth;ink.beginPath();ink.moveTo(a.x,a.y);ink.lineTo(b.x,b.y);ink.stroke();}
    }});
    seamTexture=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,seamTexture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,seams);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.uniform1i(gl.getUniformLocation(program,"u_seams"),1);gl.activeTexture(gl.TEXTURE0);seams.width=1;seams.height=1;
    const uniforms=Object.fromEntries(["u_size","u_impact","u_time","u_camera","u_distance","u_mix"].map(name=>[name,gl.getUniformLocation(program!,name)]));
    gl.uniform2f(uniforms.u_size,width,height);gl.uniform2f(uniforms.u_impact,impact.x,impact.y);gl.clearColor(0,0,0,0);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    roomProgram=gl.createProgram()!;gl.attachShader(roomProgram,compile(gl.VERTEX_SHADER,roomVertex));gl.attachShader(roomProgram,compile(gl.FRAGMENT_SHADER,roomFragment));gl.linkProgram(roomProgram);if(!gl.getProgramParameter(roomProgram,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(roomProgram)||"Room projection failed");
    roomBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,roomBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    roomTexture=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,roomTexture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,room);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.useProgram(roomProgram);gl.uniform1i(gl.getUniformLocation(roomProgram,"u_room"),2);gl.uniform2f(gl.getUniformLocation(roomProgram,"u_size"),width,height);
    const roomUniforms=Object.fromEntries(["u_offset","u_scale","u_light","u_glow"].map(name=>[name,gl.getUniformLocation(roomProgram!,name)]));
    const roomPosition=gl.getAttribLocation(roomProgram,"a_position");
    const dpr=Math.min(devicePixelRatio,1.5,2304/width,1600/height);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);gl.viewport(0,0,canvas.width,canvas.height);
    let disposed=false,lost=false,alternate:PeelRenderer|undefined;
    const onLost=(event:Event)=>{event.preventDefault();if(disposed)return;lost=true;liveRenderers--;alternate=fallback(container,canvas,surface,room,pieces,width,height,impact);};
    canvas.addEventListener("webglcontextlost",onLost);liveRenderers++;
    return {get backend(){return alternate?.backend||"webgl";},vertices:mesh.length/6+3,texturePixels:surface.width*surface.height*2+room.width*room.height,
      draw:frame=>{if(disposed)return;if(lost){alternate?.draw(frame);return;}canvas.style.opacity=String(frame.sourceMix);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        attributes.forEach(a=>gl.disableVertexAttribArray(a.location));gl.disable(gl.DEPTH_TEST);gl.useProgram(roomProgram);gl.bindBuffer(gl.ARRAY_BUFFER,roomBuffer);gl.enableVertexAttribArray(roomPosition);gl.vertexAttribPointer(roomPosition,2,gl.FLOAT,false,8,0);gl.uniform2f(roomUniforms.u_offset,frame.roomX,frame.roomY);gl.uniform1f(roomUniforms.u_scale,frame.roomScale);gl.uniform1f(roomUniforms.u_light,frame.light);const factor=frame.distance/frame.z;gl.uniform2f(roomUniforms.u_glow,width/2+(impact.x-width/2)*(1-frame.camera)*factor,height/2+(impact.y-height/2)*(1-frame.camera)*factor);gl.drawArrays(gl.TRIANGLES,0,3);
        gl.disableVertexAttribArray(roomPosition);gl.enable(gl.DEPTH_TEST);gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);for(const {location,size,offset}of attributes){gl.enableVertexAttribArray(location);gl.vertexAttribPointer(location,size,gl.FLOAT,false,24,offset*4);}gl.uniform1f(uniforms.u_time,frame.time);gl.uniform1f(uniforms.u_camera,frame.camera);gl.uniform1f(uniforms.u_distance,frame.distance);gl.uniform1f(uniforms.u_mix,1);gl.drawArrays(gl.TRIANGLES,0,mesh.length/6);},
      dispose:()=>{if(disposed)return;disposed=true;canvas.removeEventListener("webglcontextlost",onLost);if(alternate)alternate.dispose();else liveRenderers--;gl.deleteBuffer(buffer);gl.deleteBuffer(roomBuffer);gl.deleteTexture(texture);gl.deleteTexture(seamTexture);gl.deleteTexture(roomTexture);gl.deleteProgram(program);gl.deleteProgram(roomProgram);shaders.forEach(shader=>gl.deleteShader(shader));gl.getExtension("WEBGL_lose_context")?.loseContext();canvas.width=1;canvas.height=1;},
    };
  }catch(error){
    canvas.dataset.fallbackReason=String(error);
    if(roomBuffer)gl.deleteBuffer(roomBuffer);if(roomTexture)gl.deleteTexture(roomTexture);if(roomProgram)gl.deleteProgram(roomProgram);
    if(buffer)gl.deleteBuffer(buffer);if(texture)gl.deleteTexture(texture);if(seamTexture)gl.deleteTexture(seamTexture);if(program)gl.deleteProgram(program);shaders.forEach(shader=>gl.deleteShader(shader));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return fallback(container,canvas,surface,room,pieces,width,height,impact);
  }
}
