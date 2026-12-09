/** Add real work to PUBLISHED_PROJECTS or replace the two temporary slots. */
export type ProjectCategory = "Data Analytics" | "Business Analytics" | "Financial Analytics" | "Machine Learning" | "Computational Science" | "Scientific Research" | "Other";
export type ProjectImage = { src:string; alt:string; caption?:string; width?:number; height?:number };
export type ProjectChart = { title:string; kind:"line"|"scatter"|"bar"; xLabel:string; yLabel:string; points:readonly {x:number;y:number}[]; caption?:string };
export type ProjectBlock =
  | {type:"text";text:string}
  | {type:"equation";expression:string;description:string}
  | {type:"image";image:ProjectImage}
  | {type:"chart";chart:ProjectChart}
  | {type:"table";caption:string;columns:readonly string[];rows:readonly (readonly (string|number)[])[]}
  | {type:"code";code:string;language?:string}
  | {type:"diagram";title:string;nodes:readonly {id:string;label:string;x:number;y:number}[];edges:readonly {from:string;to:string;label?:string}[]};
export type ProjectContent = string | readonly ProjectBlock[];
export interface Project {
  id:string;slug:string;title:string;description?:string;summary?:string;category?:ProjectCategory;year?:number; placeholder?:boolean;
  technologies?:readonly string[];
  /** Optional local close-up illustration for this project’s chamber. */
  chamberArtwork?:string;
  /** Optional art-directed position in the geological section (1800 × 1125 units). */
  chamber?: { x:number; y:number; width?:number; height?:number };
  question?:ProjectContent;methodology?:ProjectContent;evaluation?:ProjectContent;reflection?:ProjectContent;futureImprovements?:ProjectContent;
  problem?:ProjectContent;motivation?:ProjectContent;theory?:ProjectContent;
  approach?:ProjectContent;derivations?:ProjectContent;algorithms?:ProjectContent;
  implementation?:ProjectContent;datasets?:ProjectContent;metrics?:ProjectContent;references?:ProjectContent;
  results?:ProjectContent;limitations?:ProjectContent;
  images?:readonly ProjectImage[];charts?:readonly ProjectChart[];
  repositoryUrl?:string;demoUrl?:string;documentationUrl?:string;
}

export const PUBLISHED_PROJECTS:readonly Project[] = [];

export const TEMPORARY_PROJECTS: readonly Project[] = [
  { id: "project-1", slug: "project-1", title: "Project 1", placeholder: true },
  { id: "project-2", slug: "project-2", title: "Project 2", placeholder: true },
];

export const WORKS_PROJECTS = PUBLISHED_PROJECTS.length ? PUBLISHED_PROJECTS : TEMPORARY_PROJECTS;
