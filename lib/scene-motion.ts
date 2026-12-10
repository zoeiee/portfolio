import { cloneAurora } from "./aurora/renderer";
/** Match the held homepage phase when its already painted sky is cloned.
 * This runs once at entry, never in an animation frame. */
export function syncSkyMotion(source:HTMLElement,copy:HTMLElement,freeze=false) {
  for(const selector of [".painted-sky-motion",".painted-clouds-motion"]){
    const original=source.querySelector<HTMLElement>(selector)?.getAnimations()??[];
    const cloned=copy.querySelector<HTMLElement>(selector)?.getAnimations()??[];
    cloned.forEach((animation,i)=>{if(original[i]?.currentTime!==null&&original[i]?.currentTime!==undefined)animation.currentTime=original[i].currentTime;if(freeze)animation.pause();});
  }
  cloneAurora(source,copy,freeze);
}
