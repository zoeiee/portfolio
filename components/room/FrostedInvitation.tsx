"use client";

import type { CSSProperties, RefObject } from "react";
import { ROOM, roomObject } from "@/lib/impossible-room/config";
import { ROOM_INVITATION } from "@/lib/impossible-room/content";
import { containsPoint } from "@/lib/impossible-room/entrance";
import { projectPoint, type Camera } from "@/lib/impossible-room/math";

export function FrostedInvitation({ phase, camera, reduced, buttonRef, onDismiss }: {
  phase: "visible" | "revealing"; camera: Camera; reduced: boolean;
  buttonRef: RefObject<HTMLButtonElement | null>; onDismiss: (mirror: boolean) => void;
}) {
  const mirror = roomObject("mirror");
  const centre = projectPoint(camera, { x: mirror.bounds.x + mirror.bounds.width / 2, y: mirror.bounds.y + mirror.bounds.height / 2 });
  return <div className="room-frosted-invitation" data-state={phase} style={{
    "--frost-mirror-x": `${centre.x}px`, "--frost-mirror-y": `${centre.y}px`,
    "--frost-clear-x": `${Math.max(32, mirror.bounds.width * ROOM.width * camera.scale * .75 + 14)}px`,
    "--frost-clear-y": `${Math.max(38, mirror.bounds.height * ROOM.height * camera.scale * .75 + 14)}px`,
    "--frost-duration": `${reduced ? ROOM.reducedMs : ROOM.invitationRevealMs}ms`,
  } as CSSProperties}>
    <div className="room-frost-pane" aria-hidden="true" />
    <button className="room-frost-dismiss" ref={buttonRef} aria-label={ROOM_INVITATION} aria-disabled={phase === "revealing"} onClick={event => {
      // Pointer input is resolved against the real, transformed touch target;
      // keyboard activation of this full-screen button simply clears the glass.
      const target = event.currentTarget.closest(".impossible-room")?.querySelector<HTMLElement>('.room-hotspot[data-object="mirror"]')?.getBoundingClientRect();
      onDismiss(Boolean(event.detail && target && containsPoint(target, event.clientX, event.clientY)));
    }}><span className="room-frost-copy">{ROOM_INVITATION}</span></button>
  </div>;
}
