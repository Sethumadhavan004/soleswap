"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { brand, nav, PRICE, rupees } from "@/lib/content";
import { useShoe } from "@/lib/store";
import { Another } from "../Another";
import { Look } from "../Look";
import { SMark } from "../SMark";
import { Wordmark } from "../Wordmark";

const DRAFT = "soleswap-email-draft";
const socials = ["Instagram", "YouTube", "LinkedIn"];

export function Join() {
  const { mode, sole } = useShoe();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const [note, setNote] = useState("");

  // Keep a half-typed address if the page reloads.
  useEffect(() => { try { setEmail(sessionStorage.getItem(DRAFT) ?? ""); } catch {} }, []);
  const type = (v: string) => { setEmail(v); setError(""); try { sessionStorage.setItem(DRAFT, v); } catch {} };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const v = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { setError("Enter a full email address, like name@college.edu."); return; }
    // DEMO: there is no server yet, so nothing is sent or saved. To make it real,
    // send `v` to your backend or a form service here, then call setDone.
    setDone(v); setEmail(""); try { sessionStorage.removeItem(DRAFT); } catch {}
  };

  return (
    <section id="join" className="band field" aria-labelledby="join-title">
      <div className="wrap grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div>
          <h2 id="join-title" className="speed h2 max-w-[11ch]">Ready to switch your style?</h2>
          <p className="mt-6 text-xl">Be part of the next generation of footwear.</p>
          <Look mode={mode} sole={sole} className="mt-8 w-full max-w-[640px]" />
          <div className="mt-4 flex flex-wrap gap-2"><a href="#shop" className="btn btn-look">ORDER NOW {rupees(PRICE.pair)}</a><Another className="btn btn-line gap-2.5" /></div>
        </div>
        <div>
          <h3 className="head text-2xl">Join the SoleSwap community</h3>
          <p className="mt-1">Hear about new soles and colours first.</p>
          <div className="mt-4 min-h-[190px]">
            <AnimatePresence mode="wait" initial={false}>
              {done ? (
                <motion.div key="done" role="status" className="bg-ink p-6 text-paper" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <p className="head text-xl text-lime">The form works. This is a demo.</p>
                  <p className="mt-2"><span className="break-all">{done}</span> was not sent or saved, because SoleSwap is a concept and has no server yet.</p>
                  <button type="button" className="mt-3 min-h-11 font-semibold underline underline-offset-4" onClick={() => setDone("")}>Try another email</button>
                </motion.div>
              ) : (
                <motion.form key="form" noValidate onSubmit={submit} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                  <label htmlFor="email" className="block font-semibold">Email address</label>
                  <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_auto]">
                    <input id="email" name="email" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => type(e.target.value)} aria-invalid={!!error} aria-describedby="email-help"
                      className="min-h-[56px] w-full bg-paper px-4 text-lg text-ink ring-2 ring-ink ring-inset" />
                    <button type="submit" className="btn btn-look min-h-[56px]">Get early access</button>
                  </div>
                  <p id="email-help" role={error ? "alert" : undefined} className={`mt-2 ${error ? "font-semibold" : ""}`}>{error || "Demo form: your address is not sent or saved."}</p>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
          <div className="mt-6 border-t-2 border-current pt-5">
            <p>Contact: <a className="font-semibold underline underline-offset-4" href={`mailto:${brand.email}`}>{brand.email}</a> (sample address)</p>
            <div className="mt-3 flex flex-wrap gap-x-6">
              {socials.map((s) => <button key={s} type="button" className="min-h-11 font-semibold underline underline-offset-4" onClick={() => setNote(`The SoleSwap ${s} account is not live yet. This is a concept brand.`)}>{s}</button>)}
            </div>
            <p role="status" className="min-h-[1.6em] text-[15px]">{note}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="overflow-hidden bg-ink pt-14 text-paper">
      <div className="wrap grid gap-10 pb-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <SMark className="mb-6 w-28" />
          <p className="craft text-4xl">{brand.tagline}</p>
          <p className="mt-3 max-w-[40ch] text-white/75">SoleSwap designs, develops, makes and markets footwear that you can change.</p>
        </div>
        <nav aria-label="Footer">
          <ul className="text-white/85">{nav.map((n) => <li key={n.href}><a href={n.href} className="inline-block py-1.5 hover:text-lime">{n.label}</a></li>)}</ul>
        </nav>
        <p className="text-[15px] text-white/75">SoleSwap is an imaginary company created for a college project. The shoe is a concept model. Its prices, stores and orders are a demo.</p>
      </div>
      <div className="flex justify-center"><Wordmark className="text-[13.4vw]" /></div>
    </footer>
  );
}
