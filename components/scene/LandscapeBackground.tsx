import { SCENE } from "@/lib/scene-config";
import type { CSSProperties } from "react";

export function LandscapeBackground() {
  return (
    <div className="landscape" aria-hidden="true">
      <div className="sky-foundation" />
      {/* The painted derivative uses the original photo's aspect ratio/anchors. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="mountain-photograph" src={SCENE.photograph} width="4944" height="3708" alt="" fetchPriority="high" />
      <div className="photographic-stars" style={{ backgroundImage: `url(${SCENE.starPhotograph})`, opacity: SCENE.atmosphere.photographicStarOpacity }} />
      <div className="cloud-atmosphere" style={{ opacity: SCENE.atmosphere.cloudDensity }} />
      <div className="photographic-moon" style={{ backgroundImage: `url(${SCENE.photograph})`, "--moon-texture-scale": SCENE.moon.textureScale } as CSSProperties} />
      <div className="moon-halo" style={{ opacity: SCENE.moon.haloOpacity }} />
      <div className="scene-vignette" />
      <div className="landscape-shade" />
    </div>
  );
}
