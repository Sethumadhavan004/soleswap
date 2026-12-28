"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { LOOK } from "@/lib/options";
import { useShoe } from "@/lib/store";

/** Big live version. The top of the letters follows the colour; their sole slides out and in with the shoe's sole. */
export function LiveWordmark({ text, className = "" }: { text: string; className?: string }) {
  const { mode, sole, intro } = useShoe(), still = useReducedMotion();
  const c = intro ? { markTop: "#ffffff", markSole: "#c6ff00" } : LOOK[mode];
  return (
    <span className={`mark ${className}`} style={{ "--upper": c.markTop } as React.CSSProperties} aria-hidden>
      <span className="m-upper">{text}</span>
      <span className="m-sole" style={{ padding: 0 }}>
        <AnimatePresence initial={false}>
          <motion.b key={sole + mode} style={{ position: "absolute", inset: 0, paddingBlock: ".06em .03em", color: c.markSole }}
            initial={still ? false : { x: "70%" }} animate={{ x: 0 }} exit={still ? undefined : { x: "-110%" }} transition={{ duration: 0.6, ease: [0.7, 0, 0.2, 1] }}>{text}</motion.b>
        </AnimatePresence>
      </span>
    </span>
  );
}

/** Small fixed version for the navigation and footer. */
export function Wordmark({ upper = "#fff", sole = "#c6ff00", className = "" }: { upper?: string; sole?: string; className?: string }) {
  return (
    <span className={`mark ${className}`} style={{ "--upper": upper, "--sole": sole } as React.CSSProperties}>
      <span className="m-upper">SOLESWAP</span><span className="m-sole" aria-hidden>SOLESWAP</span>
    </span>
  );
}
