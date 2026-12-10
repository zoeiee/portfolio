import type { Chamber } from "@/lib/works/model";
import { chamberFrame, GEOLOGY_ART, portalClip, SECTION, type WorksRoute } from "@/lib/works/model";

export function MountainSection({ chambers, height, active, onEnter, onFrame, detailFor }: {
  chambers:readonly Chamber[]; height:number; active:boolean;
  detailFor:(project:WorksRoute["project"])=>string;
  onEnter:(chamber:Chamber)=>void; onFrame:(chamber:Chamber)=>void;
}) {
  return <>
    {height>SECTION.height&&<div className="geology-floor" aria-hidden="true" style={{top:1045,height:height-1045}}>
      {/* A single connected lower-rock extension avoids repeated image bands. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/works/underground-lower-rock.webp" width="1800" height="900" alt="" draggable={false}/>
    </div>}
    {chambers.length > 2 && <svg className="extended-strata" width={SECTION.width} height={height} viewBox={`0 0 ${SECTION.width} ${height}`} aria-hidden="true">
      {chambers.slice(2).map(chamber=><g key={chamber.project.id} transform={`translate(${chamber.x},${chamber.y}) scale(${chamber.width/420},${chamber.height/190})`}>
        <path d="M-223 23q-12-51 34-75l19-23 37 1q51-29 93-16 42-17 82-3l41-9 23 17 34-1 17 22q38 10 42 38l27 19-15 29-24 14-12 24-35-2-28 17-29-6-41 12-38-9-38 2-24-15-36 5-23-15-30-2Z" fill="#172b33" stroke="#526c73" strokeWidth="3"/>
        <path d="M-197 22q-1-35 40-53l26-25 27 1 45-14 31 4 35-10 25 5 37-5 28 17 30-1 15 22 27 9 10 22-15 22-30 6-21 19-34-4-35 13-35-8-33 3-26-12-26 5-35-12-26 1Z" fill="#343330" stroke="#526c73" strokeWidth="1.3"/>
        <path d="M-208 4l23-18-3-13m15-4 4-18 21-12m-5 103 33 5 15-5m-112-1 21 6 13-4m221-87 9 11 2 16m23 21-12 17m-13 11-20 8" fill="none" stroke="#526c73" strokeWidth="1.2"/>
      </g>)}
    </svg>}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img className="geology-plate" src={GEOLOGY_ART} width="1800" height="1125" alt="Geological strata and two chambers beneath the original homepage Himalayan landscape." decoding="async" draggable={false}/>
    {chambers.map(chamber=>{const frame=chamberFrame(chamber);return <div key={chamber.project.id} className="chamber-portal" data-portal={chamber.project.id} aria-hidden="true" style={{...frame,clipPath:portalClip(chamber)}}>
      {/* The close-up already occupies this cavity before the camera approaches it. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={detailFor(chamber.project)} width="1600" height="1000" alt="" decoding="async" draggable={false}/>
    </div>;})}
    <p className="archive-ending" style={{top:height-65}}>More projects upcoming.</p>
    <nav className="chamber-map" aria-label="Project chambers" inert={!active || undefined} aria-hidden={!active || undefined}>
      {chambers.map((chamber,i)=><button key={chamber.project.id} className="chamber-entry" data-chamber={chamber.project.id}
        style={{left:chamber.x,top:chamber.y,width:chamber.width*.85,height:chamber.height*.85}}
        onFocus={()=>onFrame(chamber)} onClick={()=>onEnter(chamber)} aria-label={`Enter ${chamber.project.title} chamber`}>
        <span className="chamber-number">{String(i+1).padStart(2,"0")}</span>
        <span className="chamber-title">{chamber.project.title}</span>
        <span className="chamber-invitation">enter the chamber <span aria-hidden="true">↘</span></span>
      </button>)}
    </nav>
  </>;
}
