export type Invitation = {
  phase: "pending" | "visible" | "revealing" | "dismissed";
};
export type InvitationAction = { type: "arrived" } | { type: "dismiss" } | { type: "revealed" };
export const initialInvitation: Invitation = { phase: "pending" };

/** Arrival is the only way to show the glass. Once dismissed, overview/revisit
 * events cannot recreate it. A dismissal reveals the glowing object; it never
 * doubles as a chapter selection, even when the pointer happens to hit Mirror. */
export function invitationReducer(state: Invitation, action: InvitationAction): Invitation {
  if (action.type === "arrived" && state.phase === "pending") return { phase: "visible" };
  if (action.type === "dismiss" && state.phase === "visible") return { phase: "revealing" };
  if (action.type === "revealed" && state.phase === "revealing") return { ...state, phase: "dismissed" };
  return state;
}
