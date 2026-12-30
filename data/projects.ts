export type ProjectCategory = "Fintech · Data analysis" | "Bio · Machine learning" | "Data Analytics" | "Business Analytics" | "Financial Analytics" | "Machine Learning" | "Computational Science" | "Scientific Research" | "Other";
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

const fintech = "Fintech · Data analysis";
const bio = "Bio · Machine learning";

function resources(repo:string, report:string) {
  const repositoryUrl = `https://github.com/zoeiee/${repo}`;
  return { repositoryUrl, documentationUrl: `${repositoryUrl}/blob/main/reports/${report}.md` };
}

export const WORKS_PROJECTS: readonly Project[] = [
  {
    id: "upi-payments", slug: "upi-payments", title: "UPI Payments", category: fintech,
    summary: "I used monthly NPCI data to compare banks by how often UPI payments failed for technical reasons and how many attempts that affected.",
    results: "In November 2026, 10 of the 50 listed remitter banks accounted for 80% of estimated technical declines.",
    technologies: ["Python", "PostgreSQL", "ECharts"],
    ...resources("UPI-Payment-Intelligence", "operations_review"),
  },
  {
    id: "credit-card-risk", slug: "credit-card-risk", title: "Credit Card Risk", category: fintech,
    summary: "For Folio, I tested how much six months of repayment history could tell us about future defaults on 6,000 held-out credit card accounts in Taiwan.",
    results: "With 1,200 reviews, gradient boosting identified 670 recorded defaults. Ranking by the latest payment delay identified 610.",
    technologies: ["scikit-learn", "PostgreSQL", "React"],
    ...resources("Credit-Card-Risk-Intelligence-System", "credit_risk_study"),
  },
  {
    id: "complaint-desk", slug: "complaint-desk", title: "Complaint Desk", category: fintech,
    chamber: { x: 500, y: 1150, width: 465 },
    summary: "I analysed 843,437 US consumer finance complaints to see which issues were taking up a growing share of reports.",
    results: "With five investigations a month, ranking by changes in issue share flagged 35 of 136 later increases. Ranking by volume flagged 21.",
    technologies: ["Python", "PostgreSQL", "FastAPI"],
    ...resources("Financial-Consumer-Complaint-Intelligence", "complaint_intelligence"),
  },
  {
    id: "nuclei-analysis", slug: "nuclei-analysis", title: "Nuclei Analysis", category: bio,
    chamber: { x: 1250, y: 1240, width: 450 },
    summary: "I compared classical watershed segmentation with a boundary-aware U-Net to separate touching nuclei and measure their area in microscopy images.",
    results: "The hybrid led on Stage 1. On Stage 2, watershed scored higher for detection, but the hybrid estimated area more accurately for nuclei both found.",
    technologies: ["Python", "PyTorch", "U-Net"],
    ...resources("Nuclei-Quantification-Intelligence-", "scientific_report"),
  },
  {
    id: "ecg-reliability", slug: "ecg-reliability", title: "ECG Reliability", category: bio,
    chamber: { x: 555, y: 1450, width: 455 },
    summary: "I trained 1D neural networks on 12-lead ECGs and tested whether uncertainty could help select recordings for review.",
    results: "With 432 of 2,158 ECGs set aside, the residual model’s label error was 9.04% on the retained set, compared with 11.91% after random selection.",
    technologies: ["PyTorch", "WFDB", "React"],
    ...resources("ECG-Reliability-Model-Test", "study"),
  },
  {
    id: "phenoatlas", slug: "phenoatlas", title: "PhenoAtlas", category: bio,
    chamber: { x: 1195, y: 1550, width: 425 },
    summary: "I used cell shape and texture to predict drug mechanism annotations for 103 treatments, testing compounds the model had never seen.",
    results: "Logistic regression matched 93 annotations. When I also excluded data from the same experimental week, that fell to 52.",
    technologies: ["CellProfiler", "Python", "Logistic regression"],
    ...resources("Drug-Phenotype-Analysis", "scientific_report"),
  },
];
