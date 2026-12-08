"use client";

import { useLayoutEffect, useRef, type PointerEvent } from "react";
import type { Project, ProjectContent as Content } from "@/data/projects";
import { boardExamples, boardRegionIds, boardSections, hasContent, projectLinks } from "@/lib/notebook/model";
import { ProjectContent, ProjectFigure, ProjectPlot } from "./ProjectContent";
import { BoardWorking } from "./RegisterManuscript";

type Camera = { x: number; y: number; scale: number };
type Point = { x: number; y: number };
const neutral = { x: 0, y: 0, scale: 1 };
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const center = (points: Point[]): Point => points.length === 2
  ? { x: (points[0].x + points[1].x) / 2, y: (points[0].y + points[1].y) / 2 }
  : points[0];
const spacing = (points: Point[]) => points.length === 2 ? Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y) : 0;

function snippet(content: Content | undefined) {
  if (typeof content === "string") return content;
  return content?.find(block => block.type === "text")?.text;
}

export function StudyBoard({ project, region, reduced, onFocus, onOverview, onReturn }: {
  project: Project; region: string | null; reduced: boolean;
  onFocus: (id: string) => void; onOverview: () => void; onReturn: () => void;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const lastRegion = useRef<string | null>(null);
  const pose = useRef<Camera>(neutral);
  const pointers = useRef(new Map<number, Point>());
  const dragged = useRef(false);
  const regions = boardRegionIds(project);
  const links = projectLinks(project);

  function move(camera: Camera, animate: boolean) {
    pose.current = camera;
    if (!board.current) return;
    board.current.style.transitionDuration = animate && !reduced ? "540ms" : "0ms";
    board.current.style.transform = `translate3d(${camera.x}px,${camera.y}px,0) scale(${camera.scale})`;
  }

  useLayoutEffect(() => {
    const viewer = frame.current;
    const panel = board.current;
    if (!viewer || !panel) return;
    const oldRegion = lastRegion.current;
    lastRegion.current = region;
    const target = region ? panel.querySelector<HTMLElement>(`[data-region="${region}"]`) : null;

    function arrange(animate: boolean) {
      if (project.placeholder && panel) {
        const ink = [...panel.querySelectorAll<SVGSVGElement>(".board-continuous-ink > svg")]
          .find(svg => getComputedStyle(svg).display !== "none");
        const host = panel.querySelector<HTMLElement>(".board-regions");
        if (ink && host) {
          // Hotspots follow the drawn coordinates, including the SVG's natural letterboxing.
          const panelScale = panel.getBoundingClientRect().width / panel.offsetWidth || 1;
          const inkBox = ink.getBoundingClientRect();
          const hostBox = host.getBoundingClientRect();
          const view = ink.viewBox.baseVal;
          const width = inkBox.width / panelScale;
          const height = inkBox.height / panelScale;
          const inkScale = Math.min(width / view.width, height / view.height);
          const originX = (inkBox.left - hostBox.left) / panelScale + (width - view.width * inkScale) / 2;
          const originY = (inkBox.top - hostBox.top) / panelScale + (height - view.height * inkScale) / 2;
          const bounds = view.width < 1000
            ? { geometry: [12, 62, 405, 550], motion: [12, 635, 405, 485], models: [452, 60, 405, 560], numerics: [452, 646, 405, 480] }
            : { geometry: [24, 65, 650, 390], motion: [20, 450, 680, 455], models: [750, 48, 660, 527], numerics: [750, 573, 670, 355] };
          for (const [id, [x, y, w, h]] of Object.entries(bounds)) {
            const cell = host.querySelector<HTMLElement>(`[data-region="${id}"]`);
            if (cell) Object.assign(cell.style, {
              left: `${originX + x * inkScale}px`, top: `${originY + y * inkScale}px`,
              width: `${w * inkScale}px`, height: `${h * inkScale}px`,
            });
          }
        }
      }
      if (!viewer || !panel || !target) {
        pose.current = neutral;
        if (panel) {
          panel.style.transitionDuration = animate && !reduced ? "540ms" : "0ms";
          panel.style.transform = "translate3d(0,0,0) scale(1)";
        }
        return;
      }
      const viewport = viewer.getBoundingClientRect();
      const current = panel.getBoundingClientRect();
      const cell = target.getBoundingClientRect();
      // Convert from the possibly in-flight compositor transform back to layout units.
      const oldScale = current.width / panel.offsetWidth || 1;
      const offsetX = (cell.left - current.left) / oldScale;
      const offsetY = (cell.top - current.top) / oldScale;
      const targetWidth = cell.width / oldScale;
      const targetHeight = cell.height / oldScale;
      const scale = clamp(Math.min((viewport.width - 22) / targetWidth, (viewport.height - 68) / targetHeight), 1, 2.4);
      const x = (viewer.clientWidth - targetWidth * scale) / 2 - offsetX * scale;
      const y = (viewer.clientHeight - targetHeight * scale) / 2 - offsetY * scale + 18;
      pose.current = { x, y, scale };
      panel.style.transitionDuration = animate && !reduced ? "540ms" : "0ms";
      panel.style.transform = `translate3d(${x}px,${y}px,0) scale(${scale})`;
    }

    pointers.current.clear();
    arrange(Boolean(region || oldRegion));
    if (region) {
      target?.querySelector<HTMLElement>("article")?.focus({ preventScroll: true });
    } else if (oldRegion) {
      panel.querySelector<HTMLButtonElement>(`[data-region="${oldRegion}"] button`)?.focus({ preventScroll: true });
    }
    const observer = new ResizeObserver(entries => {
      if (entries.some(entry => entry.target === viewer && (entry.contentRect.width !== size.width || entry.contentRect.height !== size.height))) {
        size = { width: viewer.clientWidth, height: viewer.clientHeight };
        arrange(false);
      }
    });
    let size = { width: viewer.clientWidth, height: viewer.clientHeight };
    observer.observe(viewer);
    return () => observer.disconnect();
  }, [region, project, reduced]);

  function pointerStart(event: PointerEvent<HTMLDivElement>) {
    if (region || event.button !== 0 || pointers.current.size >= 2) return;
    if (!pointers.current.size) dragged.current = false;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
  }

  function pointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!pointers.current.has(event.pointerId) || region) return;
    const old = [...pointers.current.values()];
    const previous = pointers.current.get(event.pointerId)!;
    if (!dragged.current && old.length === 1 && Math.hypot(event.clientX - previous.x, event.clientY - previous.y) < 7) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (old.length === 1 && pose.current.scale === 1) { dragged.current = true; return; }
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.setPointerCapture(event.pointerId);
    dragged.current = true;
    const next = [...pointers.current.values()];
    const bounds = event.currentTarget.getBoundingClientRect();
    const before = center(old), after = center(next);
    const current = pose.current;
    const scale = clamp(current.scale * (spacing(old) > 0 ? spacing(next) / spacing(old) : 1), 1, 3);
    const x = after.x - bounds.left - (before.x - bounds.left - current.x) * scale / current.scale;
    const y = after.y - bounds.top - (before.y - bounds.top - current.y) * scale / current.scale;
    move({ x: clamp(x, bounds.width * (1 - scale), 0), y: clamp(y, bounds.height * (1 - scale), 0), scale }, false);
  }

  function zoom() {
    const { clientWidth: w, clientHeight: h } = frame.current!;
    const current = pose.current;
    const scale = current.scale >= 2.2 ? 1 : Math.min(current.scale * 1.4, 2.5);
    if (scale === 1) { move(neutral, true); return; }
    const x = w / 2 - (w / 2 - current.x) * scale / current.scale;
    const y = h / 2 - (h / 2 - current.y) * scale / current.scale;
    move({ x: clamp(x, w * (1 - scale), 0), y: clamp(y, h * (1 - scale), 0), scale }, true);
  }

  function panByKey(event: React.KeyboardEvent<HTMLDivElement>) {
    if (region || event.target !== event.currentTarget || pose.current.scale <= 1) return;
    const directions: Record<string, Point> = { ArrowLeft: { x: 70, y: 0 }, ArrowRight: { x: -70, y: 0 }, ArrowUp: { x: 0, y: 70 }, ArrowDown: { x: 0, y: -70 } };
    const delta = directions[event.key];
    if (!delta) return;
    event.preventDefault();
    const { clientWidth: w, clientHeight: h } = event.currentTarget;
    const { x, y, scale } = pose.current;
    move({ scale, x: clamp(x + delta.x, w * (1 - scale), 0), y: clamp(y + delta.y, h * (1 - scale), 0) }, true);
  }

  const renderRegion = (id: string, label: string, overview: React.ReactNode, detail: React.ReactNode) => (
    <div key={id} className="board-region" data-region={id} data-focused={region === id || undefined} inert={Boolean(region && region !== id)}>
      {region === id ? <article tabIndex={-1} aria-label={label} className="board-detail">{detail}</article> :
        <button type="button" className="board-region-ink" aria-label={`Inspect ${label}`} onClick={() => onFocus(id)}>
          {overview}
        </button>}
    </div>
  );

  return <>
    <div className="board-camera" ref={frame} data-region-open={Boolean(region)} tabIndex={region ? -1 : 0} aria-label="Whiteboard. Use the zoom control and arrow keys to pan."
      onPointerDown={pointerStart} onPointerMove={pointerMove} onPointerUp={event => pointers.current.delete(event.pointerId)}
      onPointerCancel={event => pointers.current.delete(event.pointerId)} onLostPointerCapture={event => pointers.current.delete(event.pointerId)}
      onClickCapture={event => { if (dragged.current && event.detail !== 0) { event.stopPropagation(); dragged.current = false; } }}
      onKeyDown={panByKey}>
      <div className="board-prop" ref={board}>
        <div className="board-surface">
          <div className="board-erasure" aria-hidden="true"/>
          <header className="board-heading">
            <h3 tabIndex={-1}>{project.title}</h3>
            {project.placeholder ? <p>Project notes haven’t been added yet.</p> :
              <>{(project.category || project.year) && <p>{[project.category, project.year].filter(Boolean).join(" · ")}</p>}{project.description && <p className="board-description">{project.description}</p>}</>}
          </header>
          {project.placeholder && <div className="board-continuous-ink"><BoardWorking/></div>}
          <div className={`board-regions${project.placeholder ? " board-examples" : ""}`}>
            {project.placeholder ? boardExamples.map(item => {
              return renderRegion(item.id, item.label,
                <span className="sr-only">{item.label}</span>,
                <p className="sr-only">{item.label}. Illustrative working notes, not project results.</p>);

            }) : boardSections.filter(section => regions.includes(section.id)).map(section => renderRegion(section.id, section.label,
              <><span className="board-region-title">{section.label}</span><span className="board-snippet">{section.fields.map(([key]) => snippet(project[key])).find(Boolean)}</span></>,
              <>
                <h4>{section.label}</h4>
                {section.fields.map(([key, label]) => { const content = project[key]; return content && hasContent(content) ? <section key={key}><h5>{label}</h5><ProjectContent content={content}/></section> : null; })}
                {section.id === "results" && <>
                  {project.images?.map((item, index) => <ProjectFigure key={index} image={item}/>)}
                  {project.charts?.map((item, index) => <ProjectPlot key={index} chart={item}/>)}
                  {links.length > 0 && <ul>{links.map(({ label, href }) => <li key={label}><a href={href} target="_blank" rel="noreferrer">{label}</a></li>)}</ul>}
                </>}
              </>
            ))}
          </div>
          {project.placeholder && <span className="board-illustration-note">Illustrative practice sketches</span>}
        </div>
        <div className="marker-tray" aria-hidden="true"><i/><i/><i/><b/></div>
      </div>
    </div>
    <nav className="board-controls" aria-label="Whiteboard navigation">
      <button onClick={onReturn}>← Register</button>
      <button onClick={() => { move(neutral, true); onOverview(); }}>Full board</button>
      {!region && <button onClick={zoom} aria-label="Change whiteboard magnification">Zoom</button>}
    </nav>
  </>;
}
