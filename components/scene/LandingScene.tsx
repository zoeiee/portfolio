"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { CATEGORIES, SCENE, type CategoryId, type Point } from "@/lib/scene-config";
import { LandscapeBackground } from "./LandscapeBackground";
import { MountainNavigation } from "./MountainNavigation";
import { StarfieldCanvas } from "./StarfieldCanvas";
import { GalaxyTransition } from "./GalaxyTransition";
import { NameLettering } from "./NameLettering";
import dynamic from "next/dynamic";

const AboutGalaxy = dynamic(() => import("../about/AboutGalaxy"), { ssr: false });

const subscribeMotion = (callback: () => void) => {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
};
const getMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const getServerMotion = () => false;

function OrbitMark({ small = false }: { small?: boolean }) {
  return <svg className={small ? "orbit-mark small" : "orbit-mark"} width="34" height="34" viewBox="0 0 34 34" fill="none" aria-hidden="true">
    <circle cx="17" cy="17" r="9" stroke="currentColor" strokeWidth="0.65" />
    <ellipse cx="17" cy="17" rx="16" ry="5.5" transform="rotate(-39 17 17)" stroke="currentColor" strokeWidth="0.65" />
    <circle cx="28.5" cy="7" r="1.6" fill="currentColor" />
  </svg>;
}

export function LandingScene() {
  const rootRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const returnRef = useRef<HTMLButtonElement>(null);
  const selectedRef = useRef<CategoryId | null>(null);
  const aboutReturnFocusRef = useRef(false);
  const reduceMotion = useSyncExternalStore(subscribeMotion, getMotion, getServerMotion);
  const [manualPause, setManualPause] = useState(false);
  const [aboutReturning, setAboutReturning] = useState(false);
  const [journey, setJourney] = useState<{ id: CategoryId; origin: Point; arrived: boolean } | null>(null);
  const paused = manualPause || reduceMotion;

  const select = useCallback((id: CategoryId, origin: Point) => {
    if (selectedRef.current) return;
    selectedRef.current = id;
    setJourney({ id, origin, arrived: false });
  }, []);
  const arrive = useCallback(() => setJourney(current => current ? { ...current, arrived: true } : null), []);
  const departAbout = useCallback(() => setAboutReturning(true), []);
  const returnHome = useCallback(() => {
    const previous = selectedRef.current;
    aboutReturnFocusRef.current = previous === "about";
    navRef.current?.querySelector<HTMLButtonElement>(`[data-category="${previous}"]`)?.removeAttribute("data-selected");
    setJourney(null);
    setAboutReturning(false);
    selectedRef.current = null;
    requestAnimationFrame(() => navRef.current?.querySelector<HTMLButtonElement>(`[data-category="${previous}"]`)?.focus({ preventScroll: true }));
  }, []);

  useEffect(() => {
    if (journey || !aboutReturnFocusRef.current) return;
    aboutReturnFocusRef.current = false;
    navRef.current?.querySelector<HTMLButtonElement>('[data-category="about"]')?.focus({ preventScroll: true });
  }, [journey]);

  useEffect(() => {
    if (!journey) return;
    if (journey.arrived) titleRef.current?.focus({ preventScroll: true });
    function keydown(event: KeyboardEvent) {
      if (journey?.id === "about" && rootRef.current?.querySelector(".about-galaxy")) return;
      if (event.key === "Escape") { event.preventDefault(); returnHome(); }
      if (event.key === "Tab" && journey?.arrived) {
        event.preventDefault(); returnRef.current?.focus();
      }
    }
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, [journey, returnHome]);

  const selected = CATEGORIES.find(category => category.id === journey?.id);
  return (
    <main ref={rootRef} className="landing-scene" data-motion={paused ? "paused" : "running"} data-journey={journey ? "active" : undefined} data-about-returning={aboutReturning || undefined} style={{ "--label-glow-alpha": SCENE.meteors.glowIntensity * 0.72, "--label-halo-alpha": SCENE.meteors.glowIntensity * 0.36 } as CSSProperties}>
      <div className="scene-content" aria-hidden={journey ? true : undefined} inert={journey ? true : undefined}>
        <LandscapeBackground />
        <div className="scene-introduction">
          <h1><span className="sr-only">Aditi Jha.</span><NameLettering /></h1>
          <p className="introduction-line">A curious mind. An infinite sky.</p>
          <span className="introduction-rule" />
        </div>
        <MountainNavigation navRef={navRef} onSelect={select} disabled={Boolean(journey)} />
        <footer className="scene-footer">
          <span className="location-caption" aria-hidden="true" />
          <p className="exploration-hint">Follow a falling star. Find a little of me.</p>
          <button className="motion-toggle" onClick={() => setManualPause(value => !value)} aria-label={reduceMotion ? "Reduced motion is enabled by your device" : paused ? "Resume sky animations" : "Pause sky animations"} aria-pressed={paused} disabled={reduceMotion}>
            {paused ? <svg width="10" height="12" viewBox="0 0 10 12" fill="none" aria-hidden="true"><path d="m2 2 6 4-6 4V2Z" stroke="currentColor" /></svg> : <svg width="10" height="12" viewBox="0 0 10 12" fill="none" aria-hidden="true"><path d="M3 2v8M7 2v8" stroke="currentColor" /></svg>}
            <span>{reduceMotion ? "Reduced motion" : paused ? "Sky paused" : "Pause the sky"}</span>
          </button>
        </footer>
      </div>
      <StarfieldCanvas rootRef={rootRef} navRef={navRef} paused={paused || Boolean(journey)} />
      {journey?.id === "about" && <AboutGalaxy origin={journey.origin} reduced={reduceMotion || manualPause} onArrive={arrive} onExit={returnHome} onExitStart={departAbout} />}
      {journey && journey.id !== "about" && !journey.arrived && <GalaxyTransition origin={journey.origin} reduced={reduceMotion || manualPause} onComplete={arrive} />}
      {journey?.arrived && journey.id !== "about" && <section className="destination" role="dialog" aria-modal="true" aria-labelledby="destination-title">
        <div className="destination-stars" aria-hidden="true" />
        <div className="destination-content">
          <OrbitMark />
          <p className="eyebrow">A DIFFERENT CORNER OF MY UNIVERSE</p>
          <h2 id="destination-title" ref={titleRef} tabIndex={-1}>{selected?.label}</h2>
          <p className="destination-note">There’s more to discover here. In time.</p>
          <button className="return-button" onClick={returnHome} ref={returnRef}><span className="return-orbit" aria-hidden="true">↶</span>Return to the mountains</button>
          <span className="escape-hint">ESC TO RETURN</span>
        </div>
        <span className="destination-signature">ADITI JHA · A PERSONAL UNIVERSE</span>
      </section>}
      <span className="sr-only" role="status" aria-live="polite">{journey ? journey.arrived ? journey.id === "about" ? "About Me. Crimson nebula. Escape returns to the mountains." : `${selected?.label}. Destination preview. Escape returns to the mountains.` : `Travelling to ${selected?.label}.` : "Explore four mountain gateways: About Me, My Works, Contact Me, A Bit of Life."}</span>
    </main>
  );
}
