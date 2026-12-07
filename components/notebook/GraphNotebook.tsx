"use client";

import { useLayoutEffect,useRef } from "react";
import type { NotebookPage as Page } from "@/lib/notebook/model";
import { createPageCurl } from "@/lib/notebook/curl";
import { NotebookPage,NotebookBinding } from "./NotebookPage";

export type TurnPlan={from:number;to:number;direction:1|-1;key:number};
type View={left:Page|null;right:Page|null};
function PageTurn({front,back,direction,mobile,onComplete}:{front:Page|null;back:Page|null;direction:1|-1;mobile:boolean;onComplete:()=>void}){
  const host=useRef<HTMLDivElement>(null),frontRef=useRef<HTMLDivElement>(null),backRef=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>createPageCurl(host.current!,frontRef.current!.firstElementChild as HTMLElement,backRef.current!.firstElementChild as HTMLElement,direction,mobile,onComplete),[direction,mobile,onComplete]);
  return <><div className="notebook-turn-source" ref={frontRef} aria-hidden="true" inert><NotebookPage page={front}/></div><div className="notebook-turn-source" ref={backRef} aria-hidden="true" inert><NotebookPage page={back}/></div><div className="notebook-turn-surface" ref={host} aria-hidden="true"/></>;
}
export function GraphNotebook({view,fromView,toView,plan,mobile,cursor,onComplete,onProject,onIndex,onPrevious,onNext,canPrevious,canNext}:{view:View;fromView:View;toView:View;plan:TurnPlan|null;mobile:boolean;cursor:number;onComplete:()=>void;onProject:(slug:string)=>void;onIndex:()=>void;onPrevious:()=>void;onNext:()=>void;canPrevious:boolean;canNext:boolean}){
  const base=plan?mobile?plan.direction===1?toView:fromView:plan.direction===1?{left:fromView.left,right:toView.right}:{left:toView.left,right:fromView.right}:view;
  const front=mobile?plan?.direction===-1?toView.right:fromView.right:plan?.direction===1?fromView.right:fromView.left;
  const back=mobile?{id:"verso",kind:"end" as const}:plan?.direction===1?toView.left:toView.right;
  return <div className="notebook-stage" data-cover={cursor===-1&&!plan||undefined}>
    <div className="notebook-cover-board" aria-hidden="true"/>
    <div className="graph-notebook" data-turning={Boolean(plan)||undefined} data-mobile={mobile||undefined}>
      {!mobile&&<div className="notebook-left"><NotebookPage page={base.left} number={plan?.direction===-1?plan.to:cursor} onProject={onProject} onIndex={onIndex}/></div>}
      <div className="notebook-right"><NotebookPage page={base.right} number={mobile?cursor:plan?.direction===1?plan.to+1:cursor+1} onProject={onProject} onIndex={onIndex}/></div>
      {!mobile&&<NotebookBinding/>}
      {plan&&<PageTurn key={plan.key} front={front} back={back} direction={plan.direction} mobile={mobile} onComplete={onComplete}/>}
      <button className="notebook-page-edge notebook-page-edge-left" onClick={onPrevious} aria-label="Turn to previous page" disabled={!canPrevious||Boolean(plan)} tabIndex={-1}/>
      <button className="notebook-page-edge notebook-page-edge-right" onClick={onNext} aria-label="Turn to next page" disabled={!canNext||Boolean(plan)} tabIndex={-1}/>
    </div>
  </div>;
}
