import type { Project, ProjectContent } from "../../data/projects.ts";

export const NOTEBOOK={grid:21,majorEvery:5,turnMs:920,entryMs:2800,breakpoint:760,strips:22,exitMs:340} as const;
export type ProjectSection="problem"|"approach"|"implementation"|"results"|"limitations"|"references"|"visuals";
export type NotebookPage = {id:string;kind:"intro"|"archive"|"cover"|"end"} | {id:string;kind:"index";projects:readonly Project[];startIndex:number} | {id:string;kind:"project";project:Project;section?:ProjectSection};
export const SECTION_TITLES:Record<ProjectSection,string>={problem:"The Question",approach:"The Approach",implementation:"The Work",results:"The Results",limitations:"Limitations & Reflections",references:"Code & References",visuals:"Figures & Notes"};
export const hasContent=(content:ProjectContent|undefined)=>typeof content==="string"?Boolean(content.trim()):Boolean(content?.length);
export function safeLink(value:string|undefined){if(!value)return undefined;try{const url=new URL(value);return ["https:","http:"].includes(url.protocol)?url.href:undefined;}catch{return undefined;}}
export function validateProjects(projects:readonly Project[]){
  const ids=new Set<string>(),slugs=new Set<string>();
  for(const p of projects){if(!p.id||!p.title.trim()||!p.description.trim()||!/^[-a-z0-9]+$/.test(p.slug)||!Number.isInteger(p.year)||p.year<1900||p.year>2100)throw new Error("Project metadata is incomplete or invalid.");if(ids.has(p.id)||slugs.has(p.slug))throw new Error("Project IDs and slugs must be unique.");ids.add(p.id);slugs.add(p.slug);}
}
export function buildNotebookPages(projects:readonly Project[]):NotebookPage[]{
  validateProjects(projects);
  if(!projects.length)return [{id:"introduction",kind:"intro"},{id:"archive",kind:"archive"}];
  const pages:NotebookPage[]=[{id:"introduction",kind:"intro"}];
  for(let i=0;i<projects.length;i+=4)pages.push({id:`index-${i/4+1}`,kind:"index",projects:projects.slice(i,i+4),startIndex:i});
  for(const project of projects){
    pages.push({id:project.slug,kind:"project",project});
    for(const section of ["approach","implementation","results","limitations"] as const)if(hasContent(project[section]))pages.push({id:`${project.slug}-${section}`,kind:"project",project,section});
    if(project.images?.length||project.charts?.length)pages.push({id:`${project.slug}-figures`,kind:"project",project,section:"visuals"});
    if([project.repositoryUrl,project.demoUrl,project.documentationUrl].some(safeLink))pages.push({id:`${project.slug}-references`,kind:"project",project,section:"references"});
  }
  if(pages.length%2)pages.push({id:"end",kind:"end"});return pages;
}
export function nextPage(cursor:number,direction:1|-1,count:number,mobile:boolean){
  if(direction===1)return cursor===-1?0:cursor+(mobile?1:2)<count?cursor+(mobile?1:2):null;
  return cursor===-1?null:cursor===0?-1:Math.max(0,cursor-(mobile?1:2));
}
export function resolvePage(id:string|undefined,pages:readonly NotebookPage[],mobile:boolean){
  if(id==="cover")return -1;const index=pages.findIndex(page=>page.id===id);return index<0?0:mobile?index:Math.floor(index/2)*2;
}
export function visiblePages(cursor:number,pages:readonly NotebookPage[],mobile:boolean):{left:NotebookPage|null;right:NotebookPage|null}{
  if(cursor===-1)return {left:null,right:{id:"cover",kind:"cover"}};
  return mobile?{left:null,right:pages[cursor]||null}:{left:pages[cursor]||null,right:pages[cursor+1]||null};
}
export const ease=(value:number)=>{const p=Math.max(0,Math.min(1,value));return p*p*p*(p*(p*6-15)+10);};
/** Analytic integral of the bending tangent: neighbouring strips share edges. */
export function curlPoint(u:number,width:number,progress:number){
  const p=ease(progress),bend=Math.sin(p*Math.PI)*.86,rotation=p*Math.PI-bend*.46;
  const angle=rotation+bend*u/width;
  const x=bend<.00001?u*Math.cos(rotation):width/bend*(Math.sin(angle)-Math.sin(rotation));
  const z=bend<.00001?u*Math.sin(rotation):width/bend*(Math.cos(rotation)-Math.cos(angle));
  return {x,z,angle};
}
