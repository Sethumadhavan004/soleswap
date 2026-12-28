"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { modes, soles } from "@/lib/content";
import { useShoe } from "@/lib/store";
import { Another } from "../Another";
import { Look, soleSrc, upperSrc } from "../Look";

/** Nine looks. The big picture is cut at the sole line: uppers slide one way, soles slide the other. */
export function Looks() {
  const { mode, sole, look } = useShoe(), still = useReducedMotion();
  const slide = (dir: 1 | -1) => ({ initial: still ? false as const : { x: `${dir * 105}%` }, animate: { x: 0 }, exit: still ? undefined : { x: `${dir * -105}%` }, transition: { duration: 0.62, ease: [0.7, 0, 0.2, 1] as const } });
  return (
    <section id="looks" className="field overflow-hidden" aria-labelledby="looks-title">
      <div className="mx-auto grid max-w-[1680px] items-center gap-y-6 pt-14 pb-10 lg:min-h-[100svh] lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:py-10">
        <div className="min-w-0">
          <h2 id="looks-title" className="display h2 px-[clamp(20px,4vw,56px)]">One upper.<br />Nine looks.</h2>
          <div className="relative aspect-[2/1] w-full overflow-hidden" role="img" aria-label={`Showing ${modes.find((m) => m.id === mode)!.name} on the ${sole} sole`}>
            <AnimatePresence initial={false}><motion.img key={mode} {...slide(1)} src={upperSrc(mode)} alt="" className="absolute inset-0 size-full" /></AnimatePresence>
            <AnimatePresence initial={false}><motion.img key={sole} {...slide(-1)} src={soleSrc(sole)} alt="" className="absolute inset-0 size-full" /></AnimatePresence>
          </div>
          <div className="px-[clamp(20px,4vw,56px)]"><Another className="btn btn-look gap-2.5" /></div>
        </div>
        <ul className="grid grid-cols-3 gap-[3px] px-[clamp(20px,4vw,56px)]">
          {soles.flatMap((s) => modes.map((m) => {
            const on = mode === m.id && sole === s.id;
            return (
              <li key={s.id + m.id}>
                <button type="button" aria-pressed={on} onClick={() => look({ mode: m.id, sole: s.id })} aria-label={`${m.name}, ${s.name} sole`}
                  className={`block w-full pt-[18%] pb-2 transition-colors duration-300 ${on ? "bg-[var(--look-ink)] text-[var(--look-field)]" : m.id === "white" ? "bg-[#6f6f78] text-paper hover:bg-[#5d5d66]" : "bg-[#e4e4e8] text-ink hover:bg-paper"}`}>
                  <Look mode={m.id} sole={s.id} className="w-full scale-110" />
                  <span className="mt-[8%] block text-[13px] font-semibold">{s.name}</span>
                </button>
              </li>
            );
          }))}
        </ul>
      </div>
    </section>
  );
}
