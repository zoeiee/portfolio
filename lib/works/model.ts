import { WORKS_PROJECTS, type Project, type ProjectContent } from "../../data/projects.ts";

export const SECTION = { width: 1800, height: 1125, entryMs: 3200, travelMs: 1800, depthMs: 740, exitMs: 2400 } as const;
export const SURFACE_PANORAMA = "/images/works/surface-winter-palette.webp";
export const GEOLOGY_ART = "/images/works/underground-continuous.webp";
/** The unchanged homepage photograph has one permanent position in this world.
 * Its screen rectangle gives the inverse camera for HOME_VIEW at any size. */
export const SURFACE = { left:450, top:-200, width:900 } as const;
export const LAYER_IDS = ["overview", "question", "foundations", "method", "implementation", "results", "reflection"] as const;
export type LayerId = typeof LAYER_IDS[number];
export type WorksRoute = { project: Project | null; layer: LayerId };
export type Chamber = { project: Project; x:number; y:number; width:number; height:number; variant:number };
export type Pose = { x:number; y:number; scale:number };
export type View = { width:number; height:number };
export const surfaceRoute: WorksRoute = { project: null, layer: "overview" };

/** Two cavities in the original plate; subsequent entries cut into deeper strata.
 * Appending work never moves existing chambers. An explicit project.chamber
 * position can override a placement without creating another UI template. */
export function placeChambers(projects: readonly Project[]): Chamber[] {
  return projects.map((project, i) => {
    const base = i === 0 ? { x:520, y:625, width:480, height:190 } : i === 1 ? { x:1250, y:853, width:530, height:225 } : {
      x: [350, 900, 1435][(i-2)%3], y: 1205 + Math.floor((i-2)/3)*315 + ((i-2)%3 === 1 ? 38 : 0), width: 390, height: 190,
    };
    return { project, ...base, ...project.chamber, variant: i % 3 };
  });
}
export function sectionHeight(chambers: readonly Chamber[]) {
  return Math.max(SECTION.height, ...chambers.map(c => c.y+c.height/2+105));
}
export function readWorksRoute(hash: string, projects: readonly Project[] = WORKS_PROJECTS): WorksRoute {
  const match = hash.match(/^#works(?:\/([^/]+))?(?:\/([^/]+))?$/);
  const project = projects.find(p => p.slug === match?.[1]);
  if (!project) return surfaceRoute;
  return { project, layer: projectLayers(project).find(layer => layer.id === match?.[2])?.id ?? "overview" };
}
export function worksPath(route: WorksRoute) {
  return route.project ? `#works/${route.project.slug}${route.layer !== "overview" ? `/${route.layer}` : ""}` : "#works";
}
export function parentRoute(route: WorksRoute): WorksRoute | null {
  return route.project ? route.layer === "overview" ? surfaceRoute : { project:route.project, layer:"overview" } : null;
}
export function safeLink(value: string | undefined) {
  if (!value) return undefined;
  try { const url = new URL(value); return ["https:", "http:"].includes(url.protocol) ? url.href : undefined; } catch { return undefined; }
}
export function projectLinks(project: Project) {
  return ([["Repository", project.repositoryUrl], ["Live project", project.demoUrl], ["Documentation", project.documentationUrl]] as const)
    .flatMap(([label,url]) => { const href = safeLink(url); return href ? [{label,href}] : []; });
}
export const hasContent = (content: ProjectContent | undefined) => typeof content === "string" ? Boolean(content.trim()) : Boolean(content?.length);
export function projectLayers(project: Project) {
  const definitions = [
    { id:"overview" as const, label:"Overview", fields:[] },
    { id:"question" as const, label:"Question", fields:[["question","Core question"],["problem","Problem"],["motivation","Motivation"]] },
    { id:"foundations" as const, label:"Foundations", fields:[["theory","Theory"],["derivations","Derivations"]] },
    { id:"method" as const, label:"Method", fields:[["methodology","Methodology"],["approach","Approach"],["algorithms","Algorithms"]] },
    { id:"implementation" as const, label:"Implementation", fields:[["implementation","Implementation"],["datasets","Data"]] },
    { id:"results" as const, label:"Evidence", fields:[["results","Results"],["evaluation","Evaluation"],["metrics","Metrics"]] },
    { id:"reflection" as const, label:"Reflection", fields:[["reflection","Reflection"],["limitations","Limitations"],["futureImprovements","Future work"],["references","References"]] },
  ];
  return definitions.map(layer => ({...layer, fields: layer.fields.flatMap(([key,label]) => {
    const content = project[key as keyof Project] as ProjectContent | undefined;
    return hasContent(content) ? [{key,label,content:content!}] : [];
  })})).filter(layer => layer.id === "overview" || project.placeholder || layer.fields.length || (layer.id === "results" && Boolean(project.images?.length || project.charts?.length)));
}
export function surfacePanoramaRect(photo:{left:number;top:number;width:number;height:number}) {
  return {left:photo.left-photo.width/2,top:photo.top,width:photo.width*2,height:photo.height};
}
export function homeCamera(photo: {left:number;top:number;width:number}): Pose {
  const scale=photo.width/SURFACE.width;
  return { x:photo.left-SURFACE.left*scale, y:photo.top-SURFACE.top*scale, scale };
}
export function overviewScale(view:View, home:Pose) {
  // Portrait keeps a real pullback too, with native panning rather than a
  // switch to another landscape or an unreadably tiny complete map.
  return Math.min(Math.max(view.width/SECTION.width,view.height/SECTION.height),home.scale*.76);
}
export const surfaceDepthScale=(home:Pose,mapScale:number)=>Math.min(1.65,home.scale/mapScale*.86);
/** The distant surface and near geology share one timeline. Compensating
 * projection avoids a slight initial zoom-in/return overshoot from interpolating
 * their scales independently. Samples are prepared once, never per frame. */
export function cameraFlight(from:Pose,to:Pose,fromDepth:number,toDepth:number) {
  return Array.from({length:25},(_,i)=>{
    const t=i/24,scale=from.scale+(to.scale-from.scale)*t;
    const projection=from.scale*fromDepth+(to.scale*toDepth-from.scale*fromDepth)*t;
    return {offset:t,pose:{x:from.x+(to.x-from.x)*t,y:from.y+(to.y-from.y)*t,scale},depth:projection/scale};
  });
}
export function chamberFrame(chamber:Chamber) {
  // Match the practical lights/rock lips in the two existing plates. Future
  // chambers reuse a geometry variant or provide their own art/placement.
  const width=chamber.width*(chamber.variant%2===0?1.2:1.575), height=width/1.6;
  return {left:chamber.x-width/2,top:chamber.y-height/2,width,height};
}
export function portalClip(chamber:Chamber, open=false) {
  const points=chamber.variant%2===0
    ? [[7,59],[10,41],[20,28],[36,21],[57,20],[76,27],[89,39],[94,55],[86,69],[65,78],[40,79],[20,73]]
    : [[7,56],[13,39],[25,26],[44,20],[66,22],[83,31],[93,48],[90,64],[78,75],[56,81],[32,77],[16,69]];
  // Sample an irregular curved contour rather than a visible polygonal hole.
  const contour=points.flatMap((point,i)=>Array.from({length:4},(_,step)=>{
    const a=points[(i+points.length-1)%points.length],b=point,c=points[(i+1)%points.length],d=points[(i+2)%points.length],t=step/4;
    return [0,1].map(axis=>.5*(2*b[axis]+(-a[axis]+c[axis])*t+(2*a[axis]-5*b[axis]+4*c[axis]-d[axis])*t*t+(-a[axis]+3*b[axis]-3*c[axis]+d[axis])*t*t*t));
  }));
  return `polygon(${contour.map(([x,y])=>`${50+(x-50)*(open?6:1)}% ${50+(y-50)*(open?6:1)}%`).join(",")})`;
}
export function cameraPose(chamber: Chamber | undefined, view: View, mapScale:number, scroll: {x:number;y:number}, layer: LayerId = "overview"): Pose {
  if (!chamber) return { x:0, y:0, scale:mapScale };
  const frame=chamberFrame(chamber);
  const base = Math.max(view.width/(frame.width*.94),view.height/(frame.height*.94));
  const scale = base * (layer === "overview" ? 1 : 1.16);
  const offset = layer === "overview" ? 0 : (LAYER_IDS.indexOf(layer)%2 === 0 ? -.035 : .035)*view.width;
  const visibleWidth=view.width/base;
  // Leave the outer lights at the edges so portrait text sits on dark stone.
  const focusX=view.height>view.width
    ? frame.left+(frame.width-visibleWidth)*(chamber.variant%2===0?.30:.70)+visibleWidth/2
    : chamber.x;
  return { x: scroll.x+view.width*.5 - focusX*scale+offset, y:scroll.y+view.height*.5 - chamber.y*scale, scale };
}
export const poseTransform = (pose: Pose) => `translate3d(${pose.x}px,${pose.y}px,0) scale(${pose.scale})`;
export const smooth = (p:number) => { const t=Math.min(1,Math.max(0,p)); return t*t*t*(t*(t*6-15)+10); };
