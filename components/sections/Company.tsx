"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { company } from "@/lib/content";
import { reducedMotion } from "@/lib/store";

export function Company() {
  const intro = useRef<HTMLParagraphElement>(null);

  // The introduction lights up word by word, at the speed you scroll.
  useEffect(() => {
    if (reducedMotion() || !intro.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const t = gsap.fromTo(intro.current.children, { color: "#8f8f94" }, {
      color: "#ffffff", stagger: 0.05, ease: "none",
      scrollTrigger: { trigger: intro.current, start: "top 82%", end: "bottom 45%", scrub: 0.4 },
    });
    return () => { t.scrollTrigger?.kill(); t.kill(); };
  }, []);

  return (
    <section id="company" className="band bg-coal" aria-labelledby="company-title">
      <div className="wrap">
        <h2 id="company-title" className="display h2 max-w-[16ch]">WE ARE REIMAGINING FOOTWEAR.</h2>
        <p ref={intro} className="head mt-10 max-w-[38ch] text-[clamp(1.35rem,2.9vw,2.4rem)] !leading-[1.22]">
          {company.intro.split(" ").map((w, i) => <span key={i}>{w} </span>)}
        </p>

        <div className="mt-16 grid md:mt-24 md:grid-cols-2">
          <div className="bg-violet p-[clamp(24px,4vw,56px)] text-ink">
            <h3 className="display text-[clamp(1.8rem,4vw,3.25rem)]">Vision</h3>
            <p className="mt-5 max-w-[42ch] text-lg font-medium">{company.vision}</p>
          </div>
          <div className="bg-paper p-[clamp(24px,4vw,56px)] text-ink">
            <h3 className="display text-[clamp(1.8rem,4vw,3.25rem)]">Mission</h3>
            <p className="mt-5 max-w-[42ch] text-lg font-medium">{company.mission}</p>
          </div>
        </div>

        <div className="mt-16 grid gap-x-16 gap-y-14 md:mt-24 lg:grid-cols-2">
          <div>
            <h3 className="display text-[clamp(1.5rem,3vw,2.5rem)]">Objectives</h3>
            <ul className="mt-6">
              {company.objectives.map((o) => <li key={o} className="border-t border-white/25 py-3.5 text-lg leading-snug">{o}</li>)}
            </ul>
          </div>
          <div>
            <h3 className="display text-[clamp(1.5rem,3vw,2.5rem)]">Core values</h3>
            <dl className="mt-6">
              {company.values.map((v) => (
                <div key={v.name} className="grid gap-x-6 border-t border-white/25 py-3.5 sm:grid-cols-[210px_1fr]">
                  <dt className="head text-lg text-lime">{v.name}</dt><dd className="leading-snug text-white/85 sm:pt-0.5">{v.text}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h3 className="head text-xl">What we do</h3>
            <p className="mt-2 max-w-[48ch] text-white/85">{company.business}</p>
          </div>
          <div>
            <h3 className="head text-xl">Who we design for</h3>
            <p className="mt-2 max-w-[52ch] text-white/85">{company.customers}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
