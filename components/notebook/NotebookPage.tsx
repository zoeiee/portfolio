import type { CSSProperties } from "react";
import type { NotebookPage as Page } from "@/lib/notebook/model";
import { SECTION_TITLES, hasContent, safeLink } from "@/lib/notebook/model";
import { MathematicalSketch } from "./MathematicalSketch";
import { ProjectContent,ProjectFigure,ProjectPlot } from "./ProjectContent";

export function NotebookPage({page,number,onProject,onIndex}:{page:Page|null;number?:number;onProject?:(slug:string)=>void;onIndex?:()=>void}){
  if(!page)return <div className="notebook-page notebook-absent" aria-hidden="true"/>;
  const cover=page.kind==="cover"||page.kind==="end";
  return <section className={`notebook-page ${cover?"notebook-cover":"graph-paper"} notebook-page-${page.kind}`} data-page-id={page.id} aria-label={cover?"Notebook cover":page.kind==="intro"?"My Works introduction":page.kind==="archive"?"Published project archive":page.kind==="index"?"Project index":page.kind==="project"?page.project.title:"Notebook"}>
    {cover?<div className="notebook-cover-title"><span className="notebook-overline">Aditi Jha</span><h2>My Works</h2><span className="cover-label">A research notebook</span><span className="cover-rule"/><span className="cover-grid-mark" aria-hidden="true">x · y</span></div>:<>
      <div className="notebook-running-head"><span>{page.kind==="intro"?"Aditi Jha / My Works":page.kind==="project"?page.project.category:"Project notebook"}</span><span>{page.kind==="project"?page.project.year:"No. 01"}</span></div>
      <div className="notebook-page-scroll" tabIndex={0}>
        {page.kind==="intro"&&<div className="notebook-introduction"><span className="pencil-note intro-note">a few things, worked out.</span><h2>My Works<span className="pencil-period">.</span></h2><p className="notebook-subtitle">Notes, experiments &amp;<br/>things I&apos;ve built.</p><div className="pencil-underline"/><div className="intro-plot"><MathematicalSketch/><span className="pencil-note plot-note">start with a question</span></div><span className="pencil-note margin-equation">f(−x) = f(x)</span></div>}
        {page.kind==="archive"&&<div className="notebook-empty"><div className="archive-label"><span>Published entries</span><span className="archive-count">00</span></div><p className="notebook-empty-message">Nothing published here yet.</p><div className="empty-plot"><MathematicalSketch kind="distribution"/><span className="pencil-note">a little room to think.</span></div><span className="notebook-empty-mark" aria-hidden="true">∴</span></div>}
        {page.kind==="index"&&<div className="notebook-index"><h2>Contents</h2><ol start={page.startIndex+1}>{page.projects.map((project,i)=><li key={project.id}><button onClick={()=>onProject?.(project.slug)}><span className="entry-number">{String(page.startIndex+i+1).padStart(2,"0")}</span><span><strong>{project.title}</strong><small>{project.category} · {project.year}</small><span className="index-description">{project.description}</span></span><span aria-hidden="true">↗</span></button></li>)}</ol></div>}
        {page.kind==="project"&&<article className="notebook-case-study"><button className="notebook-index-return" onClick={onIndex}>← Contents</button><h2>{page.section?SECTION_TITLES[page.section]:page.project.title}</h2>{page.section&&<p className="project-short-title">{page.project.title}</p>}
          {!page.section&&<><p className="project-description">{page.project.description}</p>{Boolean(page.project.technologies?.length)&&<p className="project-technologies">{page.project.technologies!.join(" / ")}</p>}{hasContent(page.project.problem)&&<><h3>The Question</h3><ProjectContent content={page.project.problem!}/></>}</>}
          {page.section&&["approach","implementation","results","limitations"].includes(page.section)&&<ProjectContent content={page.project[page.section as "approach"|"implementation"|"results"|"limitations"]!}/>}
          {page.section==="visuals"&&<>{page.project.images?.map((image,i)=><ProjectFigure key={i} image={image}/>)}{page.project.charts?.map((chart,i)=><ProjectPlot key={i} chart={chart}/>)}</>}
          {page.section==="references"&&<ul className="notebook-references">{([["Repository",page.project.repositoryUrl],["Live demo",page.project.demoUrl],["Documentation",page.project.documentationUrl]] as const).map(([label,url])=>safeLink(url)&&<li key={label}><a href={safeLink(url)} target="_blank" rel="noreferrer">{label} ↗</a></li>)}</ul>}
        </article>}
      </div>
      <footer className="notebook-page-footer"><span>{page.kind==="project"?page.project.slug:"Aditi Jha"}</span><span>{String((number||0)+1).padStart(2,"0")}</span></footer>
    </>}
  </section>;
}
export function NotebookBinding(){return <div className="notebook-binding" aria-hidden="true">{[.13,.39,.65,.88].map((top,i)=><span key={i} style={{top:`${top*100}%`} as CSSProperties}/>)}</div>;}
