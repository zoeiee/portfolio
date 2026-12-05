import test from "node:test";
import assert from "node:assert/strict";
import { flightAt, volumeSize, createStellarField, createNoiseVolume } from "./about-galaxy/math.ts";
import { CRIMSON, QUALITY } from "./about-galaxy/config.ts";
import { createAboutRenderer } from "./about-galaxy/renderer.ts";

test("About Me flight is monotonic, decelerates to rest and respects reduced motion", () => {
  assert.equal(flightAt(0).travel, 0);
  assert.equal(flightAt(0).speed, 0);
  let previous = -1;
  for (let ms = 0; ms <= CRIMSON.entryDuration; ms += 10) {
    const frame = flightAt(ms);
    assert.ok(frame.travel >= previous);
    assert.ok(frame.opacity >= 0 && frame.opacity <= 1);
    assert.ok(Number.isFinite(frame.speed));
    previous = frame.travel;
  }
  assert.equal(flightAt(CRIMSON.entryDuration).travel, CRIMSON.travelDistance);
  assert.equal(flightAt(CRIMSON.entryDuration).speed, 0);
  assert.equal(flightAt(100_000).camera, 1);
  assert.equal(flightAt(0, true).camera, 1);
  assert.equal(flightAt(0, true).speed, 0);
});

test("volume targets remain bounded and stellar buffers are stable and varied", () => {
  for (const [w, h] of [[3840,2160], [1440,900], [390,844], [320,568]]) {
    for (const preset of QUALITY) {
      const size = volumeSize(w,h,preset.volumePixels);
      assert.ok(size.width * size.height < preset.volumePixels * 1.01);
      assert.ok(size.width <= w && size.height <= h);
    }
  }
  const field = createStellarField(300, 0);
  assert.deepEqual(field, createStellarField(300, 0));
  assert.notDeepEqual(field, createStellarField(300, 1));
  assert.ok([...field].every(Number.isFinite));
  const brightness = Array.from({length:300}, (_,i)=>field[i*8+5]);
  assert.ok(Math.max(...brightness) > Math.min(...brightness) * 6);
  assert.equal(createNoiseVolume().length, CRIMSON.noiseSize ** 3);
});

test("cancelled asynchronous startup never acquires a WebGL context", async () => {
  const saved = Object.getOwnPropertyDescriptor(globalThis,"Image");
  class FakeImage { onload: (()=>void)|null=null; set src(_value:string) { queueMicrotask(()=>this.onload?.()); } }
  Object.defineProperty(globalThis,"Image",{configurable:true,value:FakeImage});
  let acquired = 0;
  const abort = new AbortController();
  try {
    const pending=createAboutRenderer({canvas:{getContext(){acquired++;return null;}} as unknown as HTMLCanvasElement, fallbackCanvas:{} as HTMLCanvasElement,root:{} as HTMLElement,origin:{x:1,y:1},reduced:false,signal:abort.signal,onReady(){},onArrive(){},onExit(){},onExitStart(){}});
    abort.abort();
    await assert.rejects(pending, {name:"AbortError"});
    assert.equal(acquired,0);
  } finally { if(saved)Object.defineProperty(globalThis,"Image",saved);else Reflect.deleteProperty(globalThis,"Image"); }
});

test("fallback entry, pause, visibility suspension, return and disposal share one clock", async () => {
  const frames=new Map<number,FrameRequestCallback>(); let next=1,now=0;
  const listeners=new Map<string,()=>void>();
  const context={fillRect(){},clearRect(){},drawImage(){},beginPath(){},arc(){},fill(){}};
  const canvas={width:0,height:0,getContext:()=>null};
  const fallback={width:0,height:0,getContext:()=>context};
  const values=new Map<string,string>();
  const root={clientWidth:1440,clientHeight:900,dataset:{} as Record<string,string>,style:{setProperty(k:string,v:string){values.set(k,v);}},addEventListener(){},removeEventListener(){},getBoundingClientRect:()=>({left:0,top:0,width:1440,height:900})};
  const doc={hidden:false,addEventListener(k:string,v:()=>void){listeners.set(k,v);},removeEventListener(k:string){listeners.delete(k);}};
  let disconnected=false,arrivals=0,exits=0,exitStarts=0;
  class FakeImage { width=1774;height=887;onload:(()=>void)|null=null;set src(_value:string){queueMicrotask(()=>this.onload?.());} }
  const stubs:Record<string,unknown>={Image:FakeImage,window:{devicePixelRatio:3},document:doc,ResizeObserver:class{observe(){}disconnect(){disconnected=true;}},requestAnimationFrame(cb:FrameRequestCallback){const id=next++;frames.set(id,cb);return id;},cancelAnimationFrame(id:number){frames.delete(id);}};
  const saved=new Map<string,PropertyDescriptor|undefined>();
  for(const [k,v] of Object.entries(stubs)){saved.set(k,Object.getOwnPropertyDescriptor(globalThis,k));Object.defineProperty(globalThis,k,{configurable:true,writable:true,value:v});}
  function advance(ms:number){const end=now+ms;while(now<end){now+=16;const batch=[...frames.values()];frames.clear();batch.forEach(cb=>cb(now));}}
  try {
    const renderer=await createAboutRenderer({canvas:canvas as unknown as HTMLCanvasElement,fallbackCanvas:fallback as unknown as HTMLCanvasElement,root:root as unknown as HTMLElement,origin:{x:266,y:827},reduced:false,onReady(){},onArrive(){arrivals++;},onExit(){exits++;},onExitStart(){exitStarts++;}});
    advance(2800);assert.equal(arrivals,1);assert.equal(root.dataset.aboutRenderer,"canvas2d");
    renderer.pause(true);assert.equal(frames.size,0);const opacity=values.get("--about-scene-opacity");advance(10_000);assert.equal(arrivals,1);assert.equal(values.get("--about-scene-opacity"),opacity);
    renderer.pause(false);advance(64);doc.hidden=true;listeners.get("visibilitychange")?.();assert.equal(frames.size,0);advance(10_000);doc.hidden=false;listeners.get("visibilitychange")?.();advance(64);
    renderer.exit();assert.equal(exitStarts,1);advance(CRIMSON.returnDuration+64);assert.equal(exits,1);assert.equal(frames.size,0);
    renderer.dispose();assert.equal(disconnected,true);assert.equal(listeners.size,0);assert.equal(fallback.width,1);
  } finally { for(const [k,v] of saved){if(v)Object.defineProperty(globalThis,k,v);else Reflect.deleteProperty(globalThis,k);} }
});
