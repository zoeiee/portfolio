"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CONTACT, contactLinks, emailAddress } from "@/data/contact";
import { HimalayanSketch } from "./HimalayanSketch";
import "./contact.css";

export default function ContactMe({ reduced, direct = false, onArrive, onExit }: {
  reduced: boolean; direct?: boolean; onArrive: () => void; onExit: () => void;
}) {
  const root = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const animations = useRef<Animation[]>([]);
  const homeLabels = useRef<HTMLElement[]>([]);
  const phaseRef = useRef(direct ? "open" : "entering");
  const alive = useRef(true);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [phase, setPhase] = useState(direct ? "open" : "entering");
  const [copyState, setCopyState] = useState<"idle" | "copying" | "copied" | "manual">("idle");
  const links = contactLinks(CONTACT);
  const email = emailAddress(CONTACT.email);

  const exit = useCallback((changeHistory = true) => {
    if (phaseRef.current === "returning") return;
    phaseRef.current = "returning";
    const element = root.current;
    if (!element) return;
    const currentOpacity = getComputedStyle(element).opacity;
    animations.current.forEach(animation => animation.cancel());
    element.style.opacity = currentOpacity;
    setPhase("returning");
    if (changeHistory && location.hash === "#contact") {
      if (history.state?.contactPage && !direct) history.back();
      else history.replaceState(history.state, "", location.pathname + location.search);
    }
    const duration = changeHistory && !reduced ? 360 : 0;
    const fade = element.animate([{ opacity: currentOpacity }, { opacity: 0 }], { duration, fill: "forwards", easing: "ease-out" });
    const labels = homeLabels.current.map(label => label.animate([{ opacity: 0 }, { opacity: 1 }], { duration, fill: "forwards" }));
    animations.current = [fade, ...labels];
    void fade.finished.then(() => { if (alive.current) onExit(); }).catch(() => undefined);
  }, [direct, onExit, reduced]);

  useEffect(() => {
    const element = root.current!;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    alive.current = true;
    homeLabels.current = [...element.closest(".landing-scene")!.querySelectorAll<HTMLElement>(
      ":scope > .scene-content .scene-introduction, :scope > .scene-content .mountain-navigation, :scope > .scene-content .scene-footer"
    )];
    const originalOpacity = homeLabels.current.map(label => label.style.opacity);
    const duration = reduced ? 120 : 1180;
    const ready = () => {
      if (!alive.current || phaseRef.current === "returning") return;
      phaseRef.current = "open";
      setPhase("open");
      onArrive();
    };
    if (direct) {
      homeLabels.current.forEach(label => { label.style.opacity = "0"; });
      ready();
    } else {
      const start = document.timeline.currentTime;
      const paper = element.animate([{ opacity: 0 }, { opacity: 1 }], { duration, fill: "both", easing: "cubic-bezier(.25,.1,.25,1)" });
      const ink = element.querySelector<HTMLElement>(".contact-content")!.animate(
        [{ opacity: 0, transform: reduced ? "none" : "translateY(6px)", offset: 0 }, { opacity: 0, transform: reduced ? "none" : "translateY(6px)", offset: .43 }, { opacity: 1, transform: "translateY(0)" }],
        { duration, fill: "both", easing: "ease-out" }
      );
      const mountains = element.querySelector<HTMLElement>(".contact-mountains")!.animate(
        [{ opacity: 0, transform: reduced ? "none" : "translateY(10px)" }, { opacity: 1, transform: "translateY(0)" }],
        { duration, fill: "both", easing: "ease-out" }
      );
      const labels = homeLabels.current.map(label => label.animate([{ opacity: 1 }, { opacity: 0 }], { duration: reduced ? 80 : 320, fill: "both" }));
      animations.current = [paper, ink, mountains, ...labels];
      if (start !== null) animations.current.forEach(animation => { animation.startTime = start; });
      void paper.finished.then(ready).catch(() => undefined);
    }
    return () => {
      alive.current = false;
      animations.current.forEach(animation => animation.cancel());
      homeLabels.current.forEach((label, index) => { label.style.opacity = originalOpacity[index]; });
      document.body.style.overflow = previousOverflow;
      if (copyTimer.current) clearTimeout(copyTimer.current);
    };
  }, [direct, onArrive, reduced]);

  useEffect(() => {
    if (phase === "open") heading.current?.focus({ preventScroll: true });
  }, [phase]);

  useEffect(() => {
    const pop = () => { if (location.hash !== "#contact") exit(false); };
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); exit(); return; }
      if (event.key !== "Tab") return;
      const controls = [...root.current!.querySelectorAll<HTMLElement>("a[href],button:not(:disabled)")].filter(element => !element.closest("[inert]"));
      const first = controls[0], last = controls.at(-1);
      if (!first || !last) { event.preventDefault(); return; }
      const inside = root.current?.contains(document.activeElement);
      if (event.shiftKey && (document.activeElement === first || !inside)) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && (document.activeElement === last || !inside)) { event.preventDefault(); first.focus(); }
    };
    window.addEventListener("popstate", pop);
    window.addEventListener("hashchange", pop);
    window.addEventListener("keydown", keydown);
    return () => {
      window.removeEventListener("popstate", pop);
      window.removeEventListener("hashchange", pop);
      window.removeEventListener("keydown", keydown);
    };
  }, [exit]);

  async function copyEmail() {
    if (!email || copyState === "copying") return;
    setCopyState("copying");
    if (copyTimer.current) clearTimeout(copyTimer.current);
    try {
      await navigator.clipboard.writeText(email);
      if (!alive.current) return;
      setCopyState("copied");
      copyTimer.current = setTimeout(() => setCopyState("idle"), 2200);
    } catch {
      if (alive.current) setCopyState("manual");
    }
  }

  const active = phase === "open";
  return <section ref={root} className="contact-page" data-phase={phase} role="dialog" aria-modal="true" aria-labelledby="contact-title" tabIndex={-1}>
    <div className="contact-sheet">
      <a className="contact-back" href="#home" onClick={event => { event.preventDefault(); exit(); }}>← back home</a>
      <div className="contact-content" inert={!active || undefined}>
        <h2 id="contact-title" ref={heading} tabIndex={-1}>Let&apos;s talk.</h2>
        <nav aria-label="Contact links">
          <ol>
            {links.map(link => <li key={link.id}>
              <span className="contact-number" aria-hidden="true">{link.number}.</span>
              <a href={link.href} target={link.external ? "_blank" : undefined} rel={link.external ? "noopener noreferrer" : undefined}>
                {link.label}<span className="contact-link-arrow" aria-hidden="true"> ↗</span>
              </a>
              {link.id === "email" && <button className="contact-copy" onClick={copyEmail} disabled={copyState === "copying"} aria-label="Copy email address">{copyState === "copied" ? "copied" : "copy"}</button>}
            </li>)}
          </ol>
        </nav>
        <span className="contact-copy-feedback" role="status" aria-live="polite">
          {copyState === "copied" ? "Email copied." : copyState === "manual" ? <>Copy this address: <span>{email}</span></> : ""}
        </span>
        <aside className="contact-annotation" aria-hidden="true">
          <span>find me here</span>
          <svg width="124" height="78" viewBox="0 0 124 78" fill="none">
            <path d="M113 8c4 18-9 33-29 42-17 7-41 10-68 8m0 0 12-8m-12 8 13 6" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </aside>
      </div>
      <div className="contact-mountains"><HimalayanSketch/></div>
      <footer className="contact-signature"><span>{CONTACT.name}</span><span>{CONTACT.country}</span></footer>
    </div>
  </section>;
}
