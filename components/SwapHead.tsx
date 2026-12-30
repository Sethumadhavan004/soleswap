"use client";

import { motion, useReducedMotion } from "motion/react";
import { useShoe } from "@/lib/store";

/**
 * A headline that swaps its typeface when the shoe swaps its sole.
 * Court is wide and flat, Runner is narrow and leaning, Trail is a rough marker.
 * WHY: the product idea is "same shoe, different sole". Here it is "same words, different type".
 * The box keeps one height for all three, so nothing below it moves.
 */
export function SwapHead({ id, lines, className = "" }: { id: string; lines: string[]; className?: string }) {
  const sole = useShoe((s) => s.sole), still = useReducedMotion();
  return (
    <h2 id={id} className={`h2 swap-head ${className}`} style={{ height: `${lines.length * 1.04}em` }}>
      {lines.map((l, i) => (
        <span key={l} className="block h-[1.04em]">
          <motion.span key={sole} className={`swap-line t-${sole.toLowerCase()}`} initial={still ? false : { x: i % 2 ? 90 : -90, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.5, ease: [0.2, 0.9, 0.3, 1] }}>{l} </motion.span>
        </span>
      ))}
    </h2>
  );
}
