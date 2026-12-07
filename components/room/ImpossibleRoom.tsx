"use client";

import { useCallback, useEffect, useReducer, useRef, useState, type KeyboardEvent, type TouchEvent, type WheelEvent } from "react";
import { ROOM, roomObject } from "@/lib/impossible-room/config";
import { CHAPTERS, CHAPTER_ORDER, ROOM_INVITATION, chapterFor, type RoomObjectId } from "@/lib/impossible-room/content";
import { roomCamera, ScrollIntent } from "@/lib/impossible-room/math";
import { canChoose, guidedTarget, illuminatedObjects, initialStory, nextStoryTarget, storyReducer, transitionActive, type StoryAction } from "@/lib/impossible-room/navigation";
import { initialInvitation, invitationReducer } from "@/lib/impossible-room/entrance";
import type { Point } from "@/lib/scene-config";
import { AboutRoomEntry } from "./AboutRoomEntry";
import { RoomArtwork, RoomDust } from "./RoomArtwork";
import { StoryChapter } from "./StoryChapter";
import { FrostedInvitation } from "./FrostedInvitation";

export default function ImpossibleRoom({ origin, reduced, direct = false, onArrive, onExit, onExitStart }: {
  origin: Point; reduced: boolean; direct?: boolean; onArrive: () => void; onExit: () => void; onExitStart: () => void;
}) {
  const root = useRef<HTMLElement>(null);
  const chapterHeading = useRef<HTMLHeadingElement>(null);
  const completionHeading = useRef<HTMLHeadingElement>(null);
  const invitationButton = useRef<HTMLButtonElement>(null);
  const invitationAccepted = useRef(false);
  const reading = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDetailsElement>(null);
  const intent = useRef(new ScrollIntent());
  const exitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touch = useRef<{ y: number; end: boolean; transitionId: number } | null>(null);
  // The ref is the authoritative synchronous snapshot. React renders that same
  // snapshot; there are no independent camera/scroll/transition lock flags.
  const model = useRef(initialStory);
  const [story, setStory] = useState(initialStory);
  const send = useCallback((action: StoryAction) => {
    const next = storyReducer(model.current,action);
    if (next === model.current) return false;
    model.current = next; setStory(next); return true;
  }, []);
  const [invitation, dispatchInvitation] = useReducer(invitationReducer, initialInvitation);
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight });
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const arrived = invitation.phase !== "pending";
  const exiting = story.phase === "returning";
  const still = reduced || paused || hidden;
  const activeObject = story.active ? roomObject(story.active) : undefined;
  const camera = roomCamera(size.width, size.height, activeObject);
  const shown = story.shown ? chapterFor(story.shown) : null;
  const next = nextStoryTarget(story);
  const currentIndex = story.active ? CHAPTER_ORDER.indexOf(story.active) : -1;
  const revisiting = currentIndex >= 0 && currentIndex <= story.furthestCompleted;
  const overviewReady = story.phase === "overview";
  const revealed = invitation.phase === "dismissed";
  const illuminated = illuminatedObjects(story,revealed);
  const emphasis = illuminated.length === 1 ? illuminated[0] : null;
  const fogged = invitation.phase === "visible" || invitation.phase === "revealing";
  const selectable = CHAPTER_ORDER.filter(id => canChoose(story,id));
  const progress = story.phase === "complete" ? 6 : currentIndex >= 0 ? currentIndex+1 : story.completed.length;
  const completedLabel = `${story.completed.length} ${story.completed.length === 1 ? "chapter" : "chapters"} completed`;

  useEffect(() => {
    const element = root.current!; element.focus({ preventScroll: true });
    const previousOverflow = document.body.style.overflow; document.body.style.overflow = "hidden";
    const observer = new ResizeObserver(() => { const width=element.clientWidth,height=element.clientHeight;if(width>0&&height>0)setSize({width,height}); }); observer.observe(element);
    const visibility = () => setHidden(document.hidden); document.addEventListener("visibilitychange", visibility);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", visibility); document.body.style.overflow = previousOverflow; if (exitTimer.current) clearTimeout(exitTimer.current); };
  }, []);
  const arrive = useCallback(() => { if (send({ type: "arrived" })) { dispatchInvitation({ type: "arrived" }); onArrive(); } }, [send,onArrive]);
  const loaded = useCallback(() => setReady(true), []);
  const failed = useCallback(() => setError(true), []);
  useEffect(() => { if (direct && ready) { const frame = requestAnimationFrame(arrive); return () => cancelAnimationFrame(frame); } }, [direct,ready,arrive]);
  const exit = useCallback((updateHistory = true) => {
    if (!send({ type: "return" })) return;
    root.current?.focus({ preventScroll: true }); onExitStart();
    if (updateHistory && location.hash === "#about") {
      if (history.state?.impossibleRoom) history.back();
      else history.replaceState(history.state,"",location.pathname+location.search);
    }
    exitTimer.current = setTimeout(onExit,reduced ? ROOM.reducedMs : ROOM.returnMs);
  }, [send,onExit,onExitStart,reduced]);
  useEffect(() => {
    const pop = () => { if (location.hash !== "#about") exit(false); };
    const escape = (event: globalThis.KeyboardEvent) => { if (event.key === "Escape") { event.preventDefault(); exit(); } };
    window.addEventListener("popstate",pop); window.addEventListener("hashchange",pop); window.addEventListener("keydown",escape);
    return () => { window.removeEventListener("popstate",pop); window.removeEventListener("hashchange",pop); window.removeEventListener("keydown",escape); };
  }, [exit]);

  const readMetrics = useCallback((id: RoomObjectId, transitionId: number) => {
    const state = model.current, area = reading.current;
    if (!area || state.phase !== "reading" || state.active !== id || state.transitionId !== transitionId || area.dataset.chapter !== id) return false;
    const end = area.scrollTop+area.clientHeight >= area.scrollHeight-3;
    send({ type:"read",id,transitionId,top:area.scrollTop,atEnd:end });
    intent.current.readingEnd(end,performance.now()); return end;
  }, [send]);

  useEffect(() => {
    if (!arrived || exiting) return;
    const token = story.transitionId;
    if (story.phase === "focusing" || story.phase === "overviewing") {
      intent.current.reset(performance.now(),false); touch.current = null;
      const timer = setTimeout(() => send({ type:"settled",transitionId:token }),reduced ? ROOM.reducedMs : ROOM.cameraMs);
      return () => clearTimeout(timer);
    }
    if (story.phase === "overview" && invitation.phase === "revealing") return;
    const frame = requestAnimationFrame(() => {
      if (story.phase === "reading" && story.active && reading.current) {
        reading.current.scrollTop = 0;
        const end = readMetrics(story.active,token); intent.current.reset(performance.now(),end);
      }
    });
    const focusTimer = setTimeout(() => {
      if (model.current.phase !== story.phase || model.current.transitionId !== token) return;
      if (story.phase === "overview") {
        if (invitation.phase === "visible") invitationButton.current?.focus({ preventScroll: true });
        else {
          const target = guidedTarget(model.current);
          if (target) root.current?.querySelector<HTMLElement>(`.room-hotspot[data-object="${target}"]`)?.focus({ preventScroll: true });
          else menu.current?.querySelector("summary")?.focus({ preventScroll: true });
        }
      } else if (story.phase === "complete") completionHeading.current?.focus({ preventScroll: true });
      else if (story.phase === "reading") chapterHeading.current?.focus({ preventScroll: true });
    }, story.phase === "overview" && invitation.phase === "dismissed" ? 0 : reduced ? ROOM.reducedMs : story.phase === "reading" ? ROOM.revealMs+50 : 500);
    return () => { cancelAnimationFrame(frame); clearTimeout(focusTimer); };
  }, [arrived,exiting,story.phase,story.active,story.transitionId,invitation.phase,reduced,readMetrics,send]);
  useEffect(() => {
    if (story.phase !== "reading" || !story.active || !reading.current) return;
    const id = story.active, token = story.transitionId, area = reading.current;
    const observer = new ResizeObserver(() => readMetrics(id,token)); observer.observe(area);
    if (area.firstElementChild) observer.observe(area.firstElementChild);
    return () => observer.disconnect();
  }, [story.phase,story.active,story.transitionId,readMetrics]);

  const beginChapter = useCallback((id: RoomObjectId) => {
    if (!canChoose(model.current,id)) return;
    if (menu.current) menu.current.open = false;
    root.current?.focus({ preventScroll: true }); intent.current.reset(performance.now(),false);
    send({ type:"choose",id });
  }, [send]);
  const dismissInvitation = useCallback(() => {
    if (invitation.phase !== "visible" || invitationAccepted.current || model.current.phase === "returning") return;
    invitationAccepted.current = true; if (menu.current) menu.current.open = false;
    dispatchInvitation({ type:"dismiss" });
  }, [invitation.phase]);
  useEffect(() => {
    if (invitation.phase !== "revealing" || exiting) return;
    const timer = setTimeout(() => {
      if (model.current.phase === "returning") return;
      dispatchInvitation({ type:"revealed" });
    },reduced ? ROOM.reducedMs : ROOM.invitationRevealMs);
    return () => clearTimeout(timer);
  }, [invitation.phase,exiting,reduced]);
  const choose = useCallback((id: RoomObjectId) => {
    if (invitation.phase === "dismissed") beginChapter(id);
  }, [invitation.phase,beginChapter]);
  function advance() {
    const state = model.current;
    if (state.phase !== "reading" || !state.active || !readMetrics(state.active,state.transitionId)) return;
    root.current?.focus({ preventScroll: true }); send({ type:"next" });
  }
  function overview(restart = false) {
    if (model.current.phase === "returning") return;
    root.current?.focus({ preventScroll: true }); intent.current.reset(performance.now(),false); touch.current = null;
    if (menu.current) menu.current.open = false; send({ type:restart ? "restart" : "overview" });
  }
  function wheel(event: WheelEvent<HTMLElement>) {
    const state = model.current;
    if (state.phase !== "reading" || !state.active || (event.target as HTMLElement).closest(".room-controls,.room-object-menu,.room-navigation")) return;
    const delta = event.deltaY*(event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? size.height : 1);
    const end = readMetrics(state.active,state.transitionId);
    if (intent.current.wheel(delta,performance.now(),end)) advance();
    else if (!end && !(event.target as HTMLElement).closest(".room-reading-scroll")) reading.current?.scrollBy({ top:delta,behavior:"instant" });
  }
  function touchStart(event: TouchEvent<HTMLElement>) {
    const state = model.current;
    touch.current = state.phase !== "reading" || !state.active || (event.target as HTMLElement).closest(".room-controls,.room-object-menu,.room-navigation") ? null : { y:event.touches[0].clientY,end:readMetrics(state.active,state.transitionId),transitionId:state.transitionId };
  }
  function touchEnd(event: TouchEvent<HTMLElement>) {
    const start = touch.current; touch.current = null; const state = model.current;
    if (start?.end && start.transitionId === state.transitionId && state.phase === "reading" && state.active && start.y-event.changedTouches[0].clientY > ROOM.scroll.touchThreshold && intent.current.deliberate(performance.now(),readMetrics(state.active,state.transitionId))) advance();
  }
  function keyboard(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); exit(); return; }
    const state = model.current, target = event.target as HTMLElement;
    if ((event.key === "PageDown" || event.key === " " || event.key === "ArrowRight") && !event.repeat && state.phase === "reading" && state.active && !target.closest("button,summary")) {
      const end = readMetrics(state.active,state.transitionId);
      if (end) { event.preventDefault(); if (intent.current.deliberate(performance.now(),true)) advance(); }
      else if (event.key !== "ArrowRight") { event.preventDefault(); reading.current?.scrollBy({ top:(reading.current.clientHeight || 300)*.82,behavior:reduced ? "instant" : "smooth" }); }
    }
    if (event.key !== "Tab") return;
    const items = [...root.current!.querySelectorAll<HTMLElement>('button:not(:disabled), summary, [tabindex="0"]')].filter(node => !node.closest("[inert]") && !(node.tagName !== "SUMMARY" && node.closest("details:not([open])")) && node.getClientRects().length > 0);
    const first = items[0], last = items.at(-1);
    if (!first) { event.preventDefault(); return; }
    if (event.shiftKey && (document.activeElement === first || !items.includes(document.activeElement as HTMLElement))) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && (document.activeElement === last || !items.includes(document.activeElement as HTMLElement))) { event.preventDefault(); first.focus(); }
  }

  return <section ref={root} className="impossible-room" role="dialog" aria-modal="true" aria-labelledby="room-dialog-title" aria-describedby="room-description" tabIndex={-1} onKeyDown={keyboard} onWheel={wheel} onTouchStart={touchStart} onTouchEnd={touchEnd}
    data-phase={story.phase} data-invitation={invitation.phase} data-object={story.active || undefined} data-camera-target={story.active || "overview"} data-transition={transitionActive(story) || undefined} data-side={activeObject?.side} data-paused={still || undefined} data-reduced={reduced || undefined} data-visited={story.visited.join(",")} data-completed={story.completed.join(",")} data-furthest-completed={story.furthestCompleted} data-started={story.started} data-transition-id={story.transitionId} data-ready={ready || undefined}>
    <h2 id="room-dialog-title" className="sr-only">About Me — The Impossible Room</h2>
    <p id="room-description" className="sr-only">Dismiss the fog, then choose the golden, sparkling Mirror to begin. Read each story, then scroll again or use Continue. View Room preserves your progress. Start Again clears it. After all six stories, each object sparkles and can be revisited. Escape returns to the mountains.</p>
    <RoomArtwork key={attempt} camera={camera} active={story.active} overview={overviewReady} emphasis={emphasis} illuminated={illuminated} mirrorFirst={!story.started} selectable={selectable} enabled={arrived && !exiting && overviewReady && revealed} paused={still || !revealed} reduced={reduced} onChoose={choose} onLoad={loaded} onError={failed} />
    {revealed && <RoomDust paused={still || exiting} />}
    <div className="room-reading-veil" aria-hidden="true" />
    <header className="room-controls" inert={fogged || undefined} aria-hidden={fogged || undefined}><div className="room-return-controls"><button onClick={() => exit()} disabled={exiting}>Return to the mountains</button>{arrived && !overviewReady && story.phase !== "complete" && <button onClick={() => overview()} disabled={exiting}>View Room</button>}</div><button className="room-motion" aria-pressed={paused || reduced} onClick={() => setPaused(value => !value)} disabled={reduced || exiting} aria-label={reduced ? "Reduced motion is enabled" : paused ? "Resume room atmosphere" : "Pause room atmosphere"}><span aria-hidden="true">{paused || reduced ? "▷" : "Ⅱ"}</span><span>{reduced ? "Reduced motion" : paused ? "Resume" : "Pause motion"}</span></button></header>
    {shown && <article className="room-reader" data-treatment={shown.id} data-side={roomObject(shown.id).side} data-visible={story.phase === "reading" || undefined} aria-labelledby="room-chapter-heading" aria-hidden={story.phase !== "reading" || undefined} inert={story.phase !== "reading" ? true : undefined}>
      <StoryChapter chapter={shown} readingRef={reading} headingRef={chapterHeading} onScroll={() => readMetrics(shown.id,story.transitionId)} />
      <footer className="room-reading-footer"><p aria-live="polite">{story.reading.atEnd ? next ? `${revisiting ? "Scroll again to resume at" : "Scroll again for"} the ${chapterFor(next).object.toLowerCase()}.` : "You've explored all six objects." : "Scroll to read."}</p><div><button onClick={() => { root.current?.focus({ preventScroll:true }); send({ type:"previous" }); }} disabled={currentIndex <= 0 || !story.visited.includes(CHAPTER_ORDER[currentIndex-1])}>Previous</button><button onClick={advance} disabled={!story.reading.atEnd}>{next ? revisiting ? "Resume story" : "Continue" : "Finish exploring"}</button></div></footer>
    </article>}
    {story.phase === "complete" && <div className="room-completion"><p className="room-small-label">All six objects explored</p><h3 ref={completionHeading} tabIndex={-1}>A little more of me.</h3><p>The room is still yours to explore.</p><div><button onClick={() => overview()}>View Room</button><button onClick={() => overview(true)}>Start Again</button><button onClick={() => exit()}>Return Home</button></div></div>}
    {arrived && <footer className="room-navigation" inert={fogged || undefined} aria-hidden={fogged || undefined}><div className="room-progress-controls"><span className="room-progress" aria-label={`${currentIndex >= 0 ? `Chapter ${currentIndex+1} of 6. ` : ""}${completedLabel}.`}>{String(progress).padStart(2,"0")}<span aria-hidden="true"> / </span>06</span>{story.started && story.phase !== "complete" && <button className="room-start-again" onClick={() => overview(true)} disabled={exiting}>Start Again</button>}</div><details ref={menu} className="room-object-menu"><summary>Objects</summary><nav aria-label="Choose an About Me chapter">{CHAPTERS.map(chapter => <button key={chapter.id} onClick={() => choose(chapter.id)} disabled={!revealed || !canChoose(story,chapter.id)} aria-label={`${chapter.object}: ${chapter.theme}${story.completed.includes(chapter.id) ? ", completed" : story.visited.includes(chapter.id) ? ", viewed" : ""}`} aria-current={story.active === chapter.id ? "step" : undefined}><span>{chapter.object}</span><span className="room-menu-theme">{chapter.theme}</span>{story.completed.includes(chapter.id) && <span className="room-visited-mark" aria-hidden="true">✓</span>}</button>)}</nav></details></footer>}
    {!arrived && !direct && !exiting && <AboutRoomEntry origin={origin} reduced={reduced} ready={ready && !error} onComplete={arrive} onError={failed} />}
    {arrived && fogged && <FrostedInvitation phase={invitation.phase as "visible" | "revealing"} reduced={reduced} buttonRef={invitationButton} onDismiss={dismissInvitation} />}
    {error && <div className="room-error" role="alert"><p>The room artwork could not be loaded.</p><button onClick={() => { setError(false); setReady(false); setAttempt(value => value+1); }}>Try again</button></div>}
    <span className="sr-only" role="status" aria-live="polite">{exiting ? "Returning to the mountains." : !arrived ? "Opening the painted canvas." : story.phase === "focusing" ? `Approaching the ${story.active && chapterFor(story.active).object.toLowerCase()}.` : story.phase === "overviewing" ? "Returning to the full room." : story.phase === "complete" ? "All six stories explored." : overviewReady ? invitation.phase === "visible" ? ROOM_INVITATION : invitation.phase === "revealing" ? "Revealing the room." : !story.started ? ROOM_INVITATION : "Room overview. Completed chapters and the current story are available." : `${story.active && chapterFor(story.active).object}. ${completedLabel}.`}</span>
  </section>;
}
