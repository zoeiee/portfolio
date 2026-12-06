"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { ROOM, ROOM_OBJECTS } from "@/lib/impossible-room/config";
import { chapterFor, type RoomObjectId } from "@/lib/impossible-room/content";
import { hotspotBounds, type Camera } from "@/lib/impossible-room/math";

export function RoomArtwork({ camera, active, overview, emphasis, mirrorFirst, selectable, enabled, paused, reduced, onChoose, onLoad, onError }: {
  camera: Camera; active: RoomObjectId | null; overview: boolean; emphasis: RoomObjectId | null; mirrorFirst: boolean; selectable: readonly RoomObjectId[]; enabled: boolean; paused: boolean; reduced: boolean;
  onChoose: (id: RoomObjectId) => void; onLoad: () => void; onError: () => void;
}) {
  const loaded = useRef(new Set<string>());
  function imageLoaded(id: string) { loaded.current.add(id); if (loaded.current.size === 2) onLoad(); }
  return <div className="room-artwork" data-active={active || undefined} data-emphasis={emphasis || undefined} data-paused={paused || undefined} data-mirror-first={mirrorFirst || undefined}>
    <div className="room-image-extension" style={{ backgroundImage: `url(${ROOM.extension})` }} aria-hidden="true" />
    <div className="room-projection" style={{ transform: `translate3d(${camera.x}px,${camera.y}px,0) scale(${camera.scale})`, "--inverse-scale": 1 / camera.scale, transitionDuration: `${reduced ? ROOM.reducedMs : ROOM.cameraMs}ms`, transitionTimingFunction: ROOM.easing } as CSSProperties}>
      {/* The outpaint supplies only the surrounding architecture. The original
          centre, lighting masks and HTML targets share an unchanged coordinate
          system; every viewport maps them through this one camera transform. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="room-painted-extension" src={ROOM.extension} width={ROOM.sceneWidth} height={ROOM.height} style={{left:ROOM.sceneLeft,width:ROOM.sceneWidth,height:ROOM.height}} alt="" aria-hidden="true" onLoad={() => imageLoaded("extension")} onError={onError} draggable={false} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="room-original" src={ROOM.image} width={ROOM.width} height={ROOM.height} alt="A painted room where a second interior hangs upside down from the ceiling: a desk, bed, books and cats above a sitting room, with blue windows and warm lamplight." fetchPriority="high" onLoad={() => imageLoaded("original")} onError={onError} draggable={false} />
      <svg className="room-object-light" viewBox={`0 0 ${ROOM.width} ${ROOM.height}`} aria-hidden="true">
        <defs>
          <filter id="room-edge-softness" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5" /></filter>
          <filter id="room-mirror-halo" x="-100%" y="-80%" width="300%" height="260%"><feGaussianBlur stdDeviation="14" /></filter>
          <linearGradient id="room-mirror-silver" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#f0ead2" stopOpacity=".65" /><stop offset=".45" stopColor="#c8e4df" stopOpacity=".2" /><stop offset=".7" stopColor="#f2e7c8" stopOpacity=".58" /><stop offset="1" stopColor="#bfd8d3" stopOpacity=".12" /></linearGradient>
          <linearGradient id="room-glass-sheen" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#d7e2da" stopOpacity="0" /><stop offset=".5" stopColor="#f6eed5" stopOpacity=".42" /><stop offset="1" stopColor="#d7e2da" stopOpacity="0" /></linearGradient>
          <clipPath id="room-window-mask"><path d={ROOM_OBJECTS.find(object => object.id === "window")!.path} /></clipPath>
          <clipPath id="room-mirror-mask"><path d={ROOM_OBJECTS[0].path} /></clipPath>
        </defs>
        {ROOM_OBJECTS.map((object, i) => <g key={object.id} className="room-object-emphasis" data-object={object.id} data-lit={active === object.id || undefined} data-discover={overview && emphasis === object.id || undefined} style={{ "--object-light": object.intensity, "--glow-delay": `${i * -1.37}s`, color: object.glow } as CSSProperties}>
          {object.id === "mirror" && <><path className="room-mirror-aura" d={object.path} fill="currentColor" stroke="currentColor" strokeWidth="22" filter="url(#room-mirror-halo)" /><path className="room-mirror-surface" d={object.path} fill="url(#room-mirror-silver)" /></>}
          <path className="room-object-bloom" d={object.path} fill="currentColor" stroke="currentColor" strokeWidth="10" filter="url(#room-edge-softness)" />
          <path className="room-object-edge" d={object.path} fill="currentColor" fillOpacity=".12" stroke="currentColor" strokeWidth="1.4" />
        </g>)}
        <g className="room-mirror-reflection" clipPath="url(#room-mirror-mask)"><rect x="715" y="510" width="110" height="100" fill="url(#room-glass-sheen)" /></g>
        <g className="room-window-thought" clipPath="url(#room-window-mask)" fill="none" stroke="#c8d8da" strokeWidth=".8">
          <path d="M17 373 Q42 394 36 430 T58 499 M24 431 Q45 419 61 447 M18 599 Q48 632 31 674 T60 745 M31 670 Q50 654 67 698" />
          {[ [29,399],[37,431],[54,474],[31,618],[32,674],[48,719] ].map(([x,y],i) => <circle key={i} cx={x} cy={y} r="2.2" fill="#d2e1dd" />)}
        </g>
      </svg>
      <div className="room-lamp-breath room-lamp-near" aria-hidden="true" /><div className="room-lamp-breath room-lamp-far" aria-hidden="true" />
      <div className="room-hotspots" aria-label="Objects in the room" data-overview={overview || undefined}>
        {ROOM_OBJECTS.map(object => {
          return <button key={object.id} className="room-hotspot" data-object={object.id} aria-label={`${chapterFor(object.id).object}: ${chapterFor(object.id).theme}`} aria-pressed={active === object.id} disabled={!enabled || !selectable.includes(object.id)} onClick={() => onChoose(object.id)}
            style={hotspotBounds(camera, object)}>
            <span className="room-object-label">{chapterFor(object.id).object}</span>
          </button>;
        })}
      </div>
    </div>
    <div className="room-edge-shade" aria-hidden="true" />
  </div>;
}

export function RoomDust({ paused }: { paused: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!; const ctx = canvas.getContext("2d"); if (!ctx) return;
    let frame = 0, clock = 0, previous = 0, width = 1, height = 1, count = 0, windowStart = 0;
    const resize = () => { width = canvas.clientWidth; height = canvas.clientHeight; const dpr = Math.min(devicePixelRatio, 1.5); canvas.width = width * dpr; canvas.height = height * dpr; ctx.setTransform(dpr,0,0,dpr,0,0); draw(); };
    const dust = Array.from({ length: ROOM.ambientDust }, (_,i) => ({ x: ((i * .6180339) % 1), y: ((i * .41421) % 1), phase: i * 2.4, depth: .3 + (i % 7) / 10 }));
    function draw() {
      ctx!.clearRect(0,0,width,height);
      for (const speck of dust) {
        const x = (speck.x * width + Math.sin(clock / 14000 + speck.phase) * 12);
        const y = ((speck.y * height - clock * .0024 * speck.depth) % height + height) % height;
        ctx!.fillStyle = `rgba(232,215,180,${.06 + speck.depth * .09})`;
        ctx!.beginPath(); ctx!.arc(x,y,.4 + speck.depth * .55,0,Math.PI*2); ctx!.fill();
      }
    }
    function tick(now: number) {
      if (paused || document.hidden) { frame = 0; previous = 0; return; }
      if (previous) clock += Math.min(now - previous, 50); previous = now;
      count++; if (!windowStart) windowStart = now;
      if (now - windowStart > 1500) { canvas.closest<HTMLElement>(".impossible-room")!.dataset.roomFps = String(Math.round(count * 1000 / (now - windowStart))); count = 0; windowStart = now; }
      draw(); frame = requestAnimationFrame(tick);
    }
    function visibility() { if (document.hidden) { cancelAnimationFrame(frame); frame = 0; previous = 0; } else if (!paused && !frame) frame = requestAnimationFrame(tick); }
    const observer = new ResizeObserver(resize); observer.observe(canvas); document.addEventListener("visibilitychange", visibility); resize(); if (!paused) frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); document.removeEventListener("visibilitychange", visibility); };
  }, [paused]);
  return <canvas className="room-dust" ref={ref} aria-hidden="true" />;
}
