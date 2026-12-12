export type ContactPoint={x:number;y:number};
export type ContactStage="homepage"|"star"|"journey"|"reveal"|"open"|"returning";
export const CONTACT_SCENE={
  image:"/images/contact/uploaded-winter-cabin.png",width:540,height:268,
  window:{x:137,y:203},
  timing:{star:1200,journey:2800,reveal:3800,arrival:4500,return:1150},
} as const;
export const clamp=(n:number)=>Math.max(0,Math.min(1,n));
export const smooth=(start:number,end:number,value:number)=>{const p=clamp((value-start)/(end-start));return p*p*(3-2*p);};
export const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const point=(a:ContactPoint,b:ContactPoint,t:number)=>({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t)});
export function starPath(t:number,origin:ContactPoint,view:{width:number;height:number}) {
  const p=clamp(t/CONTACT_SCENE.timing.star),a={x:Math.min(view.width*.92,origin.x+view.width*.3),y:view.height*.1},b={x:Math.min(view.width*.94,origin.x+view.width*.19),y:origin.y*.38};
  return {x:(1-p)**2*a.x+2*(1-p)*p*b.x+p*p*origin.x,y:(1-p)**2*a.y+2*(1-p)*p*b.y+p*p*origin.y};
}
/** The picture never scales or pans. The star, foreground planes and reveal
 * share these story beats; the window is measured from the actual image. */
export function contactFrame(t:number,origin:ContactPoint,window:ContactPoint,view:{width:number;height:number}) {
  const timing=CONTACT_SCENE.timing;
  const stage:ContactStage=t<timing.star?"star":t<timing.journey?"journey":t<timing.reveal?"reveal":t<timing.arrival?"reveal":"open";
  const anchor=point(origin,window,smooth(timing.star,3200,t));
  return {stage,labels:1-smooth(0,700,t),reveal:smooth(timing.journey,timing.reveal,t),copy:smooth(timing.reveal,timing.arrival,t),
    snow:smooth(1050,1900,t),far:smooth(950,1500,t)*(1-smooth(2850,3750,t)),near:smooth(1500,1900,t)*(1-smooth(3550,4050,t)),
    farX:mix(36,-100,smooth(1100,3800,t)),nearX:mix(view.width*1.08,-view.width*1.65,smooth(1550,4000,t)),
    star:{point:t<timing.star?starPath(t,origin,view):anchor,warm:smooth(650,timing.star,t),alpha:(t>0?1:0)*(1-smooth(3370,3800,t)),trail:1-smooth(790,timing.star,t)},
  };
}
export const contactSeed=(value:number)=>{const n=Math.sin(value*127.1+311.7)*43758.5453;return n-Math.floor(n);};
