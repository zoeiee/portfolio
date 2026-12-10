import { CATEGORIES, SCENE, type CategoryId, type Point } from "./scene-config.ts";
import { getSceneGeometry, meteorPosition, ridgeYAt, seededRandom, shuffle } from "./scene-math.ts";

type Star = { x: number; y: number; radius: number; alpha: number; tint: string; phase: number; speed: number; twinkle: boolean };
type Meteor = { start: Point; end: Point; born: number; duration: number; length: number; brightness: number; points:Point[]; arrived?:boolean; target?: CategoryId };
type Impact = { target: CategoryId; point: Point; born: number };

/** Owns all ambient and targeted meteor clocks. React never runs per frame. */
export function createSkyEngine(canvas: HTMLCanvasElement, root: HTMLElement, nav: HTMLElement) {
  const context = canvas.getContext("2d", { alpha: true });
  if (!context) return { pause: () => {}, dispose: () => {} };
  const ctx = context;
  const random = seededRandom(SCENE.stars.seed + 1);
  const buttons = new Map(CATEGORIES.map(category => [category.id, nav.querySelector<HTMLButtonElement>(`[data-category="${category.id}"]`)!]));
  let geometry = getSceneGeometry(root.clientWidth, root.clientHeight);
  let stars: Star[] = [];
  let staticStars:OffscreenCanvas|null=null;
  let headLight:OffscreenCanvas|null=null;
  const meteors: Meteor[] = [];
  const impacts: Impact[] = [];
  const glows = new Map<CategoryId, number>();
  let targetQueue = shuffle(CATEGORIES.map(category => category.id), random);
  let nextAmbient = 1250;
  let nextTarget: number = SCENE.meteors.firstTarget;
  let time = 0;
  let previous = 0;
  let frame = 0;
  let paused = false;
  let disposed = false;
  let dpr = 1;
  let lastTarget: CategoryId | undefined;
  let frameWindowStart = 0;
  let frameWindowCount = 0;
  const between = (range: readonly [number, number]) => range[0] + random() * (range[1] - range[0]);

  function path(start:Point,end:Point){return Array.from({length:97},(_,i)=>meteorPosition(start,end,i/96));}
  function sample(points:Point[],progress:number){const at=Math.max(0,Math.min(1,progress))*(points.length-1),i=Math.min(points.length-2,Math.floor(at)),f=at-i;return {x:points[i].x+(points[i+1].x-points[i].x)*f,y:points[i].y+(points[i+1].y-points[i].y)*f};}
  function resize() {
    geometry = getSceneGeometry(root.clientWidth, root.clientHeight);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(geometry.width * dpr);
    canvas.height = Math.round(geometry.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    root.style.setProperty("--photo-width", `${geometry.photoWidth}px`);
    root.style.setProperty("--photo-height", `${geometry.photoHeight}px`);
    root.style.setProperty("--photo-left", `${geometry.left}px`);
    root.style.setProperty("--photo-top", `${geometry.top}px`);
    root.style.setProperty("--moon-x", `${geometry.width * SCENE.moon.viewportX}px`);
    root.style.setProperty("--moon-y", `${geometry.height * SCENE.moon.viewportY}px`);
    root.style.setProperty("--moon-crop-x", `${20 - SCENE.moon.sourceX * geometry.photoWidth}px`);
    root.style.setProperty("--moon-crop-y", `${20 - SCENE.moon.sourceY * geometry.photoHeight}px`);
    root.style.setProperty("--sky-clip", `polygon(0px 0px, ${geometry.width}px 0px, ${[...geometry.ridge].reverse().map(point => `${point.x}px ${point.y - 14}px`).join(", ")})`);
    for (const target of geometry.targets) {
      const button = buttons.get(target.id)!;
      button.style.left = `${target.x}px`;
      button.style.top = `${target.y}px`;
      button.style.setProperty("--label-lift", `${target.lift}px`);
    }
    const starRandom = seededRandom(SCENE.stars.seed);
    const starCount = geometry.mobile ? SCENE.stars.mobile : SCENE.stars.desktop;
    stars = [];
    // Separate from the meteor clock: broad, fixed areas of sparse and denser
    // paint leave breathing room around the name without moving any landmarks.
    for (let attempt = 0; stars.length < starCount && attempt < starCount * 25; attempt++) {
      const x = starRandom() * geometry.width;
      const maxY = Math.max(0, ridgeYAt(x, geometry.ridge) - 24);
      const y = starRandom() * maxY;
      const nx = x / geometry.width;
      const ny = y / geometry.height;
      const passage = (cx: number, cy: number, sx: number, sy: number) => Math.exp(-(((nx - cx) / sx) ** 2 + ((ny - cy) / sy) ** 2));
      const density = (0.32 + 0.42 * passage(0.76, 0.28, 0.27, 0.25) + 0.18 * passage(0.16, 0.12, 0.2, 0.16)) * (1 - 0.85 * passage(0.49, 0.38, 0.22, 0.13));
      if (starRandom() > density) continue;
      const pigment = starRandom() ** 2.8;
      const tint = starRandom() < 0.3 ? "#9eb6ca" : "#d6e1e9";
      stars.push({ x, y, radius: 0.25 + pigment * 0.95, alpha: 0.08 + pigment * 0.64, tint, phase: starRandom() * Math.PI * 2, speed: 0.0003 + starRandom() * 0.0004, twinkle: starRandom() < SCENE.stars.twinkleFraction });
    }
    if(typeof OffscreenCanvas!=="undefined"){
      staticStars=new OffscreenCanvas(canvas.width,canvas.height);const paint=staticStars.getContext("2d");
      if(paint){paint.setTransform(dpr,0,0,dpr,0,0);for(const star of stars)if(!star.twinkle){paint.globalAlpha=star.alpha*SCENE.stars.opacity;paint.fillStyle=star.tint;paint.beginPath();paint.arc(star.x,star.y,star.radius,0,Math.PI*2);paint.fill();}}
      if(!headLight){headLight=new OffscreenCanvas(32,32);const light=headLight.getContext("2d");if(light){const glow=light.createRadialGradient(16,16,0,16,16,16);glow.addColorStop(0,"#f0f6ffdf");glow.addColorStop(.12,"#c6e5ff9c");glow.addColorStop(.4,"#87bdd524");glow.addColorStop(1,"#87bdd500");light.fillStyle=glow;light.fillRect(0,0,32,32);}}
    }
    // Resize never leaves meteors travelling to stale screen coordinates.
    meteors.length = 0;
    impacts.length = 0;
    draw();
  }

  function spawnTarget() {
    if (!targetQueue.length) {
      targetQueue = shuffle(CATEGORIES.map(category => category.id), random);
      if (targetQueue[0] === lastTarget) [targetQueue[0], targetQueue[1]] = [targetQueue[1], targetQueue[0]];
    }
    const id = targetQueue.shift()!;
    lastTarget = id;
    const target = geometry.targets.find(candidate => candidate.id === id)!;
    const horizontal = Math.min(geometry.width * 0.32, 240 + random() * 160);
    const direction = target.x > geometry.width * 0.55 ? -1 : 1;
    const start = {
      x: Math.max(18, Math.min(geometry.width - 18, target.x + direction * horizontal)),
      y: Math.max(50, target.y - (geometry.mobile ? 280 : 340) - random() * 110),
    };
    meteors.push({ start, end: { x: target.x, y: target.y }, born: time, duration: between(SCENE.meteors.duration), length: geometry.mobile ? 58 : 95, brightness: 0.94, points:path(start,target), target: id });
  }

  function spawnAmbient() {
    const start = { x: geometry.width * (0.16 + random() * 0.7), y: geometry.height * (0.07 + random() * 0.3) };
    const endX = Math.max(12, Math.min(geometry.width - 12, start.x - (geometry.mobile ? 90 : 170) - random() * 130));
    const end = { x: endX, y: Math.min(start.y + 100 + random() * 160, ridgeYAt(endX, geometry.ridge) - 65) };
    meteors.push({ start, end, born: time, duration: between(SCENE.meteors.duration), length: 40 + random() * 65, brightness: 0.35 + random() * 0.45, points:path(start,end) });
  }

  function arrive(meteor: Meteor) {
    if (!meteor.target) return;
    // This is called by the SAME frame that reaches the exact endpoint.
    const button = buttons.get(meteor.target)!;
    button.dataset.revealed = "true";
    button.dataset.glowing = "true";
    glows.set(meteor.target, time);
    impacts.push({ target: meteor.target, point: meteor.end, born: time });
    root.dataset.lastArrival = JSON.stringify({ category: meteor.target, x: meteor.end.x, y: meteor.end.y, sceneTime: time });
    root.dispatchEvent(new CustomEvent("meteor-arrival", { detail: { category: meteor.target, x: meteor.end.x, y: meteor.end.y, sceneTime: time } }));
  }

  function draw() {
    // Stars retain their restrained drift on the scene clock. Painted sky and
    // cloud layers use compositor animations instead of inherited CSS writes.
    const skyX = Math.sin(time / 65_000) * 30;
    const skyY = (Math.cos(time / 85_000) - 1) * 4;
    ctx.clearRect(0, 0, geometry.width, geometry.height);
    if(staticStars)ctx.drawImage(staticStars,skyX*.35,skyY*.35,geometry.width,geometry.height);
    for (const star of stars) {
      if(staticStars&&!star.twinkle)continue;
      const x = star.x + skyX * 0.35;
      const y = star.y + skyY * 0.35;
      if (y >= ridgeYAt(x, geometry.ridge) - 14) continue;
      const shimmer = star.twinkle ? 0.7 + Math.sin(time * star.speed + star.phase) * 0.3 : 1;
      ctx.globalAlpha = star.alpha * shimmer * SCENE.stars.opacity;
      ctx.fillStyle = star.tint;
      ctx.beginPath();
      ctx.arc(x, y, star.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (let i = meteors.length - 1; i >= 0; i--) {
      const meteor = meteors[i];
      const progress = (time - meteor.born) / meteor.duration;
      if(progress>=1&&!meteor.arrived){arrive(meteor);meteor.arrived=true;}
      if(progress>=1.18){meteors.splice(i,1);continue;}
      const head = sample(meteor.points,progress);
      const distance = Math.hypot(meteor.end.x-meteor.start.x,meteor.end.y-meteor.start.y);
      const span=Math.min(.24,meteor.length/Math.max(1,distance));
      const tail = sample(meteor.points,Math.max(0,progress-span));
      const fade = Math.min(1,progress/.13)*Math.max(0,Math.min(1,(1.18-progress)/.26));
      const gradient = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
      gradient.addColorStop(0, "rgba(191,204,212,0)");
      gradient.addColorStop(0.72, `rgba(197,213,228,${0.3 * fade * meteor.brightness})`);
      gradient.addColorStop(1, `rgba(227,237,247,${fade * meteor.brightness})`);
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 1.05;
      ctx.beginPath();ctx.moveTo(tail.x,tail.y);
      for(let j=1;j<=10;j++){const point=sample(meteor.points,Math.max(0,progress-span+span*j/10));ctx.lineTo(point.x,point.y);}ctx.stroke();
      if(headLight){ctx.globalAlpha=fade*meteor.brightness*.6;ctx.drawImage(headLight,head.x-8,head.y-8,16,16);ctx.globalAlpha=1;}
      ctx.fillStyle = `rgba(228,239,247,${fade * meteor.brightness})`;
      ctx.beginPath(); ctx.arc(head.x, head.y, 1.25, 0, Math.PI * 2); ctx.fill();
    }
    for (let i = impacts.length - 1; i >= 0; i--) {
      const impact = impacts[i];
      const progress = (time - impact.born) / SCENE.meteors.impactDuration;
      if (progress >= 1) { impacts.splice(i, 1); continue; }
      const radius = 5 + progress * 37;
      const halo = ctx.createRadialGradient(impact.point.x, impact.point.y, 0, impact.point.x, impact.point.y, radius);
      const alpha = (1 - progress) ** 2 * SCENE.meteors.glowIntensity;
      halo.addColorStop(0, `rgba(220,233,243,${alpha})`);
      halo.addColorStop(0.15, `rgba(203,213,221,${alpha * 0.4})`);
      halo.addColorStop(1, "rgba(180,202,218,0)");
      ctx.fillStyle = halo; ctx.fillRect(impact.point.x - radius, impact.point.y - radius, radius * 2, radius * 2);
    }
    for (const [id, born] of glows) {
      if (time - born > SCENE.meteors.labelGlowDuration) {
        delete buttons.get(id)!.dataset.glowing;
        glows.delete(id);
      }
    }
  }

  function tick(now: number) {
    if (disposed || paused || document.hidden) { frame = 0; return; }
    if (previous) time += now - previous;
    previous = now;
    if (!frameWindowStart) frameWindowStart = now;
    frameWindowCount++;
    if (now - frameWindowStart >= 1000) {
      root.dataset.skyFps = String(Math.round(frameWindowCount * 1000 / (now - frameWindowStart)));
      frameWindowCount = 0;
      frameWindowStart = now;
    }
    if (time >= nextTarget && meteors.length < SCENE.meteors.maxActive) {
      spawnTarget();
      nextTarget = time + between(SCENE.meteors.targetInterval);
    }
    if (time >= nextAmbient && meteors.length < SCENE.meteors.maxActive) {
      spawnAmbient();
      nextAmbient = time + between(SCENE.meteors.ambientInterval);
    }
    draw();
    frame = requestAnimationFrame(tick);
  }

  function resume() {
    previous = 0;
    frameWindowStart = 0;
    frameWindowCount = 0;
    if (!frame && !paused && !document.hidden && !disposed) frame = requestAnimationFrame(tick);
  }
  function visibility() {
    if(document.hidden)root.dataset.skyHidden="true";else delete root.dataset.skyHidden;
    if (document.hidden) { cancelAnimationFrame(frame); frame = 0; previous = 0; }
    else resume();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(root);
  document.addEventListener("visibilitychange", visibility);
  resize();
  resume();

  return {
    pause(value: boolean) {
      paused = value;
      if (value) { cancelAnimationFrame(frame); frame = 0; meteors.length = 0; impacts.length = 0; draw(); }
      else resume();
    },
    dispose() { delete root.dataset.skyHidden; disposed = true; cancelAnimationFrame(frame); observer.disconnect(); document.removeEventListener("visibilitychange", visibility); },
  };
}
