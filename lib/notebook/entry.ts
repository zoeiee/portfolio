import { SCENE } from "../scene-config.ts";
import { getSceneGeometry,ridgeYAt,seededRandom } from "../scene-math.ts";
import { ease } from "./model.ts";

export const segment=(time:number,start:number,end:number)=>ease((time-start)/(end-start));
export function notebookEntryFrame(time:number){return {
  labels:1-segment(time,160,650),points:segment(time,240,900),math:segment(time,310,1050)*(1-segment(time,2140,2600)),
  grid:segment(time,620,1350),paper:segment(time,1000,1630),fold:segment(time,1420,2530),
  field:1-segment(time,2300,2770),book:segment(time,2210,2740),environment:segment(time,1430,1930),
  stage:time<310?"settling":time<1000?"mathematics":time<1630?"graph-paper":time<2530?"folding":"opening",
};}
/** Same seed and density as the approved sky; do not change its engine. */
export function notebookStars(width:number,height:number){
  const geometry=getSceneGeometry(width,height),random=seededRandom(SCENE.stars.seed),count=geometry.mobile?SCENE.stars.mobile:SCENE.stars.desktop;
  const points:{x:number;y:number;alpha:number;radius:number}[]=[];
  for(let attempt=0;points.length<count&&attempt<count*25;attempt++){
    const x=random()*width,y=random()*Math.max(0,ridgeYAt(x,geometry.ridge)-24),nx=x/width,ny=y/height;
    const passage=(cx:number,cy:number,sx:number,sy:number)=>Math.exp(-(((nx-cx)/sx)**2+((ny-cy)/sy)**2));
    const density=(.32+.42*passage(.76,.28,.27,.25)+.18*passage(.16,.12,.2,.16))*(1-.85*passage(.49,.38,.22,.13));
    if(random()>density)continue;const pigment=random()**2.8;random();random();random();random();
    points.push({x,y,alpha:.08+pigment*.64,radius:.25+pigment*.95});
  }return points;
}
