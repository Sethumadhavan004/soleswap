"use client";

import { useEffect } from "react";
import { LOOK } from "@/lib/options";
import { reducedMotion, useShoe } from "@/lib/store";

/**
 * Changes the look by itself, so visitors see what SoleSwap does before they touch anything.
 * It is quick for the first five seconds, then calmer. It waits 9 seconds after a visitor's own choice,
 * and it rests while people read further down the page.
 */
export function Autopilot() {
  const mode = useShoe((s) => s.mode);
  useEffect(() => {
    const root = document.documentElement.style;
    root.setProperty("--look-field", LOOK[mode].field); root.setProperty("--look-ink", LOOK[mode].ink);
  }, [mode]);

  useEffect(() => {
    if (reducedMotion()) return;
    const start = { t: 0 }; let last = 0, count = 0;
    const id = window.setInterval(() => {
      const s = useShoe.getState(), now = performance.now();
      if (!s.ready || document.hidden || document.querySelector("dialog[open]")) { last = now; return; }
      if (!start.t) { start.t = now; last = now + 250; return; }
      if (now - s.touched < 9000) { last = now; return; }
      const show = document.querySelector("[data-autoplay]")!, r = show.getBoundingClientRect();
      if (r.bottom < innerHeight * 0.35) { last = now; return; }
      const opening = count < 4, gap = opening ? 1150 : s.stage === 1 ? 2300 : 3000;
      if (s.stage === 1 && !s.apart) return; // let the shoe come apart in peace
      if (now - last > gap) { last = now; count++; s.another(false); }
    }, 90);
    return () => clearInterval(id);
  }, []);
  return null;
}
