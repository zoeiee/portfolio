"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { NOTEBOOK_PROJECTS, type Project } from "@/data/projects";
import { boardRegionIds, NOTEBOOK } from "@/lib/notebook/model";
import type { Point } from "@/lib/scene-config";
import { MyWorksEntryTransition } from "./MyWorksEntryTransition";
import { NotebookInspector } from "./NotebookInspector";
import { StudyBoard } from "./StudyBoard";
import { WorkingInk, workingNotes } from "./WorkingInk";
import "./notebook.css";

const studySrc = "/images/works/study.webp";
const registerRoute = { project: null, region: null };
type Route = { project: Project | null; region: string | null };

let warmStudy: Promise<unknown> | undefined;
export function preloadStudy() {
  if (!warmStudy) {
    const room = new Image();
    room.src = studySrc;
    warmStudy = room.decode().catch(() => undefined);
  }
  return warmStudy;
}

function readRoute(): Route {
  const match = location.hash.match(/^#works\/([^/]+)(?:\/([^/]+))?$/);
  const project = NOTEBOOK_PROJECTS.find(item => item.slug === match?.[1]);
  if (!project) return registerRoute;
  const region = boardRegionIds(project).find(id => id === match?.[2]) ?? null;
  return { project, region };
}

function pathFor(route: Route) {
  return route.project ? `#works/${route.project.slug}${route.region ? `/${route.region}` : ""}` : "#works";
}

const cameraDuration = 1320;
const roomFrames: Keyframe[] = [
  { offset: 0, transform: "translate3d(1%,-32%,0) scale(.67) rotate(-3deg)", easing: "cubic-bezier(.3,.04,.45,1)" },
  { offset: .42, transform: "translate3d(1%,-8%,0) scale(.76) rotate(-1.7deg)", easing: "cubic-bezier(.27,.07,.16,1)" },
  { offset: 1, transform: "translate3d(0,0,0) scale(1) rotate(0deg)" },
];
const registerFrames: Keyframe[] = [
  { offset: 0, transform: "perspective(1300px) translate3d(0,0,0) scale(1) rotateX(0deg)", easing: "cubic-bezier(.3,.04,.52,1)" },
  { offset: .36, transform: "perspective(1300px) translate3d(-2%,22%,0) scale(.82) rotateX(31deg) rotateZ(-3deg)", easing: "cubic-bezier(.44,.04,.56,1)" },
  { offset: .76, transform: "perspective(1300px) translate3d(-7%,102%,0) scale(.60) rotateX(49deg) rotateZ(-6deg)" },
  { offset: 1, transform: "perspective(1300px) translate3d(-7%,116%,0) scale(.55) rotateX(51deg) rotateZ(-6deg)" },
];
const backdropFrames: Keyframe[] = [
  { transform: "scale(1.13) translateY(-6%)", offset: 0 },
  { transform: "scale(1.04) translateY(-1%)", offset: .48, easing: "ease-out" },
  { transform: "scale(1) translateY(0)", offset: 1 },
];

export default function MyWorks({ origin, reduced, direct = false, onArrive, onExit, onExitStart }: {
  origin: Point; reduced: boolean; direct?: boolean; onArrive: () => void; onExit: () => void; onExitStart: () => void;
}) {
  const root = useRef<HTMLElement>(null);
  const register = useRef<HTMLDivElement>(null);
  const studio = useRef<HTMLDivElement>(null);
  const choosingProject = useRef(false);
  const selectedButton = useRef<HTMLButtonElement | null>(null);
  const session = useRef<string | null>(null);
  const leaving = useRef(false);
  const exitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const animationGroup = useRef<Animation[]>([]);
  const [phase, setPhase] = useState<"entering" | "open" | "returning">(direct ? "open" : "entering");
  const [route, setRoute] = useState(readRoute);
  const [displayed, setDisplayed] = useState(() => readRoute().project ?? NOTEBOOK_PROJECTS[0]);
  const intendedBoard = useRef(Boolean(route.project));
  const [travelling, setTravelling] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const board = Boolean(route.project);

  const focusRegister = useCallback(() => {
    const requested = selectedButton.current;
    const fallback = root.current?.querySelector<HTMLButtonElement>(".register-entry");
    (requested?.isConnected ? requested : fallback)?.focus({ preventScroll: true });
  }, []);

  const arrived = useCallback(() => {
    setPhase("open");
    onArrive();
    requestAnimationFrame(focusRegister);
  }, [onArrive, focusRegister]);

  const exit = useCallback((replace = true) => {
    if (leaving.current) return;
    leaving.current = true;
    setPhase("returning");
    onExitStart();
    if (replace) history.replaceState({ ...history.state, worksStudy: undefined }, "", location.pathname + location.search);
    exitTimer.current = setTimeout(onExit, replace && !reduced ? NOTEBOOK.exitMs : 0);
  }, [onExit, onExitStart, reduced]);

  const navigate = useCallback((next: Route, mode: "push" | "replace" | "none" = "push") => {
    if (mode !== "none" && location.hash !== pathFor(next)) history[mode === "push" ? "pushState" : "replaceState"](
      { ...history.state, worksStudy: { session: session.current, level: next.region ? 2 : next.project ? 1 : 0 } }, "", pathFor(next)
    );
    const nextBoard = Boolean(next.project);
    if (nextBoard !== intendedBoard.current) {
      intendedBoard.current = nextBoard;
      setTravelling(true);
    }
    if (next.project) setDisplayed(next.project);
    setRoute(next);
  }, []);

  const up = useCallback((toRegister = false) => {
    if (!route.project) return;
    const next = toRegister || !route.region ? registerRoute : { project: route.project, region: null };
    const state = history.state?.worksStudy;
    const nextLevel = next.project ? 1 : 0;
    if (state?.session === session.current && state.level > nextLevel) history.go(nextLevel - state.level);
    else navigate(next, "replace");
  }, [route, navigate]);

  useEffect(() => {
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    session.current = crypto.randomUUID();
    if (!direct || !readRoute().project) history.replaceState(
      { ...history.state, worksStudy: { session: session.current, level: 0 } }, "", "#works"
    );
    let disposed = false;
    void preloadStudy().then(() => { if (!disposed) setSceneReady(true); });
    if (direct) {
      onArrive();
      if (!readRoute().project) requestAnimationFrame(focusRegister);
      else requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(".board-heading h3")?.focus({ preventScroll: true }));
    } else root.current?.focus({ preventScroll: true });
    return () => {
      disposed = true;
      document.body.style.overflow = old;
      if (exitTimer.current) clearTimeout(exitTimer.current);
    };
  }, [direct, onArrive, focusRegister]);

  useEffect(() => {
    function syncLocation() {
      if (!/^#works(?:\/|$)/.test(location.hash)) { exit(false); return; }
      navigate(readRoute(), "none");
    }
    window.addEventListener("hashchange", syncLocation);
    window.addEventListener("popstate", syncLocation);
    return () => {
      window.removeEventListener("hashchange", syncLocation);
      window.removeEventListener("popstate", syncLocation);
    };
  }, [exit, navigate]);

  useLayoutEffect(() => {
    if (phase !== "open") return;
    const room = studio.current;
    const book = register.current;
    const backdrop = root.current?.querySelector<HTMLElement>(".works-environment");
    if (!room || !book || !backdrop) return;
    const group = animationGroup.current;
    if (!travelling) return;
    let active = true;
    const started = performance.now();
    const direction = board ? 1 : -1;
    const duration = reduced ? 1 : cameraDuration;

    if (!group.length) {
      for (const [node, frames] of [[room, roomFrames], [book, registerFrames], [backdrop, backdropFrames]] as const) {
        const animation = node.animate(frames, { duration, fill: "both" });
        animation.pause();
        animation.currentTime = board ? 0 : duration;
        group.push(animation);
      }
    }
    for (const animation of group) {
      animation.updatePlaybackRate(direction);
      animation.play();
    }
    void Promise.all(group.map(animation => animation.finished)).then(() => {
      if (!active) return;
      if (root.current) {
        root.current.dataset.cameraDuration = String(Math.round(performance.now() - started));
        root.current.dataset.cameraSettled = board ? "board" : "register";
      }
      setTravelling(false);
    }).catch(() => undefined);
    return () => { active = false; };
  }, [board, phase, reduced, travelling]);

  useLayoutEffect(() => {
    if (travelling) return;
    const group = animationGroup.current;
    group.forEach(animation => animation.cancel());
    animationGroup.current = [];
    if (!group.length || phase !== "open") return;
    if (board) studio.current?.querySelector<HTMLElement>(".board-heading h3")?.focus({ preventScroll: true });
    else focusRegister();
  }, [travelling, board, phase, focusRegister]);

  useEffect(() => () => animationGroup.current.forEach(animation => animation.cancel()), []);

  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        if (travelling) return;
        if (route.project) up();
        else exit();
        return;
      }
      if (event.key !== "Tab" || !root.current) return;
      const controls = [...root.current.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],[tabindex="0"]')]
        .filter(node => node.getClientRects().length && !node.closest("[inert]"));
      const first = controls[0], last = controls.at(-1);
      if (!first || !last) { event.preventDefault(); return; }
      const focused = document.activeElement;
      if (event.shiftKey && (focused === first || !root.current.contains(focused))) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && (focused === last || !root.current.contains(focused))) { event.preventDefault(); first.focus(); }
    }
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, [exit, route.project, travelling, up]);

  const registerActive = phase === "open" && !board && !travelling;
  const boardActive = phase === "open" && board && !travelling;
  const pageCount = 2;
  const entriesPerPage = Math.ceil(NOTEBOOK_PROJECTS.length / pageCount);
  return <section ref={root} className="works-world" role="dialog" aria-modal="true" aria-labelledby="works-dialog-title"
    tabIndex={-1} data-phase={phase} data-view={board ? "board" : "register"} data-travelling={travelling || undefined}
    data-origin={`${origin.x},${origin.y}`}>
    <h2 id="works-dialog-title" className="sr-only">My Works</h2>
    <div className="works-environment" aria-hidden="true"/>
    <div ref={studio} className="study-scene" inert={!boardActive || undefined} aria-hidden={!boardActive || undefined}>
      {displayed && <StudyBoard key={displayed.id} project={displayed} region={route.region} reduced={reduced}
        onFocus={id => { if (boardActive) navigate({ project: displayed, region: id }); }}
        onOverview={() => { if (route.region) up(); }} onReturn={() => { if (boardActive) up(true); }}/>}
    </div>
    <div className="register-camera" ref={register} inert={!registerActive || undefined} aria-hidden={!registerActive || undefined}>
      <div className="register-scroll">
        <div className="notebook-stage">
          <div className="graph-notebook">
            {Array.from({ length: pageCount }, (_, page) => <section className="register-page graph-paper" key={page}>
              <div className="register-writing">
                <div className="register-index">
                  {page === 0 && <p className="register-name">My Works</p>}
                  {NOTEBOOK_PROJECTS.slice(page * entriesPerPage, (page + 1) * entriesPerPage).map(project =>
                    <button key={project.id} className="register-entry" data-selected={route.project?.id === project.id || undefined}
                      onClick={event => {
                        if (!registerActive || choosingProject.current) return;
                        choosingProject.current = true;
                        selectedButton.current = event.currentTarget;
                        event.currentTarget.dataset.selected = "true";
                        const open = () => {
                          choosingProject.current = false;
                          if (!leaving.current) navigate({ project, region: null });
                        };
                        if (sceneReady) open(); else void preloadStudy().then(open);
                      }}>{project.title} <span aria-hidden="true">↗</span></button>
                  )}
                </div>
                <div aria-hidden="true" className="register-impression">Σ eᵢ = 0 · f′(a) · xₙ₊₁ = xₙ − f(xₙ)/f′(xₙ)</div>
                <div className="register-sketches" aria-hidden="true">
                  {workingNotes.slice(page * 6, (page + 1) * 6).map(note => <WorkingInk key={note.id} note={note}/>)}
                </div>
                <footer className="register-end">
                  <span>Illustrative practice sketches</span><span>{page + 1}</span>
                </footer>
              </div>
            </section>)}
            <div className="register-binding" aria-hidden="true"><i/><i/><i/><i/><i/><i/></div>
          </div>
        </div>
      </div>
      <button className="works-return" onClick={() => exit()}>← Mountains</button>
    </div>
    {phase === "entering" && <MyWorksEntryTransition reduced={reduced} onComplete={arrived}/>}
    <NotebookInspector world={root} entering={phase === "entering"}/>
    <span className="sr-only" role="status">{travelling ? (board ? "Looking up at the whiteboard." : "Returning to the register.") : board ? displayed?.title : "Mathematics register"}</span>
  </section>;
}
