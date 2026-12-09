import type { Project } from "@/data/projects";
import { projectLayers, projectLinks, type LayerId } from "@/lib/works/model";
import { ProjectContent, ProjectFigure, ProjectPlot } from "./ProjectContent";
import { useRef, useEffect } from "react";

export function ChamberInterior({project, layer, active, variant, onLayer, onOverview}: {
  project:Project; layer:LayerId; active:boolean; variant:number;
  onLayer:(id:LayerId)=>void; onOverview:()=>void;
}) {
  const layers=projectLayers(project), chosen=layers.find(item=>item.id===layer)??layers[0];
  const title=useRef<HTMLHeadingElement>(null), reader=useRef<HTMLDivElement>(null);
  const overview=layer==="overview", details=layers.slice(1), next=layers[layers.findIndex(item=>item.id===layer)+1];
  useEffect(()=>{if(active){title.current?.focus({preventScroll:true});if(reader.current)reader.current.scrollTop=0;}},[active,project.id,layer]);
  return <div className="chamber-interior" data-layer={layer} data-variant={variant} aria-hidden={!active || undefined} inert={!active || undefined}>
    {overview ? <>
      <svg className="thinking-seams" viewBox="0 0 1000 700" preserveAspectRatio="none" aria-hidden="true">
        <path d={variant%2===0 ? "M500 294q-101-54-252-110m256 109q110-89 237-96M483 354q-143 12-299 25m331-19q174-8 308 31M480 418q-73 100-179 142m220-142q125 116 226 159" : "M500 294q-160 4-272-77m278 81q149-22 251-117M483 354q-179 14-328 87m366-81q178-29 293-1M480 418q-86 142-157 172m198-172q172 75 197 164"} fill="none" stroke="currentColor" strokeWidth=".8" strokeDasharray="3 6"/>
      </svg>
      <div className="chamber-overview">
        <span className="chamber-kicker">{project.placeholder?"A chamber for future work":project.category??"A work in depth"}</span>
        <h3 ref={title} tabIndex={-1}>{project.title}</h3>
        <p>{project.summary??project.description??(project.placeholder?"This project has not been published yet.":"")}</p>
        {projectLinks(project).length>0&&<nav aria-label="Project resources">{projectLinks(project).map(link=><a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer">{link.label} ↗</a>)}</nav>}
      </div>
      <nav className="research-seams" aria-label={`Explore ${project.title} layers`}>
        {details.map((item,i)=><button key={item.id} data-seam={i} className="research-seam" aria-label={`Explore ${item.label}`} onClick={()=>onLayer(item.id)}>
          <span aria-hidden="true">{["I","II","III","IV","V","VI"][i]}</span><span>{item.label}</span><span className="seam-arrow" aria-hidden="true">↘</span>
        </button>)}
      </nav>
      <p className="chamber-depth-hint">Follow a seam to look deeper.</p>
    </> : <>
      <div className="layer-reading" ref={reader} role="region" aria-label={`${chosen.label} for ${project.title}`} tabIndex={0}>
        <p className="layer-reference">{project.title} <span aria-hidden="true">/</span> {String(layers.indexOf(chosen)).padStart(2,"0")}</p>
        <h3 ref={title} tabIndex={-1}>{chosen.label}</h3>
        {chosen.fields.length ? chosen.fields.map(field=><section key={field.key}>{chosen.fields.length>1&&<h4>{field.label}</h4>}<ProjectContent content={field.content}/></section>) : <p className="unwritten-layer">{project.placeholder ? "This layer is reserved for the project’s "+({question:"question and motivation",foundations:"theory and derivations",method:"method and reasoning",implementation:"implementation and experiments",results:"results and evaluation",reflection:"limitations and reflections"}[layer])+". No project content has been added yet." : ""}</p>}
        {chosen.id==="results"&&<>{project.images?.map(image=><ProjectFigure key={image.src} image={image}/>)}{project.charts?.map(chart=><ProjectPlot key={chart.title} chart={chart}/>)}</>}
      </div>
      <nav className="layer-progression" aria-label="Explore deeper">
        <button onClick={onOverview}>↶ whole chamber</button>
        {next&&<button onClick={()=>onLayer(next.id)}>{next.label} <span aria-hidden="true">→</span></button>}
      </nav>
    </>}
  </div>;
}
