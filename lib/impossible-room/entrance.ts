export type Invitation = {
  phase: "pending" | "visible" | "revealing" | "dismissed";
  activateMirror: boolean;
};
export type InvitationAction = { type: "arrived" } | { type: "dismiss"; mirror: boolean } | { type: "revealed" };
export const initialInvitation: Invitation = { phase: "pending", activateMirror: false };

/** Arrival is the only way to show the glass. Once dismissed, overview/revisit
 * events cannot recreate it. The first accepted click owns the reveal intent. */
export function invitationReducer(state: Invitation, action: InvitationAction): Invitation {
  if (action.type === "arrived" && state.phase === "pending") return { phase: "visible", activateMirror: false };
  if (action.type === "dismiss" && state.phase === "visible") return { phase: "revealing", activateMirror: action.mirror };
  if (action.type === "revealed" && state.phase === "revealing") return { ...state, phase: "dismissed" };
  return state;
}

export function containsPoint(box: { left: number; top: number; width: number; height: number }, x: number, y: number) {
  return x >= box.left && x <= box.left + box.width && y >= box.top && y <= box.top + box.height;
}
