"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { nav, PRICE, rupees } from "@/lib/content";
import { Another } from "./Another";
import { Wordmark } from "./Wordmark";

export function Nav() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-ink text-paper">
      <div className="wrap flex h-16 items-center justify-between gap-6">
        <a href="#top" aria-label="SoleSwap, back to top" className="py-3"><Wordmark className="text-[26px]" /></a>
        <nav aria-label="Main" className="hidden items-center gap-5 text-[15px] whitespace-nowrap xl:gap-7 font-medium min-[1140px]:flex">
          {nav.map((n) => <a key={n.href} href={n.href} className="py-3 transition-colors hover:text-lime">{n.label}</a>)}
          <Another small className="-mx-3 grid size-11 place-items-center hover:text-lime" />
          <a href="#shop" className="btn btn-lime !min-h-11 !px-5 whitespace-nowrap">Order now {rupees(PRICE.pair)}</a>
        </nav>
        <div className="flex items-center min-[1140px]:hidden">
        <a href="#shop" aria-label={`Order now, ${rupees(PRICE.pair)}`} className="btn btn-lime mr-1 !min-h-11 !px-3.5">{rupees(PRICE.pair)}</a>
        <Another small className="hidden size-12 place-items-center sm:grid" />
        <button type="button" className="-mr-3 grid size-12 place-items-center" aria-expanded={open} aria-controls="menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          <span className="relative block h-4 w-7" aria-hidden>
            <i className={`absolute left-0 h-[3px] w-7 bg-current transition-all ${open ? "top-[7px] rotate-45" : "top-0"}`} />
            <i className={`absolute left-0 h-[3px] w-7 bg-lime transition-all ${open ? "top-[7px] -rotate-45" : "top-[13px]"}`} />
          </span>
        </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav id="menu" aria-label="Main" className="overflow-hidden bg-ink min-[1140px]:hidden" initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} transition={{ duration: 0.28 }}>
            <ul className="wrap pb-6">
              {[{ href: "#shop", label: `Order now, ${rupees(PRICE.pair)}` }, ...nav, { href: "#join", label: "Get early access" }].map((n) => (
                <li key={n.href} className="border-t border-white/15"><a href={n.href} onClick={() => setOpen(false)} className="head block py-3.5 text-xl">{n.label}</a></li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
