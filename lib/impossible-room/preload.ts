import { ROOM } from "./config.ts";
import { SCENE } from "../scene-config.ts";

let warmed: Promise<unknown> | undefined;
const retained: HTMLImageElement[] = [];
const decoded=new Map<string,Promise<HTMLImageElement>>();

export function decodedImage(src:string,urgent=false){
  let promise=decoded.get(src);
  if(!promise){
    const image=new Image();retained.push(image);image.decoding="async";image.fetchPriority=urgent?"high":"low";image.src=src;
    promise=image.decode().then(()=>image).catch(error=>{decoded.delete(src);throw error;});decoded.set(src,promise);
  }
  return promise;
}

/** Keep the decoded images ready before the first peel exposes the room. */
export function warmRoomAssets(urgent = false) {
  if (typeof window === "undefined") return Promise.resolve();
  if (urgent) retained.forEach(image=>{image.fetchPriority="high";});
  if (!warmed) {
    const images = [ROOM.image,ROOM.extension,SCENE.photograph,SCENE.starPhotograph].map(src=>decodedImage(src,urgent));
    warmed=Promise.allSettled([...images,
      document.fonts.load('400 40px "Room Storybook"'),
      document.fonts.load('500 20px "Room Story Text"'),
    ]);
  }
  return warmed;
}
