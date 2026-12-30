import type { Project } from "@/data/projects";
import { projectLinks } from "@/lib/works/model";
import { useRef, useEffect } from "react";
import { ProjectContent } from "./ProjectContent";

export function ChamberInterior({project, active, variant}: {
  project:Project; active:boolean; variant:number;
}) {
  const title=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{if(active)title.current?.focus({preventScroll:true});},[active,project.id]);
  return <div className="chamber-interior" data-variant={variant} aria-hidden={!active || undefined} inert={!active || undefined}>
    <div className="chamber-overview">
      <span className="chamber-kicker">{project.category}</span>
      <h3 ref={title} tabIndex={-1}>{project.title}</h3>
      <p>{project.summary}</p>
      {project.results && <ProjectContent content={project.results}/>}
      <p className="chamber-tools">{project.technologies?.join(" · ")}</p>
      <nav aria-label={`${project.title} resources`}>
        {projectLinks(project).map(link=><a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer">
          {link.label === "Documentation" ? "Read report" : "GitHub"} <span aria-hidden="true">↗</span>
        </a>)}
      </nav>
    </div>
  </div>;
}
