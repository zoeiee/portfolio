import type { ProjectBlock, ProjectChart, ProjectContent as Content, ProjectImage } from "@/data/projects";
import { safeLink } from "@/lib/notebook/model";

function Figure({image}:{image:ProjectImage}){
  const src=image.src.startsWith("/")&&!image.src.startsWith("//")?image.src:safeLink(image.src);
  if(!src)return null;
  return <figure className="project-figure">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={src} alt={image.alt} width={image.width||640} height={image.height||400} loading="lazy" decoding="async"/>
    {image.caption&&<figcaption>{image.caption}</figcaption>}
  </figure>;
}
export function ProjectPlot({chart}:{chart:ProjectChart}){
  const data=chart.points.filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y));if(!data.length)return null;
  const xs=data.map(p=>p.x),ys=data.map(p=>p.y),xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys,...(chart.kind==="bar"?[0]:[])),ymax=Math.max(...ys,...(chart.kind==="bar"?[0]:[]));
  const x=(v:number)=>45+(v-xmin)/(xmax-xmin||1)*290,y=(v:number)=>180-(v-ymin)/(ymax-ymin||1)*150;
  return <figure className="project-figure"><svg viewBox="0 0 370 225" role="img" aria-label={chart.title}><title>{chart.title}</title><path d="M45 24V180H340" fill="none" stroke="currentColor" strokeWidth="1"/>
    {chart.kind==="line"&&<polyline points={data.map(p=>`${x(p.x)},${y(p.y)}`).join(" ")} fill="none" stroke="currentColor" strokeWidth="1.8"/>}
    {data.map((p,i)=>chart.kind==="bar"?<rect key={i} x={x(p.x)-Math.min(10,100/data.length)} y={Math.min(y(p.y),y(0))} width={Math.min(20,200/data.length)} height={Math.abs(y(p.y)-y(0))} fill="currentColor" opacity=".65"/>:<circle key={i} cx={x(p.x)} cy={y(p.y)} r="2.4" fill="currentColor"/>)}
    <g fill="currentColor" fontSize="10" fontFamily="Arial,sans-serif"><text x="45" y="196">{xmin}</text><text x="335" y="196" textAnchor="end">{xmax}</text><text x="38" y="183" textAnchor="end">{ymin}</text><text x="38" y="34" textAnchor="end">{ymax}</text><text x="190" y="219" textAnchor="middle">{chart.xLabel}</text><text transform="translate(12 104) rotate(-90)" textAnchor="middle">{chart.yLabel}</text></g>
  </svg><figcaption>{chart.title}{chart.caption&&` — ${chart.caption}`}</figcaption><details><summary>View chart data</summary><table><thead><tr><th>{chart.xLabel}</th><th>{chart.yLabel}</th></tr></thead><tbody>{data.map((p,i)=><tr key={i}><td>{p.x}</td><td>{p.y}</td></tr>)}</tbody></table></details></figure>;
}
function Block({block}:{block:ProjectBlock}){
  switch(block.type){
    case "text":return <>{block.text.split(/\n\s*\n/).filter(Boolean).map((p,i)=><p key={i}>{p}</p>)}</>;
    case "equation":return <figure className="project-equation"><p role="math" aria-label={block.description}>{block.expression}</p><figcaption>{block.description}</figcaption></figure>;
    case "image":return <Figure image={block.image}/>;
    case "chart":return <ProjectPlot chart={block.chart}/>;
    case "table":return <div className="project-table"><table><caption>{block.caption}</caption><thead><tr>{block.columns.map((h,i)=><th key={i} scope="col">{h}</th>)}</tr></thead><tbody>{block.rows.map((row,i)=><tr key={i}>{row.map((cell,j)=><td key={j}>{cell}</td>)}</tr>)}</tbody></table></div>;
    case "code":return <figure className="project-code">{block.language&&<figcaption>{block.language}</figcaption>}<pre tabIndex={0}><code>{block.code}</code></pre></figure>;
    case "diagram":return <figure className="project-diagram"><svg viewBox="0 0 400 240" role="img" aria-label={block.title}><title>{block.title}</title>{block.edges.map((edge,i)=>{const from=block.nodes.find(n=>n.id===edge.from),to=block.nodes.find(n=>n.id===edge.to);if(!from||!to)return null;return <g key={i}><line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="currentColor" opacity=".5"/>{edge.label&&<text x={(from.x+to.x)/2} y={(from.y+to.y)/2-7} textAnchor="middle" fontSize="11">{edge.label}</text>}</g>;})}{block.nodes.map(node=><g key={node.id}><circle cx={node.x} cy={node.y} r="4" fill="currentColor"/><text x={node.x} y={node.y+19} textAnchor="middle" fontSize="12" fill="currentColor">{node.label}</text></g>)}</svg><figcaption>{block.title}</figcaption></figure>;
  }
}
export function ProjectContent({content}:{content:Content}){const blocks=typeof content==="string"?[{type:"text" as const,text:content}]:content;return <div className="project-content">{blocks.map((block,i)=><Block key={i} block={block}/>)}</div>;}
export { Figure as ProjectFigure };
