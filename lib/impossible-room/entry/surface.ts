import { SCENE } from "../../scene-config.ts";
import { decodedImage } from "../preload.ts";

/** A single cached view of the already decoded room. Its outer brush colours
 * extend beyond the frame, like a scene's overscan; camera travel can never
 * reveal a rectangular image edge or a second copy of the room. */
export function prepareRoomSurface(artwork:HTMLElement,width:number,height:number){
  const margin=.6,scale=Math.min(1,3000/(width*2.2),2400/(height*2.2));
  const view=document.createElement("canvas");view.width=Math.round(width*scale);view.height=Math.round(height*scale);
  const ctx=view.getContext("2d")!;ctx.scale(scale,scale);
  const extension=artwork.querySelector<HTMLImageElement>(".room-painted-extension")!,original=artwork.querySelector<HTMLImageElement>(".room-original")!;
  const cover=Math.max(width/extension.naturalWidth,height/extension.naturalHeight)*1.09;
  ctx.filter="blur(24px) brightness(.57) saturate(.75)";ctx.drawImage(extension,(width-extension.naturalWidth*cover)/2,(height-extension.naturalHeight*cover)/2,extension.naturalWidth*cover,extension.naturalHeight*cover);ctx.filter="none";
  const outer=extension.getBoundingClientRect();ctx.drawImage(extension,outer.x,outer.y,outer.width,outer.height);
  const inner=original.getBoundingClientRect(),feather=12*inner.width/1500;
  const originalLayer=document.createElement("canvas");originalLayer.width=view.width;originalLayer.height=view.height;
  const center=originalLayer.getContext("2d")!;center.scale(scale,scale);center.drawImage(original,inner.x,inner.y,inner.width,inner.height);
  const edge=center.createLinearGradient(inner.x,0,inner.right,0);edge.addColorStop(0,"transparent");edge.addColorStop(feather/inner.width,"#000");edge.addColorStop(1-feather/inner.width,"#000");edge.addColorStop(1,"transparent");center.globalCompositeOperation="destination-in";center.fillStyle=edge;center.fillRect(0,0,width,height);ctx.drawImage(originalLayer,0,0,width,height);originalLayer.width=1;originalLayer.height=1;
  const vertical=ctx.createLinearGradient(0,0,0,height);vertical.addColorStop(0,"#0d1a2066");vertical.addColorStop(.17,"transparent");vertical.addColorStop(.75,"transparent");vertical.addColorStop(1,"#14232880");ctx.fillStyle=vertical;ctx.fillRect(0,0,width,height);
  const horizontal=ctx.createLinearGradient(0,0,width,0);horizontal.addColorStop(0,"#14212528");horizontal.addColorStop(.15,"transparent");horizontal.addColorStop(.85,"transparent");horizontal.addColorStop(1,"#14212528");ctx.fillStyle=horizontal;ctx.fillRect(0,0,width,height);
  const padded=document.createElement("canvas");const x=Math.round(view.width*margin),y=Math.round(view.height*margin),w=view.width,h=view.height;
  padded.width=w+2*x;padded.height=h+2*y;const paint=padded.getContext("2d")!;
  // Clamp edge texels into the unseen ceiling/floor and surrounding shadow.
  // Unlike a repeated or mirrored room, no furniture can be duplicated here.
  paint.drawImage(view,0,0,w,1,x,0,w,y);paint.drawImage(view,0,h-1,w,1,x,y+h,w,y);
  paint.drawImage(view,0,0,1,h,0,y,x,h);paint.drawImage(view,w-1,0,1,h,x+w,y,x,h);
  for(const [sx,sy,dx,dy]of [[0,0,0,0],[w-1,0,x+w,0],[0,h-1,0,y+h],[w-1,h-1,x+w,y+h]])paint.drawImage(view,sx,sy,1,1,dx,dy,x,y);
  paint.drawImage(view,x,y);view.width=1;view.height=1;return padded;
}

/** Bake the existing painted layers once, before playback. UI lettering stays
 * in one real DOM copy during approach, then clears before the paint fractures. */
export async function preparePaintedSurface(scene:HTMLElement,width:number,height:number,stars:HTMLCanvasElement|null,signal:AbortSignal){
  const [photo,sky]=await Promise.all([decodedImage(SCENE.photograph,true),decodedImage(SCENE.starPhotograph,true)]);
  if(signal.aborted)throw new DOMException("Cancelled","AbortError");
  const scale=Math.min(1.25,2048/width,1600/height,devicePixelRatio);
  const canvas=document.createElement("canvas");canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
  const ctx=canvas.getContext("2d")!;ctx.scale(scale,scale);
  const layer=document.createElement("canvas");layer.width=canvas.width;layer.height=canvas.height;
  const paint=layer.getContext("2d")!;
  const rect=(selector:string)=>scene.querySelector<HTMLElement>(`:scope > .scene-content ${selector}`)!.getBoundingClientRect();
  const style=(selector:string)=>getComputedStyle(scene.querySelector<HTMLElement>(`:scope > .scene-content ${selector}`)!);
  const gradient=ctx.createLinearGradient(0,0,0,height);for(const match of style(".sky-foundation").backgroundImage.matchAll(/(rgba?\([^)]+\)|#[\da-f]+)\s+([\d.]+)%/gi))gradient.addColorStop(Number(match[2])/100,match[1]);ctx.fillStyle=gradient;ctx.fillRect(0,0,width,height);
  const reset=()=>{paint.setTransform(1,0,0,1,0,0);paint.clearRect(0,0,layer.width,layer.height);paint.scale(scale,scale);paint.globalCompositeOperation="source-over";paint.globalAlpha=1;if("filter"in paint)paint.filter="none";};
  const merge=(alpha=1)=>{ctx.globalAlpha=alpha;ctx.drawImage(layer,0,0,width,height);ctx.globalAlpha=1;};
  const image=(r:DOMRect,selector=".mountain-photograph")=>{if("filter"in paint)paint.filter=style(selector).filter;paint.drawImage(photo,r.x,r.y,r.width,r.height);if("filter"in paint)paint.filter="none";};
  reset();const mountain=rect(".mountain-photograph");image(mountain);
  let mask=paint.createLinearGradient(0,mountain.y,0,mountain.bottom);mask.addColorStop(0,"transparent");mask.addColorStop(.25,"transparent");mask.addColorStop(.43,"#000");mask.addColorStop(1,"#000");paint.globalCompositeOperation="destination-in";paint.fillStyle=mask;paint.fillRect(0,0,width,height);merge();
  reset();const clouds=rect(".painted-clouds"),drift=rect(".painted-clouds-motion");image(drift,".painted-clouds-motion");
  paint.globalCompositeOperation="destination-in";paint.save();paint.translate(clouds.x+clouds.width*.25,clouds.y+clouds.height*.54);paint.scale(clouds.width*.34,clouds.height*.15);
  const cloudMask=paint.createRadialGradient(0,0,0,0,0,1);cloudMask.addColorStop(0,"#000");cloudMask.addColorStop(.3,"#000");cloudMask.addColorStop(.9,"transparent");paint.fillStyle=cloudMask;paint.fillRect(-10,-20,20,40);paint.restore();
  mask=paint.createLinearGradient(0,clouds.y,0,clouds.bottom);mask.addColorStop(0,"#000");mask.addColorStop(.55,"#000");mask.addColorStop(.64,"transparent");mask.addColorStop(1,"transparent");paint.fillStyle=mask;paint.fillRect(0,0,width,height);merge(.9);
  reset();const skyRect=rect(".painted-sky-motion"),skyStyle=style(".painted-sky-motion");
  const skyWidth=parseFloat(skyStyle.backgroundSize),skyHeight=skyWidth*sky.naturalHeight/sky.naturalWidth;
  const position=skyStyle.backgroundPosition.split(" ");const sx=skyRect.x+(skyRect.width-skyWidth)*parseFloat(position[0])/100,sy=skyRect.y+(skyRect.height-skyHeight)*parseFloat(position[1])/100;
  paint.filter=skyStyle.filter;paint.drawImage(sky,sx,sy,skyWidth,skyHeight);paint.filter="none";
  const clip=style(".photographic-stars").clipPath.match(/(-?[\d.]+)%\s+(-?[\d.]+)%/g);
  if(clip){paint.globalCompositeOperation="destination-in";paint.beginPath();clip.forEach((pair,i)=>{const [x,y]=pair.match(/-?[\d.]+/g)!.map(Number);if(i)paint.lineTo(x*width/100,y*height/100);else paint.moveTo(x*width/100,y*height/100);});paint.closePath();paint.fillStyle="#000";paint.fill();}
  paint.globalCompositeOperation="destination-in";mask=paint.createLinearGradient(0,0,0,height);mask.addColorStop(0,"#000");mask.addColorStop(.36,"#000");mask.addColorStop(.52,"#000b");mask.addColorStop(.78,"transparent");mask.addColorStop(1,"transparent");paint.fillStyle=mask;paint.fillRect(0,0,width,height);merge(parseFloat(style(".photographic-stars").opacity));
  // Freeze the same light curtains into the one-time peel texture. No new
  // animation loop or room design is introduced by the shared sky treatment.
  const aurora=scene.querySelector<SVGSVGElement>(":scope > .scene-content .aurora-sky svg");
  if(aurora){
    const snapshot=aurora.cloneNode(true) as SVGSVGElement;
    snapshot.setAttribute("xmlns","http://www.w3.org/2000/svg");snapshot.setAttribute("width",String(width));snapshot.setAttribute("height",String(height));
    const defs=scene.querySelector(".landscape-tone-definitions defs")?.cloneNode(true);if(defs)snapshot.prepend(defs);
    const frozen=new Image();frozen.src=`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(snapshot))}`;await frozen.decode();
    if(signal.aborted)throw new DOMException("Cancelled","AbortError");
    const curtain=getComputedStyle(aurora.parentElement!),matrix=new DOMMatrix(curtain.transform);ctx.save();ctx.transform(matrix.a,matrix.b,matrix.c,matrix.d,matrix.e,matrix.f);ctx.globalAlpha=parseFloat(style(".aurora-sky").opacity)*parseFloat(curtain.opacity);ctx.drawImage(frozen,0,0,width,height);ctx.restore();
  }
  const atmosphere=ctx.createLinearGradient(0,0,0,height);for(const match of style(".cloud-atmosphere").backgroundImage.matchAll(/(rgba?\([^)]+\)|#[\da-f]+)\s+([\d.]+)%/gi))atmosphere.addColorStop(Number(match[2])/100,match[1]);ctx.globalAlpha=SCENE.atmosphere.cloudDensity;ctx.fillStyle=atmosphere;ctx.fillRect(0,0,width,height);ctx.globalAlpha=1;
  reset();const moon=rect(".photographic-moon"),moonStyle=style(".photographic-moon");
  const size=moonStyle.backgroundSize.split(" ").map(parseFloat),offset=moonStyle.backgroundPosition.split(" ").map(parseFloat);
  paint.drawImage(photo,moon.x+offset[0],moon.y+offset[1],size[0],size[1]);
  paint.globalCompositeOperation="destination-in";const moonMask=paint.createRadialGradient(moon.x+20,moon.y+20,0,moon.x+20,moon.y+20,28.2843);moonMask.addColorStop(.25,"#000");moonMask.addColorStop(.62,"transparent");paint.fillStyle=moonMask;paint.fillRect(moon.x,moon.y,40,40);merge(.9);
  const halo=rect(".moon-halo");const haloGradient=ctx.createRadialGradient(halo.x+halo.width/2,halo.y+halo.height/2,0,halo.x+halo.width/2,halo.y+halo.height/2,halo.width*.7071);haloGradient.addColorStop(0,"#cedeee40");haloGradient.addColorStop(.14,"#b9c8d215");haloGradient.addColorStop(.67,"transparent");ctx.globalAlpha=SCENE.moon.haloOpacity;ctx.fillStyle=haloGradient;ctx.fillRect(halo.x,halo.y,halo.width,halo.height);ctx.globalAlpha=1;
  ctx.globalAlpha=parseFloat(style(".scene-vignette").opacity);ctx.save();ctx.translate(width*.5,height*.37);ctx.scale(width*.7,height*.8);const vignette=ctx.createRadialGradient(0,0,0,0,0,1);vignette.addColorStop(.25,"transparent");vignette.addColorStop(.78,"#02091430");vignette.addColorStop(1,"#02070d55");ctx.fillStyle=vignette;ctx.fillRect(-2,-2,4,4);ctx.restore();ctx.globalAlpha=1;
  const shade=ctx.createLinearGradient(0,0,0,height);shade.addColorStop(0,"#030b111c");shade.addColorStop(.18,"transparent");shade.addColorStop(.83,"transparent");shade.addColorStop(1,"#01040985");ctx.globalAlpha=parseFloat(style(".landscape-shade").opacity);ctx.fillStyle=shade;ctx.fillRect(0,0,width,height);ctx.globalAlpha=1;
  if(stars)ctx.drawImage(stars,0,0,width,height);
  layer.width=1;layer.height=1;
  return canvas;
}
