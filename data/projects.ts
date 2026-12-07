/** Add only real work you are ready to publish. The live archive is deliberately empty. */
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
  id:string;slug:string;title:string;description:string;category:ProjectCategory;year:number;
  technologies?:readonly string[];
  problem?:ProjectContent;approach?:ProjectContent;implementation?:ProjectContent;
  results?:ProjectContent;limitations?:ProjectContent;
  images?:readonly ProjectImage[];charts?:readonly ProjectChart[];
  repositoryUrl?:string;demoUrl?:string;documentationUrl?:string;
}

export const PUBLISHED_PROJECTS:readonly Project[] = [];
