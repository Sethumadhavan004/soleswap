"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PRICE, rupees, stores } from "@/lib/content";
import { placeName, shipDays, useOrder } from "@/lib/order";
import { CountrySelect } from "../CountrySelect";
import { WorldMap } from "../WorldMap";

const mapUrl = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

/** Two ways to get the shoe: walk into a store, or have it sent to any country. */
export function Get() {
  const { way, store, country } = useOrder(), still = useReducedMotion(), home = country === "IN";
  const cost = home ? PRICE.shipIndia : PRICE.shipWorld;
  return (
    <section id="get" className="overflow-hidden bg-ink" aria-labelledby="get-title">
      <div className="mx-auto grid w-full max-w-[1680px] items-end px-[clamp(20px,4vw,56px)] gap-x-8 gap-y-6 pt-16 pb-8 md:pt-20 land:grid-cols-[1fr_auto]">
        <h2 id="get-title" className="hand h2">{way === "store" ? "Walk in." : "Ship anywhere."}</h2>
        <div role="group" aria-label="How do you want to get it?" className="grid grid-cols-2 gap-1 land:w-[420px]">
          {([["store", "3 stores"], ["ship", "Worldwide"]] as const).map(([v, label]) => (
            <button key={v} type="button" aria-pressed={way === v} onClick={() => useOrder.setState({ way: v })} className={`head min-h-[60px] text-lg transition-colors ${way === v ? "bg-lime text-ink" : "bg-[#2a2a2c] hover:bg-[#3b3b3e]"}`}>{label}</button>
          ))}
        </div>
      </div>

      {way === "store" ? (
        <div className="grid land:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div className="relative aspect-[10/7] overflow-hidden bg-coal land:order-2 land:aspect-auto land:min-h-[min(78svh,760px)]">
            <AnimatePresence initial={false}>
              <motion.img key={store} src={`renders/store-${store}.webp`} alt={`Inside the ${stores.find((s) => s.id === store)!.name} concept store: a SoleSwap shoe on a round stand, with soles on the wall`} className="absolute inset-0 size-full object-cover"
                initial={still ? false : { clipPath: "polygon(-40% 0%, -40% 0%, -70% 100%, -70% 100%)" }} animate={{ clipPath: "polygon(-40% 0%, 140% 0%, 110% 100%, -70% 100%)" }} exit={{ opacity: 1, transition: { duration: 0.8 } }} transition={{ duration: 0.75, ease: [0.7, 0, 0.2, 1] }} />
            </AnimatePresence>
          </div>
          <ul className="flex flex-col justify-center px-[clamp(20px,4vw,56px)] py-6 land:pr-8">
            {stores.map((s) => {
              const on = s.id === store;
              return (
                <li key={s.id} className="border-t-2 border-white/20 first:border-0">
                  <h3>
                    <button type="button" aria-expanded={on} aria-controls={`store-${s.id}`} onClick={() => useOrder.setState({ store: s.id })} className={`speed flex w-full items-center justify-between gap-3 py-4 text-left text-[clamp(2.7rem,5.2vw,4.9rem)] transition-colors ${on ? "text-lime" : "hover:text-lime"}`}>
                      <span className="flex flex-wrap items-center gap-x-4 gap-y-2">{s.name}{s.head && <span className="hand -rotate-3 bg-violet px-2.5 py-1 text-lg tracking-normal text-ink normal-case not-italic">Head store</span>}</span><svg viewBox="0 0 24 24" width="26" height="26" className={`flex-none transition-transform duration-300 ${on ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="3.4" aria-hidden><path d="M4 8.500l8 8 8-8" /></svg>
                    </button>
                  </h3>
                  <motion.div id={`store-${s.id}`} inert={!on} initial={false} animate={{ height: on ? "auto" : 0 }} transition={{ duration: still ? 0 : 0.4, ease: [0.7, 0, 0.2, 1] }} className="overflow-hidden">
                    <address className="text-lg leading-snug not-italic">{s.near && <strong className="block font-semibold">{s.near}</strong>}{s.street}<br />{s.city}</address>
                    <p className="mt-1 text-white/75">{s.hours}</p>
                    <div className="flex flex-wrap gap-2 pt-4 pb-6">
                      <button type="button" onClick={() => useOrder.setState({ way: "store", open: true })} className="btn btn-lime">PICK UP HERE</button>
                      <a href={mapUrl(s.near ? `${s.near.replace("Near ", "")}, ${s.city}` : `${s.street}, ${s.city}`)} target="_blank" rel="noopener noreferrer" className="btn btn-line">SEE THE AREA ON A MAP</a>
                    </div>
                  </motion.div>
                </li>
              );
            })}
            <li className="border-t-2 border-white/20 pt-4 text-[15px] text-white/70">Concept stores with sample addresses.</li>
          </ul>
        </div>
      ) : (
        <div className="mx-auto grid w-full max-w-[1680px] items-center gap-x-6 gap-y-8 px-[clamp(20px,4vw,56px)] pb-20 land:min-h-[min(78svh,760px)] land:grid-cols-[minmax(0,3fr)_minmax(0,9fr)] land:pb-10">
          <div className="land:order-2"><WorldMap /></div>
          <div>
            <CountrySelect id="ship-country" className="bg-[#2a2a2c] text-paper" />
            <p className="display mt-6 text-[clamp(2.2rem,4.6vw,4rem)] text-lime" aria-live="polite">{cost ? rupees(cost) : "Free"}</p>
            <p className="mt-2 text-lg leading-snug">{home ? "Anywhere in India" : `To ${placeName(country)}`}, in {shipDays(country)}.</p>
            {!home && <p className="mt-1 text-[15px] text-white/70">Local import tax is not included.</p>}
            <button type="button" onClick={() => useOrder.setState({ way: "ship", open: true })} className="btn btn-lime mt-6 min-h-[60px]">SHIP IT TO ME</button>
          </div>
        </div>
      )}
    </section>
  );
}
