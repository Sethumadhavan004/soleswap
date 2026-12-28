import { create } from "zustand";
import type { PartId } from "./content";
import { MODES, SOLES, type ColourMode, type SoleId } from "./options";

/**
 * One shared memory for the page.
 * WHY: the wordmark, the backgrounds, the pictures and the 3D shoe all need to agree
 * on which look is showing. They read it from here instead of each keeping a copy.
 */
type State = {
  mode: ColourMode;
  sole: SoleId;
  /** Goes up by one with every change of look, so animations know to run */
  beat: number;
  /** True until the opening show has made its first change */
  intro: boolean;
  /** Time of the visitor's last own choice. The autopilot waits after it. */
  touched: number;
  part: PartId;
  zoom: number;
  turn: number;
  /** 0 opening, 1 teardown, 2 colours */
  stage: number;
  apart: boolean;
  ready: boolean;
  progress: number;
  look: (l: { mode?: ColourMode; sole?: SoleId }, byVisitor?: boolean) => void;
  another: (byVisitor?: boolean) => void;
  touch: () => void;
  zoomBy: (d: number) => void;
  turnBy: (d: number) => void;
};

/** A fixed running order that shows all nine looks before any comes back, changing both parts each time. */
const ORDER: [ColourMode, SoleId][] = [
  ["white", "Court"], ["black", "Runner"], ["beige", "Trail"], ["white", "Runner"], ["black", "Trail"],
  ["beige", "Court"], ["white", "Trail"], ["black", "Court"], ["beige", "Runner"],
];

export const useShoe = create<State>((set, get) => ({
  mode: "white", sole: "Court", beat: 0, intro: true, touched: -1e9,
  part: "sole", zoom: 1, turn: 0, stage: 0, apart: false, ready: false, progress: 0,
  look: (l, byVisitor = true) => {
    const s = get(), mode = l.mode ?? s.mode, sole = l.sole ?? s.sole;
    set({ mode, sole, intro: false, beat: mode === s.mode && sole === s.sole ? s.beat : s.beat + 1, ...(byVisitor ? { touched: performance.now() } : {}) });
  },
  another: (byVisitor = true) => {
    const s = get(), i = ORDER.findIndex(([m, o]) => m === s.mode && o === s.sole), [mode, sole] = ORDER[(i + 1) % ORDER.length];
    s.look({ mode, sole }, byVisitor);
  },
  touch: () => set({ touched: performance.now() }),
  zoomBy: (d) => set((s) => ({ zoom: Math.min(1.7, Math.max(0.7, s.zoom + d)), touched: performance.now() })),
  turnBy: (d) => set((s) => ({ turn: s.turn + d, touched: performance.now() })),
}));
export { MODES, SOLES };

export const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const goTo = (id: string) =>
  document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth" });
