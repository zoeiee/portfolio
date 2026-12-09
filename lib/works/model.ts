import { WORKS_PROJECTS, type Project, type ProjectContent } from "../../data/projects.ts";

export const SECTION = { width: 1800, height: 1125, entryMs: 2240, travelMs: 1380, depthMs: 620, exitMs: 420 } as const;
export const GEOLOGY_ART = "/images/works/beneath-mountains-night.webp";
export const LAYER_IDS = ["overview", "question", "foundations", "method", "implementation", "results", "reflection"] as const;
export type LayerId = typeof LAYER_IDS[number];
export type WorksRoute = { project: Project | null; layer: LayerId };
export type Chamber = { project: Project; x:number; y:number; width:number; height:number; variant:number };
export type Pose = { x:number; y:number; scale:number };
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
export function cameraPose(chamber: Chamber | undefined, view: {width:number;height:number}, mapScale:number, scroll: {x:number;y:number}, layer: LayerId = "overview"): Pose {
  if (!chamber) return { x:0, y:0, scale:mapScale };
  const base = Math.max(view.width / (chamber.width*.92), view.height / (chamber.height*1.28));
  const scale = base * (layer === "overview" ? 1 : 1.16);
  const offset = layer === "overview" ? 0 : (LAYER_IDS.indexOf(layer)%2 === 0 ? -.035 : .035)*view.width;
  return { x: scroll.x+view.width*.5 - chamber.x*scale+offset, y:scroll.y+view.height*.52 - chamber.y*scale, scale };
}
export const poseTransform = (pose: Pose) => `translate3d(${pose.x}px,${pose.y}px,0) scale(${pose.scale})`;
export const smooth = (p:number) => { const t=Math.min(1,Math.max(0,p)); return t*t*t*(t*(t*6-15)+10); };
