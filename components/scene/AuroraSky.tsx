"use client";
import { useEffect,useRef } from "react";
import { createAurora } from "@/lib/aurora/renderer";

export function AuroraSky(){
  const host=useRef<HTMLDivElement>(null);
  useEffect(()=>{if(!host.current)return;const scene=createAurora(host.current);return()=>scene.dispose();},[]);
  return <div ref={host} className="aurora-sky" aria-hidden="true"/>;
}
