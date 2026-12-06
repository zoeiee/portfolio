import { CHAPTER_ORDER, type RoomObjectId } from "./content.ts";

export type RoomPhase = "entering" | "overview" | "overviewing" | "focusing" | "reading" | "complete" | "returning";
export type RoomStory = {
  phase: RoomPhase;
  active: RoomObjectId | null;
  shown: RoomObjectId | null;
  visited: RoomObjectId[];
  completed: RoomObjectId[];
  furthestCompleted: number;
  started: boolean;
  transitionId: number;
  reading: { top: number; atEnd: boolean };
};
const emptyReading = () => ({ top: 0, atEnd: false });
export const initialStory: RoomStory = { phase: "entering", active: null, shown: null, visited: [], completed: [], furthestCompleted: -1, started: false, transitionId: 0, reading: emptyReading() };
export type StoryAction =
  | { type: "arrived" }
  | { type: "choose"; id: RoomObjectId }
  | { type: "settled"; transitionId: number }
  | { type: "read"; id: RoomObjectId; transitionId: number; top: number; atEnd: boolean }
  | { type: "next" }
  | { type: "previous" }
  | { type: "overview" }
  | { type: "restart" }
  | { type: "return" };

export const transitionActive = (state: RoomStory) => state.phase === "focusing" || state.phase === "overviewing";
export const guidedTarget = (state: RoomStory): RoomObjectId | null => CHAPTER_ORDER[state.furthestCompleted + 1] || null;
/** The invitation is completely opaque to navigation. After completion each
 * object is independently enchanted in the overview; a revisit isolates one. */
export function illuminatedObjects(state: RoomStory, revealed: boolean): readonly RoomObjectId[] {
  if (!revealed || state.phase === "entering" || state.phase === "returning") return [];
  if (state.active) return [state.active];
  if (state.completed.length === CHAPTER_ORDER.length) return CHAPTER_ORDER;
  const next = guidedTarget(state);
  return state.phase === "overview" && next ? [next] : [];
}
export function nextStoryTarget(state: RoomStory): RoomObjectId | null {
  if (!state.active) return guidedTarget(state);
  const index = CHAPTER_ORDER.indexOf(state.active);
  return index <= state.furthestCompleted ? guidedTarget(state) : CHAPTER_ORDER[index + 1] || null;
}
export function canChoose(state: RoomStory, id: RoomObjectId) {
  if (state.phase === "entering" || state.phase === "returning") return false;
  return state.visited.includes(id) || id === guidedTarget(state);
}
function focus(state: RoomStory, id: RoomObjectId): RoomStory {
  if (!canChoose(state,id) || state.active === id && state.phase === "focusing") return state;
  if (state.active === id && state.phase === "reading") return { ...state, transitionId: state.transitionId+1, reading: emptyReading() };
  return { ...state, phase: "focusing", active: id, started: true, transitionId: state.transitionId + 1, reading: emptyReading() };
}

/** All chapter, camera-target, reading and progress changes are transactions.
 * Tokens invalidate obsolete CSS-animation timers; revisits never move the
 * canonical completed frontier backwards or append duplicate history entries. */
export function storyReducer(state: RoomStory, action: StoryAction): RoomStory {
  if (action.type === "return") return state.phase === "returning" ? state : { ...state, phase: "returning", active: null, transitionId: state.transitionId + 1, reading: emptyReading() };
  if (state.phase === "returning") return state;
  if (action.type === "arrived") return state.phase === "entering" ? { ...state, phase: "overview" } : state;
  if (state.phase === "entering") return state;
  if (action.type === "restart") return { ...initialStory, phase: "overviewing", transitionId: state.transitionId + 1, shown: state.shown, reading: emptyReading() };
  if (action.type === "overview") return state.phase === "overview" || state.phase === "overviewing" ? state : { ...state, phase: "overviewing", active: null, transitionId: state.transitionId + 1, reading: emptyReading() };
  if (action.type === "choose") return focus(state,action.id);
  if (action.type === "settled") {
    if (action.transitionId !== state.transitionId) return state;
    if (state.phase === "overviewing") return { ...state, phase: "overview", shown: null, reading: emptyReading() };
    if (state.phase !== "focusing" || !state.active) return state;
    return { ...state, phase: "reading", shown: state.active, visited: state.visited.includes(state.active) ? state.visited : [...state.visited,state.active], reading: emptyReading() };
  }
  if (action.type === "read") {
    if (state.phase !== "reading" || state.active !== action.id || action.transitionId !== state.transitionId) return state;
    const top = Math.max(0,action.top);
    if (state.reading.top === top && state.reading.atEnd === action.atEnd) return state;
    return { ...state, reading: { top, atEnd: action.atEnd } };
  }
  if (state.phase !== "reading" || !state.active) return state;
  if (action.type === "previous") {
    const previous = CHAPTER_ORDER[CHAPTER_ORDER.indexOf(state.active)-1];
    return previous && state.visited.includes(previous) ? focus(state,previous) : state;
  }
  if (action.type === "next") {
    if (!state.reading.atEnd) return state;
    const index = CHAPTER_ORDER.indexOf(state.active);
    const furthestCompleted = index === state.furthestCompleted + 1 ? index : state.furthestCompleted;
    const completed = CHAPTER_ORDER.slice(0,furthestCompleted+1);
    const updated = { ...state, furthestCompleted, completed };
    const next = CHAPTER_ORDER[furthestCompleted+1];
    if (!next) return { ...updated, phase: "complete", active: null, transitionId: state.transitionId+1, reading: emptyReading() };
    return focus(updated,next);
  }
  return state;
}
