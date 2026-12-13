"use client";
import { useEffect,useState } from "react";
import { LIFE_NOTES,LIFE_PHOTOS,nextLifePhoto } from "@/data/life";
export function LifePhotoDialog({index,onChange,onClose}:{index:number;onChange:(index:number)=>void;onClose:()=>void}){
  const photo=LIFE_PHOTOS[index],[loaded,setLoaded]=useState(false);
  useEffect(()=>{const images=[-1,1].map(direction=>{const image=new Image();image.src=LIFE_PHOTOS[nextLifePhoto(index,direction as 1|-1)].full;return image;});return()=>{for(const image of images)image.src="";};},[index]);
  return <section className="life-lightbox" role="dialog" aria-modal="true" aria-labelledby="life-photo-title">
    <header className="life-lightbox-header"><p id="life-photo-title">{photo.tag}</p><span>{String(index+1).padStart(2,"0")} / {LIFE_PHOTOS.length}</span><button autoFocus onClick={onClose} aria-label="Close photo">Close <span aria-hidden="true">×</span></button></header>
    <div className="life-lightbox-stage">
      <button className="life-lightbox-prev" onClick={()=>onChange(nextLifePhoto(index,-1))} aria-label="Previous photo">←</button>
      <div className="life-lightbox-picture" style={{aspectRatio:`${photo.width}/${photo.height}`}}>
        {/* Format-only browser copies, with the original framing and colours. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="life-lightbox-preview" src={photo.src} width={photo.width} height={photo.height} alt=""/>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="life-lightbox-full" src={photo.full} width={photo.width} height={photo.height} alt={photo.alt} onLoad={()=>setLoaded(true)} style={{opacity:loaded?1:0}} decoding="async"/>
      </div>
      <button className="life-lightbox-next" onClick={()=>onChange(nextLifePhoto(index,1))} aria-label="Next photo">→</button>
    </div>
    <p className="life-lightbox-caption">{photo.note?LIFE_NOTES[photo.note]:photo.tag}</p>
  </section>;
}
