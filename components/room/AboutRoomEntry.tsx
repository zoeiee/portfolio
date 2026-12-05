"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, type CSSProperties } from "react";
import { ROOM } from "@/lib/impossible-room/config";
import { fracturePolygons } from "@/lib/impossible-room/math";
import type { Point } from "@/lib/scene-config";

const ease = (value: number) => { const p = Math.max(0, Math.min(1, value)); return p * p * (3 - 2 * p); };

export function AboutRoomEntry({ origin, reduced, ready, onComplete }: { origin: Point; reduced: boolean; ready: boolean; onComplete: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const meteor = useRef<SVGLineElement>(null);
  const head = useRef<SVGCircleElement>(null);
  const viewport = useMemo(() => ({ width: window.innerWidth, height: window.innerHeight }), []);
  const normalized = useMemo(() => ({ x: origin.x / viewport.width, y: origin.y / viewport.height }), [origin, viewport]);
  const pieces = useMemo(() => fracturePolygons(normalized), [normalized]);

  useLayoutEffect(() => {
    const element = root.current!;
    const scene = element.closest(".landing-scene")!;
    const source = scene.querySelector<HTMLElement>(":scope > .scene-content");
    const stars = scene.querySelector<HTMLCanvasElement>(":scope > .starfield-canvas");
    const slots = [...element.querySelectorAll<HTMLElement>(".room-fragment-snapshot")];
    if (!reduced && source) for (const slot of slots) {
      const clone = source.cloneNode(true) as HTMLElement;
      clone.style.width = `${source.clientWidth}px`; clone.style.height = `${source.clientHeight}px`;
      clone.removeAttribute("inert"); clone.setAttribute("aria-hidden", "true");
      clone.querySelectorAll("[id]").forEach(node => node.removeAttribute("id"));
      clone.querySelectorAll<HTMLElement>("button").forEach(node => { node.tabIndex = -1; });
      slot.appendChild(clone);
      if (stars) {
        const snapshot = document.createElement("canvas");
        snapshot.width = stars.width; snapshot.height = stars.height; snapshot.className = "starfield-canvas";
        snapshot.style.width = `${stars.clientWidth}px`; snapshot.style.height = `${stars.clientHeight}px`;
        snapshot.getContext("2d")?.drawImage(stars, 0, 0); slot.appendChild(snapshot);
      }
    }
    return () => slots.forEach(slot => slot.replaceChildren());
  }, [reduced]);

  useEffect(() => {
    if (!ready) return;
    const element = root.current!;
    const fragments = [...element.querySelectorAll<HTMLElement>(".room-fragment")];
    const scene = element.closest<HTMLElement>(".landing-scene")!;
    const gateway = scene.querySelector<HTMLElement>('[data-category="about"]');
    const previousGlow = gateway?.getAttribute("data-glowing");
    let frame = 0, previous = 0, elapsed = 0, completed = false, impacted = false;
    const duration = reduced ? ROOM.reducedMs : ROOM.entryMs;
    function tick(now: number) {
      if (document.hidden) { previous = 0; frame = 0; return; }
      if (previous) elapsed += Math.min(50, now - previous);
      previous = now;
      const time = Math.min(duration, elapsed);
      const stage = reduced ? "direct" : time < ROOM.meteorMs ? "meteor" : time < 1030 ? "fracture" : "peeling";
      element.dataset.stage = stage;
      const peel = ease((time - 950) / 1450);
      element.closest<HTMLElement>(".impossible-room")?.style.setProperty("--room-arrival", String(reduced ? 1 : ease((time - 680) / (ROOM.entryMs - 680))));
      element.style.setProperty("--room-peel", String(peel));
      element.style.setProperty("--room-crack", String(ease((time - ROOM.meteorMs) / ROOM.crackMs)));
      element.style.opacity = reduced ? String(1 - ease(time / duration)) : "1";
      if (!reduced) {
        const p = ease(time / ROOM.meteorMs);
        const start = { x: Math.min(.92, normalized.x + .28), y: Math.max(.06, normalized.y - .47) };
        const x = start.x + (normalized.x - start.x) * p;
        const y = start.y + (normalized.y - start.y) * p;
        const tail = Math.min(.13, p);
        meteor.current?.setAttribute("x1", String((x + (start.x - normalized.x) * tail) * 1000));
        meteor.current?.setAttribute("y1", String((y + (start.y - normalized.y) * tail) * 1000));
        meteor.current?.setAttribute("x2", String(x * 1000)); meteor.current?.setAttribute("y2", String(y * 1000));
        head.current?.setAttribute("cx", String(x * 1000)); head.current?.setAttribute("cy", String(y * 1000));
        if (time >= ROOM.meteorMs && !impacted) {
          impacted = true;
          gateway?.setAttribute("data-glowing", "true");
          scene.dataset.roomImpact = JSON.stringify(origin);
        }
        fragments.forEach((fragment, i) => {
          const p = ease((time - 965 - i * 21) / ROOM.peelMs);
          const angle = pieces[i].angle;
          fragment.style.transform = `translate3d(${Math.cos(angle) * viewport.width * p * 1.25}px, ${Math.sin(angle) * viewport.height * p * 1.22}px, ${p * 270}px) rotateX(${Math.sin(angle) * p * 44}deg) rotateY(${-Math.cos(angle) * p * 48}deg) rotateZ(${(i % 2 ? 1 : -1) * p * 9}deg)`;
          fragment.style.opacity = String(1 - ease((p - .72) / .28));
        });
      }
      if (time < duration) frame = requestAnimationFrame(tick);
      else { completed = true; onComplete(); }
    }
    function visibility() { if (!document.hidden && !completed && !frame) frame = requestAnimationFrame(tick); }
    document.addEventListener("visibilitychange", visibility);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame); document.removeEventListener("visibilitychange", visibility);
      if (previousGlow === null || previousGlow === undefined) gateway?.removeAttribute("data-glowing");
      else gateway?.setAttribute("data-glowing", previousGlow);
      delete scene.dataset.roomImpact;
    };
  }, [ready, reduced, onComplete, pieces, normalized, viewport, origin]);

  return <div ref={root} className="room-entry" aria-hidden="true" data-stage="waiting" style={{ "--impact-x": `${normalized.x * 100}%`, "--impact-y": `${normalized.y * 100}%` } as CSSProperties}>
    {!reduced && <>
      <div className="room-escaping-light" />
      <div className="room-fragments">
        {pieces.map((piece, i) => <div className="room-fragment" key={i} style={{ clipPath: `polygon(${piece.points.map(point => `${point.x * 100}% ${point.y * 100}%`).join(",")})`, transformOrigin: `${normalized.x * 100}% ${normalized.y * 100}%` }}>
          <div className="room-fragment-snapshot" /><div className="room-fragment-sheen" />
        </div>)}
      </div>
      <svg className="room-fracture-lines" viewBox="0 0 1000 1000" preserveAspectRatio="none">
        <defs><filter id="room-crack-light"><feGaussianBlur stdDeviation="2" /></filter><linearGradient id="room-meteor-light"><stop stopColor="#e5e7e0" stopOpacity="0" /><stop offset="1" stopColor="#fff0d5" /></linearGradient></defs>
        <g className="room-cracks-soft" stroke="#e7bf8b" strokeWidth="3" fill="none" filter="url(#room-crack-light)">{pieces.map((piece, i) => <polyline key={i} pathLength="1" points={piece.ray.map(p => `${p.x * 1000},${p.y * 1000}`).join(" ")} />)}</g>
        <g className="room-cracks-fine" stroke="#edcda3" strokeWidth=".7" fill="none">{pieces.map((piece, i) => <polyline key={i} pathLength="1" points={piece.ray.map(p => `${p.x * 1000},${p.y * 1000}`).join(" ")} />)}</g>
        <g className="room-entry-meteor"><line ref={meteor} stroke="url(#room-meteor-light)" strokeWidth="1.1" /><circle ref={head} r="1.2" fill="#f5e5cc" /></g>
      </svg>
    </>}
  </div>;
}
