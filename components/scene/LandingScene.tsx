"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { CATEGORIES, SCENE, type CategoryId, type Point } from "@/lib/scene-config";
import { LandscapeBackground } from "./LandscapeBackground";
import { LandscapeToneDefinitions } from "./LandscapeToneDefinitions";
import { MountainNavigation } from "./MountainNavigation";
import { StarfieldCanvas } from "./StarfieldCanvas";
import { GalaxyTransition } from "./GalaxyTransition";
import { NameLettering } from "./NameLettering";
import dynamic from "next/dynamic";
import { warmRoomAssets } from "@/lib/impossible-room/preload";
import "../room/impossible-room.css";

const ImpossibleRoom = dynamic(() => import("../room/ImpossibleRoom"), { ssr: false });
const ContactMe = dynamic(() => import("../contact/ContactMe"), { ssr: false });
const warmContact = () => { void import("../contact/ContactMe").then(() => document.fonts.load('400 19px "Contact Notes"')).catch(() => {}); };
const MyWorks = dynamic(() => import("../works/BeneathMountains"), { ssr: false });
const warmWorks = () => { void import("../works/BeneathMountains").then(module=>module.preloadMountains()).catch(()=>{}); };
const warmRoom = (urgent = false) => {
  void import("../room/ImpossibleRoom").catch(()=>{});
  void warmRoomAssets(urgent);
};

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
  const contactReturnFocusRef = useRef(false);
  const worksReturnFocusRef = useRef(false);
  const reduceMotion = useSyncExternalStore(subscribeMotion, getMotion, getServerMotion);
  const [manualPause, setManualPause] = useState(false);
  const [aboutReturning, setAboutReturning] = useState(false);
  const [worksReturning, setWorksReturning] = useState(false);
  const [journey, setJourney] = useState<{ id: CategoryId; origin: Point; arrived: boolean; direct?: boolean } | null>(null);
  const paused = manualPause || reduceMotion;

  useEffect(()=>{
    const about=navRef.current?.querySelector<HTMLButtonElement>('[data-category="about"]');
    const intent=()=>warmRoom(true);
    about?.addEventListener("pointerenter",intent); about?.addEventListener("focus",intent); about?.addEventListener("touchstart",intent,{passive:true});
    // Start only once the homepage has had time to paint; input intent can
    // promote the same cached requests immediately without delaying the click.
    const idle=window.requestIdleCallback?.(()=>warmRoom(),{timeout:1400});
    const fallback=idle===undefined?setTimeout(()=>warmRoom(),500):undefined;
    return()=>{if(idle!==undefined)window.cancelIdleCallback(idle);clearTimeout(fallback);about?.removeEventListener("pointerenter",intent);about?.removeEventListener("focus",intent);about?.removeEventListener("touchstart",intent);};
  },[]);

  useEffect(()=>{
    const works=navRef.current?.querySelector<HTMLButtonElement>('[data-category="works"]');
    works?.addEventListener("pointerenter",warmWorks);works?.addEventListener("focus",warmWorks);works?.addEventListener("touchstart",warmWorks,{passive:true});
    const idleWarm=()=>{if(!selectedRef.current)warmWorks();};
    const idle=window.requestIdleCallback?.(idleWarm,{timeout:1700});const fallback=idle===undefined?setTimeout(idleWarm,750):undefined;
    return()=>{if(idle!==undefined)window.cancelIdleCallback(idle);clearTimeout(fallback);works?.removeEventListener("pointerenter",warmWorks);works?.removeEventListener("focus",warmWorks);works?.removeEventListener("touchstart",warmWorks);};
  },[]);

  useEffect(() => {
    const contact = navRef.current?.querySelector<HTMLButtonElement>('[data-category="contact"]');
    contact?.addEventListener("pointerenter", warmContact);
    contact?.addEventListener("focus", warmContact);
    contact?.addEventListener("touchstart", warmContact, { passive: true });
    return () => {
      contact?.removeEventListener("pointerenter", warmContact);
      contact?.removeEventListener("focus", warmContact);
      contact?.removeEventListener("touchstart", warmContact);
    };
  }, []);

  const select = useCallback((id: CategoryId, origin: Point) => {
    if (selectedRef.current) return;
    selectedRef.current = id;
    if (id === "about") {
      warmRoom(true);
      if(rootRef.current)rootRef.current.dataset.entryClickAt=String(performance.now());
      history.pushState({ ...history.state, impossibleRoom: true }, "", "#about");
    }
    if(id==="works"){warmWorks();history.pushState({...history.state,worksMountain:true},"","#works");}
    if (id === "contact") {
      warmContact();
      history.pushState({ ...history.state, contactPage: true }, "", "#contact");
    }
    setJourney({ id, origin, arrived: false });
  }, []);
  const arrive = useCallback(() => setJourney(current => current ? { ...current, arrived: true } : null), []);
  const departAbout = useCallback(() => setAboutReturning(true), []);
  const departWorks = useCallback(() => setWorksReturning(true), []);
  const returnHome = useCallback(() => {
    const previous = selectedRef.current;
    if (previous === "about" && location.hash === "#about") {
      if (history.state?.impossibleRoom) history.back();
      else history.replaceState(history.state, "", location.pathname + location.search);
    }
    if(previous==="works"&&location.hash.startsWith("#works"))history.replaceState(history.state,"",location.pathname+location.search);
    if (previous === "contact" && location.hash === "#contact") history.replaceState(history.state, "", location.pathname + location.search);
    aboutReturnFocusRef.current = previous === "about";
    contactReturnFocusRef.current = previous === "contact";
    worksReturnFocusRef.current = previous === "works";
    navRef.current?.querySelector<HTMLButtonElement>(`[data-category="${previous}"]`)?.removeAttribute("data-selected");
    setJourney(null);
    setAboutReturning(false);
    setWorksReturning(false);
    selectedRef.current = null;
    requestAnimationFrame(() => navRef.current?.querySelector<HTMLButtonElement>(`[data-category="${previous}"]`)?.focus({ preventScroll: true }));
  }, []);

  useEffect(()=>{
    let frame=0;
    const directWorks=()=>{if(!/^#works(?:\/|$)/.test(location.hash)||selectedRef.current)return;frame=requestAnimationFrame(()=>{if(selectedRef.current)return;selectedRef.current="works";warmWorks();setJourney({id:"works",origin:{x:innerWidth*.46,y:innerHeight*.72},arrived:false,direct:true});});};
    directWorks();window.addEventListener("popstate",directWorks);window.addEventListener("hashchange",directWorks);return()=>{cancelAnimationFrame(frame);window.removeEventListener("popstate",directWorks);window.removeEventListener("hashchange",directWorks);};
  },[]);

  useEffect(() => {
    let frame = 0;
    const directContact = () => {
      if (location.hash !== "#contact" || selectedRef.current) return;
      frame = requestAnimationFrame(() => {
        if (selectedRef.current) return;
        selectedRef.current = "contact";
        warmContact();
        setJourney({ id: "contact", origin: { x: 0, y: 0 }, arrived: false, direct: true });
      });
    };
    directContact();
    window.addEventListener("popstate", directContact);
    window.addEventListener("hashchange", directContact);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("popstate", directContact);
      window.removeEventListener("hashchange", directContact);
    };
  }, []);

  useEffect(() => {
    let frame = 0;
    const directAbout = () => {
      if (location.hash !== "#about" || selectedRef.current) return;
      frame = requestAnimationFrame(() => {
        if (selectedRef.current) return;
        const marker = navRef.current?.querySelector<HTMLElement>('[data-category="about"] .peak-marker')?.getBoundingClientRect();
        selectedRef.current = "about";
        setJourney({ id: "about", origin: marker ? { x: marker.left + marker.width / 2, y: marker.top + marker.height / 2 } : { x: innerWidth * .2, y: innerHeight * .75 }, arrived: false, direct: true });
      });
    };
    directAbout(); window.addEventListener("popstate", directAbout); window.addEventListener("hashchange", directAbout);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("popstate", directAbout); window.removeEventListener("hashchange", directAbout); };
  }, []);

  useEffect(() => {
    if (journey || !worksReturnFocusRef.current) return;
    worksReturnFocusRef.current = false;
    navRef.current?.querySelector<HTMLButtonElement>('[data-category="works"]')?.focus({ preventScroll: true });
  }, [journey]);

  useEffect(() => {
    if (journey || !contactReturnFocusRef.current) return;
    contactReturnFocusRef.current = false;
    navRef.current?.querySelector<HTMLButtonElement>('[data-category="contact"]')?.focus({ preventScroll: true });
  }, [journey]);

  useEffect(() => {
    if (journey || !aboutReturnFocusRef.current) return;
    aboutReturnFocusRef.current = false;
    navRef.current?.querySelector<HTMLButtonElement>('[data-category="about"]')?.focus({ preventScroll: true });
  }, [journey]);

  useEffect(() => {
    if (!journey) return;
    if (journey.arrived) titleRef.current?.focus({ preventScroll: true });
    function keydown(event: KeyboardEvent) {
      if (journey?.id === "about" && rootRef.current?.querySelector(".impossible-room")) return;
      if (journey?.id === "works" && rootRef.current?.querySelector(".works-world")) return;
      if (journey?.id === "contact" && rootRef.current?.querySelector(".contact-page")) return;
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
    <main ref={rootRef} className="landing-scene" data-motion={paused ? "paused" : "running"} data-journey={journey ? "active" : undefined} data-about-returning={aboutReturning || undefined} data-contact-open={journey?.id === "contact" || undefined} data-room-open={journey?.id === "about" || undefined} data-room-entering={journey?.id === "about" && !journey.arrived && !aboutReturning || undefined} data-works-open={journey?.id==="works"||undefined} data-works-entering={journey?.id==="works"&&!journey.arrived||undefined} data-works-returning={worksReturning||undefined} style={{ "--label-glow-alpha": SCENE.meteors.glowIntensity * 0.72, "--label-halo-alpha": SCENE.meteors.glowIntensity * 0.36 } as CSSProperties}>
      <LandscapeToneDefinitions />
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
      {journey?.id === "about" && <ImpossibleRoom origin={journey.origin} reduced={reduceMotion || manualPause} direct={journey.direct} onArrive={arrive} onExit={returnHome} onExitStart={departAbout} />}
      {journey?.id==="works"&&<MyWorks origin={journey.origin} reduced={reduceMotion||manualPause} direct={journey.direct} onArrive={arrive} onExit={returnHome} onExitStart={departWorks}/>}
      {journey?.id === "contact" && <ContactMe reduced={reduceMotion || manualPause} direct={journey.direct} onArrive={arrive} onExit={returnHome}/>}
      {journey && journey.id !== "about" && journey.id!=="works" && journey.id !== "contact" && !journey.arrived && <GalaxyTransition origin={journey.origin} reduced={reduceMotion || manualPause} onComplete={arrive} />}
      {journey?.arrived && journey.id !== "about" && journey.id!=="works" && journey.id !== "contact" && <section className="destination" role="dialog" aria-modal="true" aria-labelledby="destination-title">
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
      <span className="sr-only" role="status" aria-live="polite">{journey ? journey.arrived ? journey.id === "about" ? "About Me. The Impossible Room. Escape returns to the mountains." : journey.id === "contact" ? "Contact Me. Let’s talk. Escape returns to the mountains." : journey.id==="works"?"My Works. Beneath the Mountains. Escape returns to the mountains.":`${selected?.label}. Destination preview. Escape returns to the mountains.` : `Travelling to ${selected?.label}.` : "Explore four mountain gateways: About Me, My Works, Contact Me, A Bit of Life."}</span>
    </main>
  );
}
