import type { Project, ProjectContent } from "../../data/projects.ts";

export const NOTEBOOK = { grid: 17, entryMs: 2800, exitMs: 340 } as const;

export function hasContent(content: ProjectContent | undefined) {
  return typeof content === "string" ? Boolean(content.trim()) : Boolean(content?.length);
}

export function safeLink(value: string | undefined) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export const boardSections = [
  { id: "question", label: "Question & theory", fields: [["problem", "Problem"], ["motivation", "Motivation"], ["theory", "Background theory"]] },
  { id: "method", label: "Method & derivations", fields: [["approach", "Methodology"], ["derivations", "Derivations"], ["algorithms", "Algorithms"]] },
  { id: "implementation", label: "Implementation & data", fields: [["implementation", "Implementation"], ["datasets", "Datasets"]] },
  { id: "results", label: "Results & references", fields: [["results", "Results"], ["metrics", "Evaluation"], ["limitations", "Limitations"], ["references", "References"]] },
] as const;

export const boardExamples = [
  { id: "geometry", label: "Residuals and least squares" },
  { id: "motion", label: "Small example and residual plot" },
  { id: "models", label: "Projection and matrix form" },
  { id: "numerics", label: "Changing the basis and centering" },
] as const;

export function boardRegionIds(project: Project): string[] {
  return project.placeholder ? boardExamples.map(item => item.id) : boardSections.filter(section => section.fields.some(([key]) => hasContent(project[key])) ||
    (section.id === "results" && Boolean(project.images?.length || project.charts?.length || projectLinks(project).length))).map(section => section.id);
}

export function projectLinks(project: Project) {
  return ([["Repository", project.repositoryUrl], ["Live demonstration", project.demoUrl], ["Documentation", project.documentationUrl]] as const)
    .flatMap(([label, url]) => { const href = safeLink(url); return href ? [{ label, href }] : []; });
}

export function ease(value: number) {
  const p = Math.max(0, Math.min(1, value));
  return p * p * p * (p * (p * 6 - 15) + 10);
}
