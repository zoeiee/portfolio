"use client";

import { useState, type RefObject } from "react";

export type EntryInspection = { seek: (milliseconds:number)=>void; play: ()=>void };

/** Only rendered in development with ?inspectEntry=1. Native form controls
 * allow frame-by-frame visual QA without changing the normal visitor flow. */
export function EntryInspector({ control, duration }: { control: RefObject<EntryInspection|null>; duration:number }) {
  const [time,setTime]=useState(0);
  return <aside className="room-entry-inspector" aria-label="Transition inspection" style={{position:"fixed",zIndex:100,inset:"12px 12px auto auto",padding:"10px 14px",background:"#101b2bf5",border:"1px solid #c4b08480",color:"#eee",font:"14px Arial",pointerEvents:"auto"}}>
    <label>Transition time (ms) <input type="number" aria-label="Transition time (ms)" min={0} max={duration-1} step={50} value={time} onChange={event=>{const t=Math.max(0,Math.min(duration-1,Number(event.target.value)));setTime(t);control.current?.seek(t);}} style={{width:85,marginLeft:8,color:"#fff",background:"#21314a",padding:5}}/></label>
    <button onClick={()=>control.current?.play()} style={{marginLeft:12,padding:5}}>Play transition</button>
  </aside>;
}
