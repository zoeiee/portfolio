import type { Project } from "@/data/projects";
import { useRef, useEffect } from "react";

export function ChamberInterior({project, active, variant}: {
  project:Project; active:boolean; variant:number;
}) {
  const title=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{if(active)title.current?.focus({preventScroll:true});},[active,project.id]);
  return <div className="chamber-interior" data-variant={variant} aria-hidden={!active || undefined} inert={!active || undefined}>
    <div className="chamber-overview">
      <h3 ref={title} tabIndex={-1}>{project.title}</h3>
    </div>
  </div>;
}
