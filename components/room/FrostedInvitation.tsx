"use client";

import type { CSSProperties, RefObject } from "react";
import { ROOM } from "@/lib/impossible-room/config";
import { ROOM_INVITATION } from "@/lib/impossible-room/content";

export function FrostedInvitation({ phase, reduced, buttonRef, onDismiss }: {
  phase: "visible" | "revealing"; reduced: boolean;
  buttonRef: RefObject<HTMLButtonElement | null>; onDismiss: () => void;
}) {
  return <div className="room-frosted-invitation" data-state={phase} style={{
    "--frost-duration": `${reduced ? ROOM.reducedMs : ROOM.invitationRevealMs}ms`,
  } as CSSProperties}>
    <div className="room-frost-pane" aria-hidden="true" />
    <button className="room-frost-dismiss" ref={buttonRef} aria-label={ROOM_INVITATION} disabled={phase === "revealing"} onClick={onDismiss}><span className="room-frost-copy">{ROOM_INVITATION}</span></button>
  </div>;
}
