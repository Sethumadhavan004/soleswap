"use client";

import { Component, Suspense, lazy, useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { modes, parts, soles } from "@/lib/content";
import { LOOK } from "@/lib/options";
import { goTo, reducedMotion, useShoe } from "@/lib/store";
import { SCENES, STOP_APART, STOP_TOGETHER, TRACK } from "@/lib/timeline";
import { Another } from "./Another";
import { Look } from "./Look";
import { SPattern } from "./SMark";
import { LiveWordmark } from "./Wordmark";

// Loaded separately, so the words and the first picture appear before the 3D code has arrived.
const ShoeCanvas = lazy(() => import("./scene/ShoeCanvas"));

class Safe extends Component<{ children: ReactNode; onFail: () => void }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  componentDidCatch() { this.props.onFail(); }
  render() { return this.state.bad ? null : this.props.children; }
}
const hasWebGL = () => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; } };

/** The background. Each new look sweeps in behind the shoe along the slant of the S. */
function Field() {
  const { mode, stage, intro, beat } = useShoe(), still = useReducedMotion();
  const dark = stage === 1 || intro, colour = stage === 1 ? "tech" : intro ? "intro" : LOOK[mode].field;
  return (
    <div className="absolute inset-0 overflow-hidden bg-coal" aria-hidden>
      <AnimatePresence initial={false}>
        <motion.div key={colour + (stage === 1 ? "" : beat)} className="absolute inset-0" style={{ background: dark ? "radial-gradient(55% 62% at 66% 46%, #55555d 0%, #26262a 55%, #131315 100%)" : colour }}
          initial={still ? false : { clipPath: "polygon(-40% 0%, -40% 0%, -70% 100%, -70% 100%)" }} animate={{ clipPath: "polygon(-40% 0%, 140% 0%, 110% 100%, -70% 100%)" }}
          exit={{ opacity: 1, transition: { duration: 0.8 } }} transition={{ duration: 0.75, ease: [0.7, 0, 0.2, 1] }} />
      </AnimatePresence>
    </div>
  );
}

export function Stage() {
  const track = useRef<HTMLDivElement>(null), layer = useRef<HTMLDivElement>(null);
  const [gl, setGl] = useState<"wait" | "yes" | "no">("wait");
  const { mode, sole, stage, part, apart, intro, ready, progress, look, touch, zoomBy, turnBy } = useShoe();
  useEffect(() => setGl(hasWebGL() ? "yes" : "no"), []);

  const jump = (p: number) => window.scrollTo({ top: track.current!.offsetTop + p * layer.current!.clientHeight, behavior: reducedMotion() ? "auto" : "smooth" });
  const current = parts.find((p) => p.id === part)!, ink = intro ? "#ffffff" : LOOK[mode].ink;
  const poster = gl === "no" || !ready;

  return (
    <div ref={track} className="relative" style={{ height: `${(TRACK + 1) * 100}svh` }}>
      {SCENES.map((s) => <div key={s.id} id={s.id} className="absolute" style={{ top: `${s.stop * 100}svh` }} />)}

      <div className="pin sticky top-0 h-[100svh] overflow-hidden">
        <Field />
        <div className={`absolute inset-0 transition-opacity duration-300 ${stage === 0 ? "" : "opacity-0"}`} aria-hidden>
          <SPattern />
          <div className="absolute inset-x-0 top-[calc(64px+3.5svh)] hidden justify-center land:flex"><LiveWordmark text="SOLESWAP" className="text-[min(13.7vw,46svh)]" /></div>
          <div className="absolute inset-x-5 top-[calc(64px+3svh)] land:hidden">
            <LiveWordmark text="SOLE" className="text-[min(25.6vw,19svh)]" /><LiveWordmark text="SWAP" className="mt-[1vw] text-[min(24vw,17.800svh)]" />
          </div>
        </div>

        {/* The live 3D shoe. It places itself inside the [data-slot] box of the scene that is showing. */}
        {gl === "yes" && <div className="absolute inset-0"><Safe onFail={() => setGl("no")}><Suspense fallback={null}><ShoeCanvas track={track} layer={layer} /></Suspense></Safe></div>}
        <div ref={layer} className="pointer-events-none absolute inset-0 z-10" />

        <div className="pointer-events-none absolute inset-0 z-20 [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
          {/* SECTION 1: OPENING */}
          <section className="scene" data-on={stage === 0} inert={stage !== 0} aria-labelledby="hero-title" style={{ color: ink, ...(intro ? { "--look-ink": "#c6ff00", "--look-field": "#090909" } : {}) } as React.CSSProperties}>
            <div className="wrap grid h-full grid-rows-[1fr_auto] pt-[26svh] pb-5 land:pt-[min(8vw,15svh)] land:pb-[4svh]">
              <div data-slot="0" className="relative min-h-0">
                {poster && <Look mode={mode} sole={sole} eager className="top-1/2 mx-auto w-[min(100%,130svh)] -translate-y-1/2" />}
              </div>
              <div>
                <div className="grid gap-x-6 gap-y-3 land:flex land:items-end land:justify-between">
                  <div>
                    <h1 id="hero-title" className="display text-[clamp(1.5rem,min(3.6vw,7.5svh),3.6rem)] whitespace-nowrap max-land:text-[clamp(1.7rem,7vw,3rem)]">YOUR SHOES.<br />YOUR RULES.</h1>
                    <p className="mt-2 text-lg leading-snug short:hidden land:max-xl:hidden">One innovative pair. Multiple ways to express yourself.</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 land:flex land:flex-none">
                  <Another className="btn btn-look col-span-2 gap-2.5 max-xl:!px-4" />
                  <a href="#looks" onClick={(e) => { e.preventDefault(); goTo("looks"); }} className="btn btn-line !px-3 land:max-xl:hidden xl:!px-5">EXPLORE THE SHOE</a>
                  <button type="button" onClick={() => jump(STOP_APART)} className="btn btn-line !px-3 xl:!px-5">DISCOVER THE TECHNOLOGY</button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 2: THE TEARDOWN, driven by scrolling */}
          <section className="scene" data-on={stage === 1} inert={stage !== 1} aria-labelledby="tech-title">
            <div className="wrap grid h-full grid-rows-[auto_1fr_auto] gap-3 pt-4 pb-4 land:grid-cols-[minmax(230px,34%)_1fr] land:grid-rows-[1fr_auto] land:gap-x-10 land:py-[4svh]">
              <div className="land:self-center">
                <h2 id="tech-title" className="display text-[clamp(1.5rem,min(4.4vw,9svh),3.8rem)]">It comes apart.</h2>
                <ul className="mt-[2.5svh] hidden land:block">
                  {parts.map((p) => (
                    <li key={p.id} className="border-t border-white/20">
                      <button type="button" aria-pressed={part === p.id} onClick={() => { useShoe.setState({ part: p.id }); touch(); }} className={`head w-full py-[1.3svh] text-left text-lg transition-colors hover:text-lime short:text-base ${part === p.id ? "text-lime" : ""}`}>{p.name}</button>
                      {part === p.id && <p className="-mt-1 pb-[1.4svh] text-[15px] leading-snug text-white/85 short:hidden">{p.text}</p>}
                    </li>
                  ))}
                </ul>
                <p className="mt-1.5 min-h-[4.2em] text-[15px] leading-snug land:hidden"><strong className="head text-lime">{current.name}. </strong>{current.text}</p>
              </div>
              <div data-slot="1" className="min-h-0 land:row-span-1" />
              <div className="land:col-span-2">
                <div className="grid grid-cols-[1fr_auto] items-center justify-between gap-2 land:grid-cols-[auto_minmax(0,420px)_auto] land:max-[860px]:grid-cols-[auto_1fr]">
                  <button type="button" onClick={() => jump(apart ? STOP_TOGETHER : STOP_APART)} className="btn btn-lime col-span-2 !min-h-[60px] !px-4 land:col-span-1">{apart ? "REASSEMBLE SHOE" : "EXPLORE THE TECHNOLOGY"}</button>
                  <div role="group" aria-label="Swap the sole" className="col-span-2 grid grid-cols-3 gap-2 land:col-span-1">
                    {soles.map((s) => (
                      <button key={s.id} type="button" aria-pressed={sole === s.id} title={s.text} onClick={() => { look({ sole: s.id }); useShoe.setState({ part: "sole" }); }}
                        className={`grid min-h-[60px] grid-cols-1 place-items-center gap-0.5 px-3 py-1.5 text-[14px] font-semibold transition-colors xl:grid-cols-[56px_auto] xl:gap-2 ${sole === s.id ? "bg-paper text-ink" : "bg-[#2a2a2c] hover:bg-[#3b3b3e]"}`}>
                        <img src={`renders/alone-${s.id.toLowerCase()}.webp`} alt="" className="h-7 w-auto" />{s.name}
                      </button>
                    ))}
                  </div>
                  <div className="col-span-2 flex justify-center gap-1.5 land:col-span-1 land:max-[860px]:hidden">
                    {([["Turn left", () => turnBy(-0.7), "M15 5l-7 7 7 7"], ["Turn right", () => turnBy(0.7), "M9 5l7 7-7 7"], ["Zoom in", () => zoomBy(0.2), "M12 5v14M5 12h14"], ["Zoom out", () => zoomBy(-0.2), "M5 12h14"]] as const).map(([label, act, d]) => (
                      <button key={label} type="button" aria-label={label} title={label} onClick={act} className="grid size-11 place-items-center bg-[#2a2a2c] hover:bg-paper hover:text-ink land:h-[60px]">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden><path d={d} /></svg>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 3: COLOUR STUDIO */}
          <section className="scene" data-on={stage === 2} inert={stage !== 2} aria-labelledby="colour-title" style={{ color: ink, "--focus": ink } as React.CSSProperties}>
            <div className="wrap grid h-full grid-rows-[auto_1fr_auto] gap-2 pt-[3svh] pb-5 text-center land:pb-[4svh]">
              <h2 id="colour-title" className="display text-[clamp(1.6rem,min(5.4vw,9svh),4.6rem)] land:whitespace-nowrap land:text-[clamp(1.4rem,min(4.3vw,10svh),4.6rem)]">THREE COLOURS. YOUR CHOICE.</h2>
              <div data-slot="2" className="min-h-0" />
              <div className="mx-auto grid w-full max-w-[900px] gap-2 land:grid-cols-[1fr_auto]">
                <div role="radiogroup" aria-label="Colour mode" className="grid grid-cols-3 gap-2">
                  {modes.map((m) => (
                    <button key={m.id} type="button" role="radio" aria-checked={mode === m.id} onClick={() => look({ mode: m.id })}
                      className={`head min-h-[60px] px-2 text-[14px] md:text-base ${m.id === "black" ? "text-paper" : "text-ink"} ${mode === m.id ? "ring-4 ring-current ring-offset-4 ring-offset-transparent ring-inset" : ""} ${mode === "beige" && m.id === "black" ? "outline-1 outline-white/50" : ""}`} style={{ background: m.swatch }}>
                      {m.name.toUpperCase()}
                    </button>
                  ))}
                </div>
                <Another className="btn btn-look min-h-[60px] gap-2.5" />
              </div>
            </div>
          </section>
        </div>

        {poster && (
          <p role="status" className="absolute bottom-2 left-1/2 z-30 -translate-x-1/2 bg-ink px-3 py-1.5 text-sm whitespace-nowrap text-paper" data-loading>
            {gl === "no" ? "3D needs WebGL, which is off in this browser. Showing pictures instead." : `Loading the 3D shoe${progress > 0 ? `, ${Math.round(progress)}%` : ""}`}
          </p>
        )}
      </div>
    </div>
  );
}
