"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { createAboutRenderer, type GalaxyRenderer } from "@/lib/about-galaxy/renderer";
import type { Detail } from "@/lib/about-galaxy/config";
import type { Point } from "@/lib/scene-config";
import "./about-galaxy.css";

export default function AboutGalaxy({ origin, reduced, onArrive, onExit, onExitStart }: {
  origin: Point; reduced: boolean; onArrive: () => void; onExit: () => void; onExitStart: () => void;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const gpuRef = useRef<HTMLCanvasElement>(null);
  const fallbackRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const rendererRef = useRef<GalaxyRenderer | null>(null);
  const leavingRef = useRef(false);
  const returnTimer = useRef<number | null>(null);
  const [arrived, setArrived] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [paused, setPaused] = useState(false);
  const [detail, setDetail] = useState<Detail>("auto");
  const [mode, setMode] = useState<"loading" | "webgl2" | "canvas2d">("loading");
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const effectivePaused = paused || reduced;
  const motionRef = useRef({ paused: effectivePaused, reduced });
  useEffect(() => { motionRef.current = { paused: effectivePaused, reduced }; rendererRef.current?.reduced(reduced); rendererRef.current?.pause(effectivePaused); }, [effectivePaused, reduced]);

  useEffect(() => {
    let cancelled = false;
    const abort = new AbortController();
    const root = rootRef.current!;
    root.focus({ preventScroll: true });
    void createAboutRenderer({
      canvas: gpuRef.current!, fallbackCanvas: fallbackRef.current!, root, origin, signal: abort.signal,
      reduced: motionRef.current.reduced,
      onReady: kind => { if (!cancelled) setMode(kind); },
      onArrive: () => { if (!cancelled && !leavingRef.current) { setArrived(true); onArrive(); } },
      onExitStart,
      onExit,
    }).then(renderer => {
      if (cancelled || leavingRef.current) { renderer.dispose(); return; }
      rendererRef.current = renderer; renderer.pause(motionRef.current.paused);
    }).catch(reason => { if (!cancelled) setError(reason instanceof Error ? reason.message : "The scene could not be loaded."); });
    return () => { cancelled = true; abort.abort(); rendererRef.current?.dispose(); rendererRef.current = null; };
  }, [origin, onArrive, onExit, onExitStart, attempt]);
  useEffect(() => { if (arrived) titleRef.current?.focus({ preventScroll: true }); }, [arrived]);
  useEffect(() => () => { if (returnTimer.current !== null) window.clearTimeout(returnTimer.current); }, []);

  const exit = useCallback(() => {
    if (leavingRef.current) return;
    leavingRef.current = true; setLeaving(true);
    if (rendererRef.current) rendererRef.current.exit();
    else { onExitStart(); returnTimer.current = window.setTimeout(onExit, 180); }
  }, [onExit, onExitStart]);

  function keyboard(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); exit(); }
    if (event.key !== "Tab") return;
    const controls = [...rootRef.current!.querySelectorAll<HTMLElement>('button:not(:disabled), select:not(:disabled)')];
    const first = controls[0], last = controls[controls.length - 1];
    if (!first) { event.preventDefault(); return; }
    if (event.shiftKey && (document.activeElement === first || !controls.includes(document.activeElement as HTMLElement))) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && (document.activeElement === last || !controls.includes(document.activeElement as HTMLElement))) { event.preventDefault(); first.focus(); }
  }

  return (
    <section className="about-galaxy" ref={rootRef} role="dialog" aria-modal="true" aria-labelledby="about-title" aria-describedby="about-description" tabIndex={-1} onKeyDown={keyboard} data-state={leaving ? "exiting" : arrived ? "arrived" : "arriving"}>
      <div className="about-universe" aria-hidden="true">
        <canvas key={`gpu-${attempt}`} className="about-render-surface about-gpu" ref={gpuRef} />
        <canvas key={`fallback-${attempt}`} className="about-render-surface about-fallback" ref={fallbackRef} />
      </div>
      <header className="about-controls">
        <button className="about-return" onClick={exit} disabled={leaving}>Return to the mountains</button>
        <button className="about-pause" disabled={reduced || !arrived || leaving} onClick={() => setPaused(value => !value)} aria-pressed={effectivePaused} aria-label={reduced ? "Reduced motion is enabled" : effectivePaused ? "Resume galaxy motion" : "Pause galaxy motion"}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">{effectivePaused ? <path d="m3 2 6 4-6 4V2Z" stroke="currentColor" /> : <path d="M4 2v8M8 2v8" stroke="currentColor" />}</svg>
          <span>{reduced ? "Reduced motion" : paused ? "Motion paused" : "Pause motion"}</span>
        </button>
      </header>
      <div className="about-layout">
        <div className="about-copy">
          <h2 id="about-title" ref={titleRef} tabIndex={-1}>About Me</h2>
          <p>Introduction coming soon.</p>
        </div>
      </div>
      <p id="about-description" className="sr-only">An immersive crimson nebula. Gas, dust and stars move slowly at different depths. Use Pause motion to hold the view, or Escape to return to the mountains. Biography content will be added later.</p>
      <footer className="about-detail">
        {mode === "canvas2d" && <span className="about-graphics-note">Reduced graphics</span>}
        <label>Detail <select aria-label="Galaxy visual detail" disabled={!arrived || leaving} value={detail} onChange={event => { const value = event.target.value as Detail; setDetail(value); rendererRef.current?.detail(value); }}>
          <option value="auto">Automatic</option><option value="high">High detail</option><option value="low">Lower detail</option>
        </select></label>
      </footer>
      <span className="sr-only" role="status" aria-live="polite">{error || (leaving ? "Returning to the mountains." : arrived ? "About Me. You have arrived inside the crimson nebula." : "Travelling into the crimson nebula.")}</span>
      {error && <div className="about-error" role="alert"><p>{error}</p><button onClick={() => { setError(null); setAttempt(value => value + 1); }}>Try again</button></div>}
    </section>
  );
}
