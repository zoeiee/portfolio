"use client";
import { useState,type RefObject } from "react";
export function NotebookInspector({world,entering,turning}:{world:RefObject<HTMLElement|null>;entering:boolean;turning:boolean}){
  const [entry,setEntry]=useState(0),[turn,setTurn]=useState(0);
  if(process.env.NODE_ENV!=="development"||!new URLSearchParams(location.search).has("inspectNotebook"))return null;
  const send=(kind:string,ms?:number)=>world.current?.dispatchEvent(new CustomEvent("notebook-inspect",{detail:{kind,ms}}));
  return <aside aria-label="Notebook motion inspection" className="notebook-inspector" style={{position:"fixed",bottom:5,left:10,zIndex:50,background:"#10232dee",color:"#eee",padding:8,font:"12px Arial",display:"flex",gap:9}}>
    <label>Entrance ms <input aria-label="Notebook entrance time" type="number" min={0} max={2799} value={entry} disabled={!entering} onChange={e=>{const v=Number(e.target.value);setEntry(v);send("entry-seek",v);}} style={{width:65}}/></label>
    <label>Turn ms <input aria-label="Notebook turn time" type="number" min={0} max={919} value={turn} disabled={!turning} onChange={e=>{const v=Number(e.target.value);setTurn(v);send("turn-seek",v);}} style={{width:65}}/></label>
    <button onClick={()=>send(entering?"entry-play":"turn-play")}>Play</button>
  </aside>;
}
