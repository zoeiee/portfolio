"use client";

import { useEffect, useRef, type RefObject } from "react";
import { createSkyEngine } from "@/lib/sky-engine";

export function StarfieldCanvas({ rootRef, navRef, paused }: {
  rootRef: RefObject<HTMLElement | null>;
  navRef: RefObject<HTMLElement | null>;
  paused: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<ReturnType<typeof createSkyEngine> | null>(null);
  useEffect(() => {
    if (!canvasRef.current || !rootRef.current || !navRef.current) return;
    const engine = createSkyEngine(canvasRef.current, rootRef.current, navRef.current);
    engineRef.current = engine;
    return () => { engine.dispose(); engineRef.current = null; };
  }, [rootRef, navRef]);
  useEffect(() => { engineRef.current?.pause(paused); }, [paused]);
  return <canvas ref={canvasRef} className="starfield-canvas" aria-hidden="true" />;
}
