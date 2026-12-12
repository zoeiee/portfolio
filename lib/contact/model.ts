export type ContactView={width:number;height:number};
export type ContactPoint={x:number;y:number};
export const CONTACT_SCENE={
  image:"/images/contact/cabin-clearing-v1.webp",width:1536,height:1024,
  window:{x:1136,y:756},chimney:{x:1184,y:316},
  portrait:{image:"/images/contact/cabin-clearing-portrait-v1.webp",width:1024,height:1536,window:{x:642,y:1286},chimney:{x:688,y:869}},
  entryMs:2800,exitMs:2100,
} as const;
export const isContactPortrait=(view:ContactView)=>view.height/view.width>=1.12;
export const contactPainting=(view:ContactView)=>isContactPortrait(view)?CONTACT_SCENE.portrait:CONTACT_SCENE;
export function contactArtFrame(view:ContactView) {
  const painting=contactPainting(view),aspect=painting.width/painting.height,portrait=isContactPortrait(view);
  const height=portrait?view.width/aspect:view.width/view.height>2?view.height*1.08:Math.max(view.height,view.width/aspect);
  const width=height*aspect;
  return {left:portrait?0:view.width/view.height>2?view.width-width:(view.width-width)/2,top:view.height-height,width,height};
}
export type ContactBounds={left:number;top:number;width:number;height:number};
/** The moving backdrop must continue to cover every edge of the viewport. */
export function contactBackdropPose(view:ContactView,origin:ContactPoint,bounds:ContactBounds={left:0,top:0,...view}) {
  const scale=1.13;
  const left=origin.x+(bounds.left-origin.x)*scale,right=origin.x+(bounds.left+bounds.width-origin.x)*scale;
  const top=origin.y+(bounds.top-origin.y)*scale,bottom=origin.y+(bounds.top+bounds.height-origin.y)*scale;
  return {scale,x:Math.max(view.width+1-right,Math.min(-1-left,-view.width*.012)),y:Math.max(view.height+1-bottom,Math.min(-1-top,-view.height*.055))};
}
export function contactApproach(view:ContactView,origin:ContactPoint,bounds?:ContactBounds) {
  const painting=contactPainting(view),frame=contactArtFrame(view),window={x:frame.left+frame.width*painting.window.x/painting.width,y:frame.top+frame.height*painting.window.y/painting.height};
  const pose=contactBackdropPose(view,origin,bounds);
  return {painting,frame,window,from:`translate3d(${origin.x-window.x}px,${origin.y-window.y}px,0) scale(.065)`,
    backdrop:`translate3d(${pose.x}px,${pose.y}px,0) scale(${pose.scale})`};
}
export const contactSeed=(value:number)=>{const n=Math.sin(value*127.1+311.7)*43758.5453;return n-Math.floor(n);};
