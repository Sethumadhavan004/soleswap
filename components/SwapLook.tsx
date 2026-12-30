"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { modes } from "@/lib/content";
import { useShoe } from "@/lib/store";
import { soleSrc, upperSrc } from "./Look";

/** The look that is showing, large. It is cut at the sole line: uppers slide one way, soles slide the other. */
export function SwapLook({ upper = true, className = "" }: { upper?: boolean; className?: string }) {
  const { mode, sole } = useShoe(), still = useReducedMotion();
  const slide = (dir: 1 | -1) => ({ initial: still ? false as const : { x: `${dir * 105}%` }, animate: { x: 0 }, exit: still ? undefined : { x: `${dir * -105}%` }, transition: { duration: 0.62, ease: [0.7, 0, 0.2, 1] as const } });
  const name = modes.find((m) => m.id === mode)!.name;
  return (
    <div className={`relative aspect-[2/1] w-full overflow-hidden ${className}`} role="img" aria-label={upper ? `Showing ${name} on the ${sole} sole` : `Showing the ${sole} sole`}>
      <AnimatePresence initial={false}>{upper && <motion.img key={mode} {...slide(1)} src={upperSrc(mode)} alt="" className="absolute inset-0 size-full" />}</AnimatePresence>
      <AnimatePresence initial={false}><motion.img key={sole} {...slide(-1)} src={soleSrc(sole)} alt="" className="absolute inset-0 size-full" /></AnimatePresence>
    </div>
  );
}
