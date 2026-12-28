/**
 * The opening three scenes share one pinned screen. Scrolling moves a single number, p
 * (1 = one screen height), and everything on that screen is worked out from p.
 * WHY: nothing scrolls past the shoe any more, so nothing can cover it.
 */
export const TRACK = 6.2; // how many extra screens you scroll while the stage stays pinned
export const SCENES = [
  { id: "top", from: -1, to: 0.75, stop: 0 },
  { id: "technology", from: 0.95, to: 4.15, stop: 1.15 },
  { id: "colours", from: 4.4, to: 99, stop: 4.75 },
] as const;
export const STOP_APART = 2.75, STOP_TOGETHER = 4.05;

const ramp = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** How far apart the shoe is at p: 0 = one shoe, 1 = every part on its own */
export const apartAt = (p: number) => ramp(1.2, 2.45, p) * (1 - ramp(3.35, 4.05, p));
/** Each part starts a little after the one before it */
export const parts = (e: number) => ({ locks: ramp(0, 0.14, e), sole: ramp(0.08, 0.75, e), upper: ramp(0.16, 0.86, e), frame: ramp(0.3, 0.95, e), tread: ramp(0.55, 1, e), button: ramp(0.66, 1, e) });
export { ramp };
