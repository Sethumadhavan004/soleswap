"use client";

import { PRICE, rupees, soles, solesPrice } from "@/lib/content";
import { boxPrice, useOrder } from "@/lib/order";
import { goTo, useShoe } from "@/lib/store";
import { Another } from "../Another";
import { Price } from "../Price";
import { SwapHead } from "../SwapHead";
import { SwapLook } from "../SwapLook";

const SAVE = 2 * PRICE.oneSole - PRICE.twoSoles;

/** The shop window. Tap soles into the box and the price rolls along. */
export function Shop() {
  const sole = useShoe((s) => s.sole), o = useOrder(), n = o.extra.length;
  const deals = o.shoe
    ? [{ n: 0, name: "The pair", note: `Three colours built in, on the ${sole} sole`, price: rupees(PRICE.pair) },
       { n: 1, name: "Add one sole", note: "Six looks", price: `+ ${rupees(PRICE.oneSole)}` },
       { n: 2, name: "Two-sole combo", note: "All nine looks", save: true, price: `+ ${rupees(PRICE.twoSoles)}` }]
    : [{ n: 1, name: "One sole", note: "A left and a right", price: rupees(PRICE.oneSole) },
       { n: 2, name: "Two-sole combo", note: "Two pairs of soles", save: true, price: rupees(PRICE.twoSoles) },
       { n: 3, name: "All three soles", note: "The combo and one more", price: rupees(solesPrice(3)) }];

  return (
    <section id="shop" className="field overflow-hidden" aria-labelledby="shop-title">
      <div className="mx-auto grid max-w-[1680px] items-center gap-x-8 gap-y-8 py-14 land:min-h-[100svh] land:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] land:py-10 land:pr-[clamp(20px,4vw,56px)]">
        <div className="min-w-0">
          <div className="flex items-end justify-between gap-4 px-[clamp(20px,4vw,56px)]">
            <SwapHead id="shop-title" lines={["Build", "your box."]} />
            <Another small className="btn btn-look !size-14 flex-none !p-0" />
          </div>
          <SwapLook upper={o.shoe} className="mx-auto max-w-[130svh]" />
          <ul className="grid grid-cols-3 gap-[3px] px-[clamp(20px,4vw,56px)] land:pr-0">
            {soles.map((s) => {
              const on = o.shoe && s.id === sole, inBox = o.extra.includes(s.id), dark = on || inBox;
              const state = on ? "Included" : inBox ? "In the box" : `+ ${rupees(solesPrice(n + 1) - solesPrice(n))}`;
              return (
                <li key={s.id}>
                  <button type="button" aria-pressed={dark} disabled={on} onClick={() => o.toggle(s.id)} aria-label={`${s.name} sole, ${on ? "on the shoe, included" : state}`}
                    className={`group block w-full overflow-hidden px-2 pt-3 pb-3 transition-colors duration-300 disabled:cursor-default sm:px-4 ${dark ? "tile-on text-paper" : "bg-[#e4e4e8] text-ink hover:bg-paper"}`}>
                    <img src={`renders/alone-${s.id.toLowerCase()}.webp`} alt="" width={900} height={420} loading="lazy" className={`mx-auto h-auto w-full max-w-[230px] transition-transform duration-500 ${dark ? "-translate-y-1 -rotate-6 scale-105" : "group-hover:-translate-y-1"}`} />
                    <span className="mt-2 flex flex-col text-left xl:flex-row xl:items-baseline xl:justify-between"><span className="head text-[15px] sm:text-lg">{s.name}</span><span className={`text-[14px] font-semibold sm:text-base ${dark ? "text-lime" : ""}`}>{state}</span></span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="mx-[clamp(20px,4vw,56px)] bg-paper p-[clamp(18px,2.4vw,36px)] text-ink [--focus:#090909] land:mx-0">
          <div role="group" aria-label="What do you need?" className="grid grid-cols-2 bg-[#e4e4e8] p-1">
            {([[true, "Shoe and soles"], [false, "Just soles"]] as const).map(([v, label]) => (
              <button key={label} type="button" aria-pressed={o.shoe === v} onClick={() => o.setShoe(v)} className={`head min-h-11 text-[15px] transition-colors ${o.shoe === v ? "bg-ink text-paper" : "hover:bg-paper"}`}>{label}</button>
            ))}
          </div>
          <div role="radiogroup" aria-label="Offer" className="mt-3">
            {deals.map((d) => (
              <button key={d.name} type="button" role="radio" aria-checked={n === d.n} onClick={() => o.setCount(d.n)} className="flex w-full items-center gap-3 border-b-2 border-ink/15 py-2.5 text-left">
                <span className={`grid size-6 flex-none place-items-center rounded-full border-2 border-ink ${n === d.n ? "bg-ink" : ""}`} aria-hidden>{n === d.n && <i className="size-2.5 rounded-full bg-lime" />}</span>
                <span className="min-w-0 flex-1"><span className="head block text-lg">{d.name}</span><span className="block text-[14px] leading-snug text-black/70">{d.note}</span></span>
                {"save" in d && <span className="hand -rotate-6 bg-violet px-2 py-1 text-[15px] whitespace-nowrap sm:text-lg">save {SAVE}!</span>}
                <span className="head text-xl whitespace-nowrap">{d.price}</span>
              </button>
            ))}
          </div>
          <div aria-live="polite" className="mt-6 [--sole:#9b5cff] [--upper:#090909]"><Price cut value={boxPrice(o)} className="text-[clamp(3.4rem,min(7.4vw,16svh),7.2rem)]" /></div>
          <div className="mt-5 grid gap-2 xl:grid-cols-2">
            <button type="button" disabled={!boxPrice(o)} onClick={() => useOrder.setState({ open: true })} className="btn btn-lime min-h-[60px] hover:!bg-ink hover:!text-paper disabled:cursor-not-allowed disabled:bg-[#e4e4e8]">{boxPrice(o) ? "ORDER NOW" : "PICK A SOLE FIRST"}</button>
            <button type="button" onClick={() => { useOrder.setState({ way: "store" }); goTo("get"); }} className="btn btn-line min-h-[60px] hover:!bg-ink hover:!text-paper hover:!shadow-none">GET IT AT A STORE</button>
          </div>
          <button type="button" onClick={() => { useOrder.setState({ way: "ship" }); goTo("get"); }} className="mt-1 min-h-11 font-semibold underline underline-offset-4">Or ship it anywhere in the world</button>
        </div>
      </div>
    </section>
  );
}
