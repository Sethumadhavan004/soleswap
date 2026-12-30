"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { modes, rupees, sizes, stores, type StoreId } from "@/lib/content";
import { boxPrice, lines, placeName, shipPrice, storeOf, useOrder } from "@/lib/order";
import { useShoe } from "@/lib/store";
import { CountrySelect } from "./CountrySelect";
import { Look } from "./Look";
import { Price } from "./Price";

/** The order, on a sheet that slides in from the side. DEMO: nothing is charged, sent or saved. */
export function OrderSheet() {
  const box = useRef<HTMLDialogElement>(null), sizeRow = useRef<HTMLFieldSetElement>(null), still = useReducedMotion();
  const { mode, sole } = useShoe(), o = useOrder(), total = boxPrice(o) + shipPrice(o);
  const [error, setError] = useState(false), [done, setDone] = useState(false);

  useEffect(() => {
    const d = box.current!;
    if (o.open && !d.open) { setDone(false); setError(false); d.showModal(); d.scrollTop = 0; }
    if (!o.open && d.open) d.close();
  }, [o.open]);
  const close = () => useOrder.setState({ open: false });

  const place = () => {
    if (!o.size) { setError(true); sizeRow.current!.scrollIntoView({ block: "center" }); sizeRow.current!.querySelector("input")!.focus(); return; }
    // DEMO: there is no server and no payment. To make it real, send the order to a shop service here.
    setDone(true); box.current!.scrollTop = 0;
  };

  return (
    <dialog ref={box} onClose={close} onClick={(e) => e.target === box.current && close()} aria-labelledby="order-title" className="sheet bg-paper text-ink [--focus:#090909]">
      <div className="flex min-h-full flex-col">
        <div className="field relative px-6 pt-4 pb-5">
          <div className="flex items-center justify-between">
            <h2 id="order-title" className="hand text-3xl">{done ? "Demo order placed." : "Your order"}</h2>
            <button type="button" aria-label="Close" onClick={close} className="-mr-3 grid size-12 place-items-center"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="3.2" aria-hidden><path d="M5 5l14 14M19 5L5 19" /></svg></button>
          </div>
          <motion.div key={String(done)} className="flex items-center justify-center gap-2" initial={still || !done ? false : { y: -60, rotate: -14 }} animate={{ y: 0, rotate: 0 }} transition={{ type: "spring", stiffness: 260, damping: 13 }}>
            {o.shoe && <Look mode={mode} sole={sole} className="w-[56%] flex-none" />}
            {o.extra.length > 0 && <div className={`flex flex-1 gap-1 ${o.shoe ? "flex-col" : "justify-center"}`}>{o.extra.map((s) => <img key={s} src={`renders/alone-${s.toLowerCase()}.webp`} alt={`${s} sole`} className={o.shoe ? "mx-auto w-[78%]" : "w-[32%]"} />)}</div>}
          </motion.div>
        </div>

        {done ? (
          <div className="flex flex-1 flex-col p-6" role="status">
            <Price value={total} className="text-6xl" />
            <p className="mt-5 text-lg leading-snug font-medium">{o.shoe && <>{modes.find((m) => m.id === mode)!.name}, {sole} sole. </>}{o.extra.length > 0 && <>{o.shoe ? "Extra: " : ""}{o.extra.join(", ")}. </>}UK {o.size}.</p>
            <p className="mt-1 text-lg leading-snug font-medium">{o.way === "store" ? `Pick up at ${storeOf(o.store).name}, ${storeOf(o.store).street}.` : `Shipping to ${placeName(o.country)}.`}</p>
            <p className="mt-5 border-t-2 border-ink/15 pt-5">SoleSwap is a concept for a college project. Nothing was charged, saved or sent.</p>
            <button type="button" onClick={close} className="btn btn-ink mt-6 min-h-[60px]">KEEP LOOKING</button>
          </div>
        ) : (
          <div className="flex flex-1 flex-col gap-4 p-6 pt-5">
            <fieldset ref={sizeRow}>
              <legend className="font-semibold">Size, UK</legend>
              <div className="mt-2 grid grid-cols-7 gap-1">
                {sizes.map((n) => (
                  <label key={n} className={`head grid min-h-12 cursor-pointer place-items-center text-lg has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink ${o.size === n ? "bg-ink text-lime" : "bg-[#e4e4e8] hover:bg-[#d3d3d9]"}`}>
                    <input type="radio" name="size" className="sr-only" checked={o.size === n} onChange={() => { useOrder.setState({ size: n }); setError(false); }} />{n}
                  </label>
                ))}
              </div>
              {error && <p role="alert" className="mt-2 font-semibold">Pick a size first.</p>}
            </fieldset>

            <div>
              <div role="group" aria-label="How do you want to get it?" className="mb-3 grid grid-cols-2 bg-[#e4e4e8] p-1">
                {([["store", "Pick up"], ["ship", "Ship it"]] as const).map(([v, label]) => <button key={v} type="button" aria-pressed={o.way === v} onClick={() => useOrder.setState({ way: v })} className={`head min-h-11 text-[15px] ${o.way === v ? "bg-ink text-paper" : "hover:bg-paper"}`}>{label}</button>)}
              </div>
              {o.way === "store" ? (
                <div>
                  <label htmlFor="order-store" className="block font-semibold">Store</label>
                  <div className="relative mt-2">
                    <select id="order-store" value={o.store} onChange={(e) => useOrder.setState({ store: e.target.value as StoreId })} className="head min-h-[60px] w-full cursor-pointer appearance-none rounded-none bg-[#e4e4e8] pr-12 pl-4 text-lg">{stores.map((s) => <option key={s.id} value={s.id}>{s.name}{s.head ? " (head store)" : ""}</option>)}</select>
                    <svg viewBox="0 0 24 24" width="22" height="22" className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden><path d="M4 8.500l8 8 8-8" /></svg>
                  </div>
                  <p className="mt-2 text-[15px]">{storeOf(o.store).near && <strong className="block font-semibold">{storeOf(o.store).near}</strong>}{storeOf(o.store).street}, {storeOf(o.store).city}</p>
                </div>
              ) : <CountrySelect id="order-country" className="bg-[#e4e4e8]" />}
            </div>

            <dl className="mt-auto">
                {lines(o, sole).map(([k, v, p]) => (
                  <div key={k} className="flex items-baseline justify-between gap-4 border-t-2 border-ink/15 py-2.5"><dt><span className="head">{k}</span><span className="block text-[14px] leading-snug text-black/70">{v}</span></dt><dd className="head whitespace-nowrap">{p ? rupees(p) : "Free"}</dd></div>
                ))}
            </dl>
            <div className="sticky bottom-0 -mx-6 [@media(max-height:720px)]:static -mt-6 -mb-6 bg-paper px-6 pb-4">
              <div className="flex items-end justify-between gap-4 border-t-[6px] border-ink pt-3" aria-live="polite"><span className="head text-lg">Total</span><Price value={total} className="text-5xl" /></div>
              <button type="button" onClick={place} className="btn btn-lime mt-3 min-h-[60px] w-full !text-lg hover:!bg-ink hover:!text-paper">PLACE DEMO ORDER</button>
              <p className="mt-2 text-center text-[14px] text-black/70">Demo: no payment is taken.</p>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
