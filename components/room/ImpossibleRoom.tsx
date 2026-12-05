"use client";

import { useCallback, useEffect, useReducer, useRef, useState, type KeyboardEvent, type TouchEvent, type WheelEvent } from "react";
import { ROOM, roomObject } from "@/lib/impossible-room/config";
import { CHAPTERS, chapterFor, type RoomObjectId } from "@/lib/impossible-room/content";
import { initialStory, nextUnvisited, roomCamera, ScrollIntent, storyReducer } from "@/lib/impossible-room/math";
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
  const invitationButton = useRef<HTMLButtonElement>(null);
  const invitationAccepted = useRef(false);
  const chapterHeading = useRef<HTMLHeadingElement>(null);
  const completionHeading = useRef<HTMLHeadingElement>(null);
  const reading = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDetailsElement>(null);
  const locked = useRef(false);
  const leaving = useRef(false);
  const intent = useRef(new ScrollIntent());
  const exitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touch = useRef<{ y: number; end: boolean } | null>(null);
  const [story, dispatch] = useReducer(storyReducer, initialStory);
  const [invitation, dispatchInvitation] = useReducer(invitationReducer, initialInvitation);
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight });
  const [ready, setReady] = useState(false);
  const [arrived, setArrived] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [atEnd, setAtEnd] = useState(false);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const still = reduced || paused || hidden;
  const activeObject = story.active ? roomObject(story.active) : undefined;
  const camera = roomCamera(size.width, size.height, activeObject);
  const shown = story.shown ? chapterFor(story.shown) : null;
  const next = story.active ? nextUnvisited(story.order, story.active, story.visited) : null;
  const currentIndex = story.active ? story.order.indexOf(story.active) : -1;
  const mirrorFirst = story.order.length === 0;

  useEffect(() => {
    const element = root.current!; element.focus({ preventScroll: true });
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const observer = new ResizeObserver(() => setSize({ width: element.clientWidth, height: element.clientHeight })); observer.observe(element);
    const visibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", visibility);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", visibility); document.body.style.overflow = previousOverflow; if (exitTimer.current) clearTimeout(exitTimer.current); };
  }, []);
  const arrive = useCallback(() => { if (!leaving.current) { setArrived(true); dispatchInvitation({ type: "arrived" }); onArrive(); } }, [onArrive]);
  const loaded = useCallback(() => setReady(true), []);
  const failed = useCallback(() => setError(true), []);
  useEffect(() => { if (direct && ready) { const frame = requestAnimationFrame(arrive); return () => cancelAnimationFrame(frame); } }, [direct, ready, arrive]);

  const exit = useCallback((updateHistory = true) => {
    if (leaving.current) return;
    leaving.current = true; locked.current = true; setExiting(true); onExitStart();
    if (updateHistory && location.hash === "#about") {
      if (history.state?.impossibleRoom) history.back();
      else history.replaceState(history.state, "", location.pathname + location.search);
    }
    exitTimer.current = setTimeout(onExit, reduced ? ROOM.reducedMs : ROOM.returnMs);
  }, [onExit, onExitStart, reduced]);
  useEffect(() => { const pop = () => { if (location.hash !== "#about") exit(false); }; window.addEventListener("popstate", pop); window.addEventListener("hashchange", pop); return () => { window.removeEventListener("popstate", pop); window.removeEventListener("hashchange", pop); }; }, [exit]);
  useEffect(() => {
    const escape = (event: globalThis.KeyboardEvent) => { if (event.key === "Escape") { event.preventDefault(); exit(); } };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [exit]);

  useEffect(() => {
    if (!arrived || exiting) return;
    if (story.phase === "overview" && invitation.phase === "revealing") return;
    if (story.phase === "focusing") {
      const timer = setTimeout(() => { if (!leaving.current) { locked.current = false; dispatch({ type: "settled" }); } }, reduced ? ROOM.reducedMs : ROOM.cameraMs);
      return () => clearTimeout(timer);
    }
    const frame = requestAnimationFrame(() => {
      if (story.phase === "complete") locked.current = false;
      if (story.phase === "reading") {
        if (reading.current) reading.current.scrollTop = 0;
        const end = !reading.current || reading.current.scrollHeight <= reading.current.clientHeight + 3;
        setAtEnd(end); intent.current.reset(performance.now(), end);
      }
    });
    const focusTimer = setTimeout(() => {
      if (story.phase === "overview") {
        if (invitation.phase === "visible") invitationButton.current?.focus({ preventScroll: true });
        else root.current?.querySelector<HTMLElement>(`.room-hotspot[data-object="${story.shown || "mirror"}"]`)?.focus({ preventScroll: true });
      }
      else if (story.phase === "complete") completionHeading.current?.focus({ preventScroll: true });
      else if (story.phase === "reading") chapterHeading.current?.focus({ preventScroll: true });
    }, story.phase === "overview" && invitation.phase === "dismissed" ? 0 : reduced ? ROOM.reducedMs : story.phase === "reading" ? ROOM.revealMs + 80 : 680);
    return () => { cancelAnimationFrame(frame); clearTimeout(focusTimer); };
  }, [arrived, exiting, story.phase, story.active, story.shown, reduced, invitation.phase]);

  const beginChapter = useCallback((id: RoomObjectId) => {
    if (locked.current || leaving.current || !arrived || mirrorFirst && id !== "mirror") return;
    if (menu.current) menu.current.open = false;
    root.current?.focus({ preventScroll: true });
    locked.current = true; dispatch({ type: "choose", id });
  }, [arrived, mirrorFirst]);
  const dismissInvitation = useCallback((mirror: boolean) => {
    if (invitation.phase !== "visible" || invitationAccepted.current || leaving.current) return;
    invitationAccepted.current = true;
    if (menu.current) menu.current.open = false;
    dispatchInvitation({ type: "dismiss", mirror });
  }, [invitation.phase]);
  useEffect(() => {
    if (invitation.phase !== "revealing" || exiting) return;
    const timer = setTimeout(() => {
      if (leaving.current) return;
      dispatchInvitation({ type: "revealed" });
      if (invitation.activateMirror) beginChapter("mirror");
    }, reduced ? ROOM.reducedMs : ROOM.invitationRevealMs);
    return () => clearTimeout(timer);
  }, [invitation.phase, invitation.activateMirror, exiting, reduced, beginChapter]);
  const choose = useCallback((id: RoomObjectId) => {
    if (invitation.phase === "visible") { if (id === "mirror") dismissInvitation(true); return; }
    if (invitation.phase === "dismissed") beginChapter(id);
  }, [invitation.phase, dismissInvitation, beginChapter]);
  function advance() {
    if (locked.current || leaving.current || story.phase !== "reading") return;
    root.current?.focus({ preventScroll: true });
    locked.current = true; dispatch({ type: "next" });
  }
  function overview() { if (leaving.current) return; root.current?.focus({ preventScroll: true }); locked.current = false; dispatch({ type: "overview" }); if (menu.current) menu.current.open = false; }
  function isAtEnd() { const area = reading.current; return Boolean(area && area.scrollTop + area.clientHeight >= area.scrollHeight - 3); }
  function measure() { const end = isAtEnd(); setAtEnd(end); intent.current.readingEnd(end, performance.now()); }
  useEffect(() => {
    if (story.phase !== "reading" || !reading.current) return;
    const area = reading.current;
    const observer = new ResizeObserver(() => {
      const end = area.scrollTop + area.clientHeight >= area.scrollHeight - 3;
      setAtEnd(end); intent.current.readingEnd(end, performance.now());
    });
    observer.observe(area); if (area.firstElementChild) observer.observe(area.firstElementChild);
    return () => observer.disconnect();
  }, [story.phase, story.shown]);
  // Native scrolling remains in the reading area; only a fresh gesture at its end
  // is interpreted as movement to the next object.
  function wheel(event: WheelEvent<HTMLElement>) {
    if (story.phase !== "reading" || locked.current || (event.target as HTMLElement).closest(".room-controls,.room-object-menu")) return;
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? size.height : 1);
    const end = isAtEnd();
    if (intent.current.wheel(delta, performance.now(), end)) advance();
    else if (!end && !(event.target as HTMLElement).closest(".room-reading-scroll,.room-controls,.room-object-menu")) reading.current?.scrollBy({ top: delta, behavior: "instant" });
  }
  function touchStart(event: TouchEvent<HTMLElement>) { touch.current = (event.target as HTMLElement).closest(".room-controls,.room-object-menu") ? null : { y: event.touches[0].clientY, end: isAtEnd() }; }
  function touchEnd(event: TouchEvent<HTMLElement>) {
    const start = touch.current; touch.current = null;
    if (start?.end && start.y - event.changedTouches[0].clientY > ROOM.scroll.touchThreshold && story.phase === "reading" && intent.current.deliberate(performance.now(), isAtEnd())) advance();
  }
  function keyboard(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); exit(); return; }
    const target = event.target as HTMLElement;
    if ((event.key === "PageDown" || event.key === " " || event.key === "ArrowRight") && !event.repeat && story.phase === "reading" && !target.closest("button,summary")) {
      if (isAtEnd()) { event.preventDefault(); if (intent.current.deliberate(performance.now(), true)) advance(); }
      else if (event.key === "PageDown" || event.key === " ") { event.preventDefault(); reading.current?.scrollBy({ top: (reading.current.clientHeight || 300) * .82, behavior: reduced ? "instant" : "smooth" }); }
    }
    if (event.key !== "Tab") return;
    const items = [...root.current!.querySelectorAll<HTMLElement>('button:not(:disabled), summary, [tabindex="0"]')].filter(node => !node.closest("[inert]") && !(node.tagName !== "SUMMARY" && node.closest("details:not([open])")) && node.getClientRects().length > 0);
    const first = items[0], last = items.at(-1);
    if (!first) { event.preventDefault(); return; }
    if (event.shiftKey && (document.activeElement === first || !items.includes(document.activeElement as HTMLElement))) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && (document.activeElement === last || !items.includes(document.activeElement as HTMLElement))) { event.preventDefault(); first.focus(); }
  }

  return <section ref={root} className="impossible-room" role="dialog" aria-modal="true" aria-labelledby="room-dialog-title" aria-describedby="room-description" tabIndex={-1} onKeyDown={keyboard} onWheel={wheel} onTouchStart={touchStart} onTouchEnd={touchEnd}
    data-phase={exiting ? "returning" : !arrived ? "entering" : story.phase} data-invitation={invitation.phase} data-object={story.active || undefined} data-side={activeObject?.side} data-paused={still || undefined} data-reduced={reduced || undefined} data-visited={story.visited.join(",")} data-ready={ready || undefined}>
    <h2 id="room-dialog-title" className="sr-only">About Me — The Impossible Room</h2>
    <p id="room-description" className="sr-only">Explore six stories in a surreal painted room. The glowing Mirror opens the first chapter. Read each chapter, then make another downward scroll or use Continue to move to the next object. Escape returns to the mountains.</p>
    <RoomArtwork key={attempt} camera={camera} active={story.active} overview={arrived && story.phase === "overview"} mirrorFirst={mirrorFirst} enabled={arrived && !exiting && story.phase === "overview" && invitation.phase !== "revealing"} paused={still} reduced={reduced} onChoose={choose} onLoad={loaded} onError={failed} />
    <RoomDust paused={still || !arrived || exiting} />
    <div className="room-reading-veil" aria-hidden="true" />
    <header className="room-controls">
      <div className="room-return-controls"><button onClick={() => exit()} disabled={exiting}>Return to the mountains</button>{arrived && story.phase !== "overview" && <button onClick={overview} disabled={exiting}>Room overview</button>}</div>
      <button className="room-motion" aria-pressed={paused || reduced} onClick={() => setPaused(value => !value)} disabled={reduced || exiting} aria-label={reduced ? "Reduced motion is enabled" : paused ? "Resume room atmosphere" : "Pause room atmosphere"}><span aria-hidden="true">{paused || reduced ? "▷" : "Ⅱ"}</span><span>{reduced ? "Reduced motion" : paused ? "Resume" : "Pause motion"}</span></button>
    </header>
    {shown && <article className="room-reader" data-treatment={shown.id} data-side={roomObject(shown.id).side} data-visible={arrived && story.phase === "reading" && !exiting || undefined} aria-labelledby="room-chapter-heading" aria-hidden={story.phase !== "reading" || undefined} inert={story.phase !== "reading" ? true : undefined}>
      <StoryChapter chapter={shown} readingRef={reading} headingRef={chapterHeading} onScroll={measure} />
      <footer className="room-reading-footer"><p aria-live="polite">{atEnd ? next ? `Scroll again for the ${chapterFor(next).object.toLowerCase()}.` : "You've explored all six objects." : "Scroll to read."}</p><div><button onClick={() => currentIndex > 0 && choose(story.order[currentIndex - 1])} disabled={currentIndex <= 0}>Previous</button><button onClick={advance} disabled={!atEnd}>{next ? "Continue" : "Finish exploring"}</button></div></footer>
    </article>}
    {arrived && story.phase === "complete" && <div className="room-completion"><p className="room-small-label">All six objects explored</p><h3 ref={completionHeading} tabIndex={-1}>A little more of me.</h3><p>The room is still yours to explore.</p><div><button onClick={overview}>Revisit the room</button><button onClick={() => exit()}>Return to the mountains</button></div></div>}
    {arrived && <footer className="room-navigation"><span className="room-progress" aria-label={`${story.visited.length} of 6 objects explored`}>{String(story.visited.length).padStart(2,"0")}<span aria-hidden="true"> / </span>06</span><details ref={menu} className="room-object-menu"><summary>Objects</summary><nav aria-label="Choose an About Me chapter">{CHAPTERS.map(chapter => <button key={chapter.id} onClick={() => choose(chapter.id)} disabled={story.phase === "focusing" || exiting || invitation.phase === "revealing" || mirrorFirst && chapter.id !== "mirror"} aria-label={`${chapter.object}: ${chapter.theme}${story.visited.includes(chapter.id) ? ", explored" : ""}`} aria-current={story.active === chapter.id ? "step" : undefined}><span>{chapter.object}</span><span className="room-menu-theme">{chapter.theme}</span>{story.visited.includes(chapter.id) && <span className="room-visited-mark" aria-hidden="true">✓</span>}</button>)}</nav></details></footer>}
    {!arrived && !direct && !exiting && <AboutRoomEntry origin={origin} reduced={reduced} ready={ready && !error} onComplete={arrive} />}
    {arrived && (invitation.phase === "visible" || invitation.phase === "revealing") && <FrostedInvitation phase={invitation.phase} camera={camera} reduced={reduced} buttonRef={invitationButton} onDismiss={dismissInvitation} />}
    {error && <div className="room-error" role="alert"><p>The room artwork could not be loaded.</p><button onClick={() => { setError(false); setReady(false); setAttempt(value => value + 1); }}>Try again</button></div>}
    <span className="sr-only" role="status" aria-live="polite">{exiting ? "Returning to the mountains." : !arrived ? "Opening the painted canvas." : story.phase === "focusing" ? `Approaching the ${story.active && chapterFor(story.active).object.toLowerCase()}.` : story.phase === "complete" ? "All six stories explored." : story.phase === "overview" ? invitation.phase === "visible" ? "Click the glowing object." : invitation.phase === "revealing" ? "Revealing the room." : mirrorFirst ? "The Mirror is ready to select." : "Room overview. Choose an object." : `${story.active && chapterFor(story.active).object}. ${story.visited.length} of six objects explored.`}</span>
  </section>;
}
