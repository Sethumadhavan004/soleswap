"use client";

import { week } from "@/lib/content";
import { LOOK } from "@/lib/options";
import { useShoe } from "@/lib/store";
import { Look } from "../Look";

/** One pair through seven days. Pick a day and the whole site changes to that look. */
export function Week() {
  const { mode, sole, look } = useShoe();
  return (
    <section id="week" className="bg-ink pt-16 md:pt-24" aria-labelledby="week-title">
      <h2 id="week-title" className="speed h2 wrap">One pair. All week.</h2>
      <ul className="mt-10 flex snap-x snap-mandatory overflow-x-auto xl:grid xl:grid-cols-7 xl:overflow-visible">
        {week.map((d) => {
          const c = LOOK[d.mode], on = mode === d.mode && sole === d.sole, dark = d.mode === "beige";
          return (
            <li key={d.day} className="w-[62vw] flex-none snap-center sm:w-[34vw] md:w-[27vw] xl:w-auto">
              <button type="button" aria-pressed={on} onClick={() => look({ mode: d.mode, sole: d.sole })} className="flex h-[min(56svh,440px)] w-full flex-col justify-between overflow-hidden p-4 text-left focus-visible:-outline-offset-8" style={{ background: dark ? "#3a322a" : c.field, color: dark ? "#fff" : c.ink }}>
                <span><span className="speed block text-[clamp(4.2rem,6.4vw,6.4rem)]">{d.day}</span><span className="hand mt-1 block text-lg">{d.plan}</span></span>
                <Look mode={d.mode} sole={d.sole} className={`-ml-[42%] w-[205%] flex-none transition-transform duration-500 ${on ? "-rotate-[24deg] scale-110" : "-rotate-[14deg]"}`} />
                <span className="text-[15px] font-semibold">{on ? "On your shoe now" : "Put it on the shoe"}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
