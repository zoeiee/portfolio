"use client";

import { useEffect, useRef } from "react";
import { SCENE, type Point } from "@/lib/scene-config";
import { seededRandom } from "@/lib/scene-math";

export function GalaxyTransition({ origin, reduced, onComplete }: { origin: Point; reduced: boolean; onComplete: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current!;
    const context = canvas.getContext("2d");
    if (!context) { onComplete(); return; }
    const ctx = context;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const resize = () => {
      width = window.innerWidth; height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const random = seededRandom(SCENE.galaxy.seed);
    const particles = Array.from({ length: width < 640 ? SCENE.galaxy.mobileParticles : SCENE.galaxy.particles }, () => {
      const angle = random() * Math.PI * 2;
      return { angle, radius: Math.sqrt(random()) * 0.9 + 0.015, z: random(), size: 0.3 + random() * 1.05, alpha: 0.15 + random() * 0.7 };
    });
    let started = 0;
    let previous = 0;
    let frame = 0;
    let completed = false;
    const duration = reduced ? SCENE.galaxy.reducedDuration : SCENE.galaxy.duration;
    function tick(now: number) {
      if (document.hidden) { previous = 0; frame = 0; return; }
      if (previous) started += Math.min(now - previous, 50);
      previous = now;
      const progress = Math.min(1, started / duration);
      const ease = progress * progress * (3 - 2 * progress);
      const centerX = origin.x + (width * 0.5 - origin.x) * ease;
      const centerY = origin.y + (height * 0.48 - origin.y) * ease;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = `rgba(3,9,17,${Math.min(1, progress * 1.55)})`;
      ctx.fillRect(0, 0, width, height);
      if (!reduced) {
        const reach = Math.max(width, height);
        const radius = 28 + ease ** 2 * reach * 1.3;
        const nebula = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
        nebula.addColorStop(0, `rgba(203,222,239,${(1 - progress) * 0.5})`);
        nebula.addColorStop(0.08, `rgba(126,157,184,${(1 - progress) * 0.22})`);
        nebula.addColorStop(0.4, `rgba(45,67,99,${Math.sin(progress * Math.PI) * 0.26})`);
        nebula.addColorStop(1, "rgba(20,30,50,0)");
        ctx.fillStyle = nebula; ctx.fillRect(0, 0, width, height);
        const spread = 0.012 + ease ** 2 * 2;
        const fade = Math.min(1, progress * 6) * Math.min(1, (1 - progress) * 5 + 0.12);
        for (const particle of particles) {
          const arm = particle.angle + progress * 0.5 / (particle.radius + 0.3);
          const distance = particle.radius * reach * spread / (0.35 + particle.z);
          const x = centerX + Math.cos(arm) * distance;
          const y = centerY + Math.sin(arm) * distance * (0.48 + progress * 0.52);
          if (x < -50 || x > width + 50 || y < -50 || y > height + 50) continue;
          const tail = Math.min(90, ease ** 3 * distance * 0.13);
          ctx.strokeStyle = `rgba(213,231,251,${particle.alpha * fade})`;
          ctx.lineWidth = particle.size * (0.5 + progress);
          ctx.beginPath(); ctx.moveTo(x, y);
          ctx.lineTo(x - Math.cos(arm) * tail, y - Math.sin(arm) * tail); ctx.stroke();
        }
      }
      if (progress < 1) frame = requestAnimationFrame(tick);
      else { completed = true; onComplete(); }
    }
    function visibility() { if (!document.hidden && !completed && !frame) frame = requestAnimationFrame(tick); }
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", visibility);
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("resize", resize); document.removeEventListener("visibilitychange", visibility); };
  }, [origin, reduced, onComplete]);
  return <canvas ref={canvasRef} className="galaxy-transition" aria-hidden="true" />;
}
