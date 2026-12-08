"use client";
import { useState,type RefObject } from "react";
export function NotebookInspector({world,entering}:{world:RefObject<HTMLElement|null>;entering:boolean}){
  const [entry,setEntry]=useState(0);
  if(process.env.NODE_ENV!=="development"||!new URLSearchParams(location.search).has("inspectNotebook"))return null;
  const send=(kind:string,ms?:number)=>world.current?.dispatchEvent(new CustomEvent("notebook-inspect",{detail:{kind,ms}}));
  return <aside aria-label="Notebook motion inspection" className="notebook-inspector" style={{position:"fixed",bottom:5,left:10,zIndex:50,background:"#10232dee",color:"#eee",padding:8,font:"12px Arial",display:"flex",gap:9}}>
    <label>Entrance ms <input aria-label="Notebook entrance time" type="number" min={0} max={2799} value={entry} disabled={!entering} onChange={e=>{const v=Number(e.target.value);setEntry(v);send("entry-seek",v);}} style={{width:65}}/></label>
    <button disabled={!entering} onClick={()=>send("entry-play")}>Play</button>
  </aside>;
}
