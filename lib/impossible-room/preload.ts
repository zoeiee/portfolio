import { ROOM } from "./config.ts";

let warmed: Promise<unknown> | undefined;
const retained: HTMLImageElement[] = [];

/** Keep the decoded images ready before the first peel exposes the room. */
export function warmRoomAssets(urgent = false) {
  if (typeof window === "undefined") return Promise.resolve();
  if (urgent) retained.forEach(image=>{image.fetchPriority="high";});
  if (!warmed) {
    const images = [ROOM.image,ROOM.extension].map(src=>{
      const image=new Image(); retained.push(image); image.decoding="async";
      image.fetchPriority=urgent?"high":"low"; image.src=src;
      return image.decode();
    });
    warmed=Promise.allSettled([...images,
      document.fonts.load('400 40px "Room Storybook"'),
      document.fonts.load('500 20px "Room Story Text"'),
    ]);
  }
  return warmed;
}
