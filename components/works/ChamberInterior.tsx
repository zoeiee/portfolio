import type { Project } from "@/data/projects";
import { projectLayers, projectLinks, type LayerId } from "@/lib/works/model";
import { ProjectContent, ProjectFigure, ProjectPlot } from "./ProjectContent";
import { useRef, useEffect } from "react";

export function ChamberInterior({project, layer, active, variant, onLayer}: {
  project:Project; layer:LayerId; active:boolean; variant:number;
  onLayer:(id:LayerId)=>void;
}) {
  const layers=projectLayers(project), chosen=layers.find(item=>item.id===layer)??layers[0];
  const title=useRef<HTMLHeadingElement>(null), reader=useRef<HTMLDivElement>(null);
  const overview=layer==="overview", details=layers.slice(1);
  useEffect(()=>{if(active){title.current?.focus({preventScroll:true});if(reader.current)reader.current.scrollTop=0;}},[active,project.id,layer]);
  return <div className="chamber-interior" data-layer={layer} data-variant={variant} aria-hidden={!active || undefined} inert={!active || undefined}>
    {overview ? <>
      <div className="chamber-overview">
        {project.category&&<span className="chamber-kicker">{project.category}</span>}
        <h3 ref={title} tabIndex={-1}>{project.title}</h3>
        {(project.summary||project.description)&&<p>{project.summary??project.description}</p>}
        {projectLinks(project).length>0&&<nav aria-label="Project resources">{projectLinks(project).map(link=><a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer">{link.label} ↗</a>)}</nav>}
      </div>
      <nav className="research-seams" aria-label={`Explore ${project.title} layers`}>
        {details.map((item,i)=><button key={item.id} data-seam={i} className="research-seam" aria-label={`Explore ${item.label}`} onClick={()=>onLayer(item.id)}>
          {item.label}
        </button>)}
      </nav>
    </> : <>
      <div className="layer-reading" ref={reader} role="region" aria-label={`${chosen.label} for ${project.title}`} tabIndex={0}>
        <p className="layer-reference">{project.title}</p>
        <h3 ref={title} tabIndex={-1}>{chosen.label}</h3>
        {chosen.fields.map(field=><section key={field.key}>{chosen.fields.length>1&&<h4>{field.label}</h4>}<ProjectContent content={field.content}/></section>)}
        {chosen.id==="results"&&<>{project.images?.map(image=><ProjectFigure key={image.src} image={image}/>)}{project.charts?.map(chart=><ProjectPlot key={chart.title} chart={chart}/>)}</>}
      </div>
    </>}
  </div>;
}
