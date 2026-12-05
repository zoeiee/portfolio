import { CRIMSON, QUALITY, type Detail } from "./config.ts";
import { clamp, createNoiseVolume, createStellarField, flightAt, smooth, volumeSize } from "./math.ts";
import { FULLSCREEN_VERTEX, VOLUME_FRAGMENT, COMPOSITE_FRAGMENT, STELLAR_VERTEX, STELLAR_FRAGMENT } from "./shaders.ts";
import type { Point } from "../scene-config.ts";

type Frame = { time: number; progress: number; camera: number; travel: number; speed: number; pointer: Point; origin: Point; width: number; height: number; dpr: number };
type Backend = { kind: "webgl2" | "canvas2d"; resize(width: number, height: number, quality: number): void; draw(frame: Frame, quality: number): void; gpuMs(): number | null; dispose(): void };
export type GalaxyRenderer = { pause(value: boolean): void; reduced(value: boolean): void; detail(value: Detail): void; exit(): void; dispose(): void };
type Options = { canvas: HTMLCanvasElement; fallbackCanvas: HTMLCanvasElement; root: HTMLElement; origin: Point; reduced: boolean; signal?: AbortSignal; onReady(kind: Backend["kind"]): void; onArrive(): void; onExit(): void; onExitStart(): void };

function required<T>(value: T | null): T { if (value === null) throw new Error("Graphics resource unavailable"); return value; }
function imageAt(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => { const image = new Image(); image.onload = () => resolve(image); image.onerror = () => reject(new Error("The nebula material could not be loaded.")); image.src = url; });
}

function gpuBackend(canvas: HTMLCanvasElement, image: HTMLImageElement, onLost: () => void): Backend {
  const gl = required(canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance", preserveDrawingBuffer: false }));
  const programs: WebGLProgram[] = [], textures: WebGLTexture[] = [], vaos: WebGLVertexArrayObject[] = [], buffers: WebGLBuffer[] = [];
  const pending: WebGLQuery[] = [];
  let framebuffer: WebGLFramebuffer | null = null;
  let closed = false;
  let gpuTime: number | null = null;
  let frameCount = 0;
  const timer = gl.getExtension("EXT_disjoint_timer_query_webgl2") as { TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number } | null;
  function program(vertex: string, fragment: string) {
    const shaders = [gl.VERTEX_SHADER, gl.FRAGMENT_SHADER].map((kind, index) => {
      const shader = required(gl.createShader(kind)); gl.shaderSource(shader, index === 0 ? vertex : fragment); gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { const error = gl.getShaderInfoLog(shader); gl.deleteShader(shader); throw new Error(error || "Shader compilation failed"); }
      return shader;
    });
    const result = required(gl.createProgram()); programs.push(result);
    shaders.forEach(shader => gl.attachShader(result, shader)); gl.linkProgram(result);
    shaders.forEach(shader => gl.deleteShader(shader));
    if (!gl.getProgramParameter(result, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(result) || "Shader link failed");
    return result;
  }
  function texture() { const result = required(gl.createTexture()); textures.push(result); return result; }
  function vao() { const result = required(gl.createVertexArray()); vaos.push(result); return result; }
  function contextLost(event: Event) { event.preventDefault(); if (!closed) onLost(); }
  function dispose() {
    if (closed) return; closed = true;
    canvas.removeEventListener("webglcontextlost", contextLost);
    pending.forEach(query => gl.deleteQuery(query)); buffers.forEach(buffer => gl.deleteBuffer(buffer));
    vaos.forEach(object => gl.deleteVertexArray(object)); textures.forEach(object => gl.deleteTexture(object));
    programs.forEach(object => gl.deleteProgram(object)); if (framebuffer) gl.deleteFramebuffer(framebuffer);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
  try {
    const volume = program(FULLSCREEN_VERTEX, VOLUME_FRAGMENT);
    const composite = program(FULLSCREEN_VERTEX, COMPOSITE_FRAGMENT);
    const stellar = program(STELLAR_VERTEX, STELLAR_FRAGMENT);
    const fullscreen = vao();
    const names = ["uMaterial", "uNoise", "uResolution", "uPointer", "uOrigin", "uTime", "uEntry", "uFlight", "uDensity", "uLuminosity", "uEvolution", "uGasTint", "uLightTint", "uHalo", "uSteps", "uVolume", "uTravel", "uSpeed", "uDpr", "uKind"];
    const locations = new Map(programs.map(p => [p, Object.fromEntries(names.map(name => [name, gl.getUniformLocation(p, name)]))]));
    const u = (p: WebGLProgram) => locations.get(p)!;
    const noise = texture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_3D, noise);
    gl.texImage3D(gl.TEXTURE_3D, 0, gl.R8, CRIMSON.noiseSize, CRIMSON.noiseSize, CRIMSON.noiseSize, 0, gl.RED, gl.UNSIGNED_BYTE, createNoiseVolume());
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, axis, gl.REPEAT);
    const material = texture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, material);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const volumeTexture = texture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, volumeTexture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    framebuffer = required(gl.createFramebuffer());
    const fields = [CRIMSON.stars.background, CRIMSON.stars.foreground, CRIMSON.stars.dust].map((count, kind) => {
      const object = vao(); gl.bindVertexArray(object);
      const buffer = required(gl.createBuffer()); buffers.push(buffer); gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, createStellarField(count, kind), gl.STATIC_DRAW);
      for (let attribute = 0; attribute < 2; attribute++) {
        gl.enableVertexAttribArray(attribute); gl.vertexAttribPointer(attribute, 4, gl.FLOAT, false, 32, attribute * 16); gl.vertexAttribDivisor(attribute, 1);
      }
      return { object, count };
    });
    let targetWidth = 1, targetHeight = 1;
    canvas.addEventListener("webglcontextlost", contextLost);
    return {
      kind: "webgl2",
      resize(width, height, quality) {
        canvas.width = width; canvas.height = height;
        const size = volumeSize(width, height, QUALITY[quality].volumePixels);
        targetWidth = size.width; targetHeight = size.height;
        gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, volumeTexture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, targetWidth, targetHeight, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, volumeTexture, 0);
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error("Volume framebuffer unavailable");
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      },
      draw(state, quality) {
        if (closed || gl.isContextLost()) return;
        if (timer && pending.length) {
          const first = pending[0];
          if (gl.getQueryParameter(first, gl.QUERY_RESULT_AVAILABLE)) {
            if (!gl.getParameter(timer.GPU_DISJOINT_EXT)) {
              const sample = Number(gl.getQueryParameter(first, gl.QUERY_RESULT)) / 1e6;
              gpuTime = gpuTime === null ? sample : gpuTime * 0.7 + sample * 0.3;
            }
            gl.deleteQuery(first); pending.shift();
          }
        }
        const query = timer && frameCount++ % 45 === 0 && pending.length < 3 ? gl.createQuery() : null;
        if (query && timer) gl.beginQuery(timer.TIME_ELAPSED_EXT, query);
        gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
        gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer); gl.viewport(0, 0, targetWidth, targetHeight);
        gl.bindVertexArray(fullscreen); gl.useProgram(volume);
        const vu = u(volume);
        gl.uniform1i(vu.uMaterial, 0); gl.uniform1i(vu.uNoise, 1); gl.uniform2f(vu.uResolution, state.width, state.height);
        gl.uniform2f(vu.uPointer, state.pointer.x, state.pointer.y); gl.uniform2f(vu.uOrigin, state.origin.x, state.origin.y);
        gl.uniform1f(vu.uTime, state.time); gl.uniform1f(vu.uEntry, state.progress); gl.uniform1f(vu.uFlight, state.camera);
        gl.uniform1f(vu.uDensity, CRIMSON.density); gl.uniform1f(vu.uLuminosity, CRIMSON.luminosity); gl.uniform1i(vu.uSteps, QUALITY[quality].steps);
        gl.uniform1f(vu.uEvolution, CRIMSON.evolutionSpeed);
        gl.uniform3f(vu.uGasTint, CRIMSON.palette.gas[0] / 0.55, CRIMSON.palette.gas[1] / 0.025, CRIMSON.palette.gas[2] / 0.075);
        gl.uniform3f(vu.uLightTint, ...CRIMSON.palette.light);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(...CRIMSON.palette.shadow, 1); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
        gl.useProgram(stellar); const su = u(stellar);
        gl.uniform2f(su.uResolution, canvas.width, canvas.height); gl.uniform2f(su.uPointer, state.pointer.x, state.pointer.y);
        gl.uniform2f(su.uOrigin, state.origin.x, state.origin.y); gl.uniform1f(su.uTime, state.time);
        gl.uniform1f(su.uTravel, state.travel); gl.uniform1f(su.uSpeed, state.speed); gl.uniform1f(su.uEntry, state.progress); gl.uniform1f(su.uDpr, state.dpr);
        gl.uniform1f(su.uHalo, CRIMSON.stellarHalo);
        const drawStars = (kind: number) => {
          gl.useProgram(stellar); gl.uniform1i(su.uKind, kind); gl.bindVertexArray(fields[kind].object);
          gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, Math.round(fields[kind].count * QUALITY[quality].starFraction));
        };
        drawStars(0);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(composite); gl.bindVertexArray(fullscreen);
        gl.uniform1i(u(composite).uVolume, 2); gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE); drawStars(1); drawStars(2); gl.disable(gl.BLEND);
        if (query && timer) { gl.endQuery(timer.TIME_ELAPSED_EXT); pending.push(query); }
      },
      gpuMs: () => gpuTime,
      dispose,
    };
  } catch (error) { dispose(); throw error; }
}

/** WebGL-unavailable fallback: independently warped gas strips and depth stars.
 * This is intentionally lower detail; the UI identifies the reduced renderer. */
function fallbackBackend(canvas: HTMLCanvasElement, image: HTMLImageElement): Backend {
  const ctx = required(canvas.getContext("2d", { alpha: false }));
  const stars = createStellarField(650, 1);
  let w = 1, h = 1;
  return {
    kind: "canvas2d",
    resize(width, height) { w = width; h = height; canvas.width = w; canvas.height = h; },
    draw(state) {
      ctx.fillStyle = "#030104"; ctx.fillRect(0, 0, w, h);
      const aspect = image.width / image.height;
      const baseW = Math.max(w * 1.14, h * aspect * 1.14);
      const baseH = baseW / aspect;
      const zoom = 0.75 + state.camera * 0.25;
      for (let layer = 0; layer < 3; layer++) {
        const width = baseW * zoom * (1 + layer * 0.035), height = baseH * zoom * (1 + layer * 0.035);
        const left = (w - width) / 2 - state.pointer.x * (15 + layer * 11);
        const top = (h - height) / 2 - state.pointer.y * (10 + layer * 8);
        ctx.globalAlpha = (layer === 0 ? 0.8 : 0.13) * smooth((state.progress - 0.1) / 0.7);
        for (let strip = 0; strip < 32; strip++) {
          const y = strip / 32;
          const shift = Math.sin(y * 13 + state.time * (0.043 + layer * 0.009) + layer * 2.3) * (5 + layer * 4);
          ctx.drawImage(image, 0, y * image.height, image.width, image.height / 32, left + shift, top + y * height, width, height / 32 + 1);
        }
      }
      for (let i = 0; i < stars.length; i += 8) {
        const z = ((stars[i + 2] - state.travel) % 200 + 200) % 200 + 3;
        const x = w * 0.5 + stars[i] / z * h * 0.65;
        const y = h * 0.5 - stars[i + 1] / z * h * 0.65;
        if (x < 0 || x > w || y < 0 || y > h) continue;
        ctx.globalAlpha = stars[i + 5] * (0.8 + Math.sin(state.time * 0.5 + stars[i + 3] * 40) * 0.2) * state.progress;
        ctx.fillStyle = "#e4c9cf"; ctx.beginPath(); ctx.arc(x, y, Math.max(0.3, Math.min(2, stars[i + 4] * state.dpr * 35 / z)), 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
    gpuMs: () => null,
    dispose() { ctx.clearRect(0, 0, w, h); canvas.width = canvas.height = 1; },
  };
}

export async function createAboutRenderer(options: Options): Promise<GalaxyRenderer> {
  const image = await imageAt(CRIMSON.material);
  // React's development remount must not acquire and then lose a context that
  // the replacement renderer is about to use on the same canvas element.
  if (options.signal?.aborted) throw new DOMException("Renderer startup cancelled", "AbortError");
  const { canvas, fallbackCanvas, root } = options;
  let backend: Backend;
  let disposed = false, paused = false, reduced = options.reduced;
  let quality = root.clientWidth < 640 ? 0 : 2;
  let detail: Detail = "auto";
  let frame = 0, previous = 0, elapsed = reduced ? CRIMSON.reducedDuration : 0, sceneTime = 0;
  let exitElapsed = -1, arrived = false, ready = false;
  let width = 1, height = 1, dpr = 1;
  let mobile = root.clientWidth < 640;
  let frameWindow = 0, windowFrames = 0, lastAdjust = 0;
  const pointer = { x: 0, y: 0 }, target = { x: 0, y: 0 };
  function fallback(reason?: unknown) {
    backend?.dispose(); backend = fallbackBackend(fallbackCanvas, image);
    root.dataset.aboutRenderer = backend.kind;
    if (reason) root.dataset.aboutGraphicsReason = String(reason);
    resize(); options.onReady(backend.kind); schedule();
  }
  try { backend = gpuBackend(canvas, image, () => { if (!disposed) fallback("WebGL context lost"); }); }
  catch (error) { backend = fallbackBackend(fallbackCanvas, image); root.dataset.aboutGraphicsReason = String(error); }
  root.dataset.aboutRenderer = backend.kind;
  function resize() {
    if (disposed) return;
    width = Math.max(1, root.clientWidth); height = Math.max(1, root.clientHeight);
    const nowMobile = width < 640;
    if (nowMobile !== mobile && detail === "auto") quality = nowMobile ? 0 : 2;
    mobile = nowMobile;
    dpr = Math.min(window.devicePixelRatio || 1, QUALITY[quality].dpr);
    try { backend.resize(Math.round(width * dpr), Math.round(height * dpr), quality); }
    catch (error) { if (backend.kind === "webgl2") { fallback(error); return; } throw error; }
    if (paused || reduced) draw(0);
  }
  function schedule() { if (!frame && !disposed && !document.hidden) { previous = 0; frame = requestAnimationFrame(tick); } }
  function draw(delta: number) {
    if (!arrived) elapsed += delta;
    if (!paused && !reduced) sceneTime += delta;
    if (exitElapsed >= 0) exitElapsed += delta;
    const flight = flightAt(elapsed, reduced);
    let progress = flight.progress, camera = flight.camera, travel = flight.travel, speed = flight.speed, opacity = flight.opacity;
    if (arrived) { progress = camera = 1; speed = 0.09; travel = CRIMSON.travelDistance + sceneTime * 0.00009; }
    if (exitElapsed >= 0) {
      const t = clamp(exitElapsed / ((reduced || paused) ? CRIMSON.reducedDuration : CRIMSON.returnDuration));
      opacity = 1 - smooth(t);
      if (!reduced && !paused) { camera = 1 - smooth(t); travel = CRIMSON.travelDistance * camera; speed = -24 * Math.sin(t * Math.PI); }
    }
    if (!paused && !reduced) { pointer.x += (target.x - pointer.x) * 0.035; pointer.y += (target.y - pointer.y) * 0.035; }
    root.style.setProperty("--about-scene-opacity", String(opacity));
    backend.draw({ time: sceneTime / 1000, progress, camera, travel, speed, pointer,
      origin: { x: options.origin.x / width * 2 - 1, y: 1 - options.origin.y / height * 2 }, width, height, dpr }, quality);
    if (!ready) { ready = true; options.onReady(backend.kind); }
    if (!arrived && flight.progress >= 1) { arrived = true; root.dataset.aboutPhase = "arrived"; options.onArrive(); }
    if (exitElapsed >= ((reduced || paused) ? CRIMSON.reducedDuration : CRIMSON.returnDuration)) { disposed = true; options.onExit(); }
  }
  function tick(now: number) {
    frame = 0;
    if (disposed || document.hidden) return;
    const delta = previous ? Math.min(50, now - previous) : 0; previous = now;
    draw(delta);
    if (!frameWindow) frameWindow = now;
    windowFrames++;
    if (now - frameWindow >= 1500) {
      const fps = windowFrames * 1000 / (now - frameWindow);
      root.dataset.aboutFps = String(Math.round(fps)); root.dataset.aboutQuality = QUALITY[quality].name;
      root.dataset.aboutVolumeSteps = String(QUALITY[quality].steps);
      const gpu = backend.gpuMs(); if (gpu !== null) root.dataset.aboutGpuMs = gpu.toFixed(1);
      if (detail === "auto" && exitElapsed < 0 && now - lastAdjust > 6000) {
        const heavy = gpu !== null ? gpu > 18.5 : fps < 25;
        const nextPreset = QUALITY[Math.min(2, quality + 1)];
        const predictedGpu = gpu === null ? Infinity : gpu * (nextPreset.volumePixels * nextPreset.steps) / (QUALITY[quality].volumePixels * QUALITY[quality].steps);
        const spare = arrived && quality < (mobile ? 1 : 2) && predictedGpu < 14 && fps >= 48;
        const next = clamp(quality + (heavy ? -1 : spare ? 1 : 0), 0, 2);
        if (next !== quality) { quality = next; resize(); lastAdjust = now; }
      }
      windowFrames = 0; frameWindow = now;
    }
    if (!disposed && ((!paused && !reduced) || !arrived || exitElapsed >= 0)) frame = requestAnimationFrame(tick);
  }
  function move(event: PointerEvent) {
    const rect = root.getBoundingClientRect();
    target.x = clamp((event.clientX - rect.left) / rect.width * 2 - 1, -1, 1) * CRIMSON.pointerStrength;
    target.y = clamp(1 - (event.clientY - rect.top) / rect.height * 2, -1, 1) * CRIMSON.pointerStrength;
  }
  function leave() { target.x = target.y = 0; }
  function visibility() {
    if (document.hidden) { cancelAnimationFrame(frame); frame = 0; previous = 0; }
    else if ((!paused && !reduced) || !arrived || exitElapsed >= 0) schedule();
  }
  const observer = new ResizeObserver(resize); observer.observe(root);
  root.addEventListener("pointermove", move, { passive: true }); root.addEventListener("pointerleave", leave);
  document.addEventListener("visibilitychange", visibility);
  root.dataset.aboutPhase = "arriving";
  resize(); schedule();
  let released = false;
  return {
    pause(value) { paused = value; if (value && arrived) { cancelAnimationFrame(frame); frame = 0; previous = 0; draw(0); } else schedule(); },
    reduced(value) { reduced = value; if (value) { elapsed = CRIMSON.reducedDuration; cancelAnimationFrame(frame); frame = 0; draw(0); } else schedule(); },
    detail(value) { detail = value; quality = value === "high" ? 2 : value === "low" ? 0 : width < 640 ? 0 : 2; resize(); schedule(); },
    exit() { if (exitElapsed >= 0 || disposed) return; exitElapsed = 0; root.dataset.aboutPhase = "exiting"; options.onExitStart(); schedule(); },
    dispose() {
      if (released) return; released = true; disposed = true;
      cancelAnimationFrame(frame); observer.disconnect(); root.removeEventListener("pointermove", move); root.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", visibility); backend.dispose();
    },
  };
}
