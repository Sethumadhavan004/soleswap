"use client";

import { motion, useReducedMotion } from "motion/react";
import { useOrder } from "@/lib/order";
import { LAND, MAP, PLACES } from "@/lib/world";

const [hx, hy] = MAP.home;
const arc = (x: number, y: number) => { const d = Math.hypot(x - hx, y - hy); return `M${hx} ${hy}Q${(x + hx) / 2} ${Math.max(12, Math.min(y, hy) - d * 0.34)} ${x} ${y}`; };
const ROUTES = ["US", "GB", "AE", "SG", "JP", "AU", "ZA", "BR", "CA", "DE"].map((c) => PLACES.find((p) => p[0] === c)!);

/** Dots for land. Faint routes leave Chennai all the time; your own country gets the bright one. */
export function WorldMap() {
  const country = useOrder((s) => s.country), still = useReducedMotion();
  const [, name, x, y] = PLACES.find((p) => p[0] === country)!, home = country === "IN";
  return (
    <div className="relative" role="img" aria-label={home ? "World map. Orders leave from Chennai." : `World map with a route from Chennai to ${name}`}>
      <svg viewBox={`0 0 ${MAP.w} ${MAP.h}`} className="block w-full overflow-visible" fill="none" strokeLinecap="round" aria-hidden>
        <path d={LAND} stroke="#74747e" strokeWidth="4.6" />
        {ROUTES.map(([c, , a, b], i) => <path key={c} d={arc(a, b)} stroke="#9b5cff" strokeWidth="3.4" strokeDasharray="90 990" className="route" style={{ animationDelay: `${-i * 0.7}s` }} />)}
        {!home && <motion.path key={country} d={arc(x, y)} stroke="#c6ff00" strokeWidth="5" initial={still ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1, ease: [0.6, 0, 0.2, 1] }} />}
        <circle cx={hx} cy={hy} r="8" fill="#c6ff00" /><circle cx={hx} cy={hy} r="8" stroke="#c6ff00" strokeWidth="2" className="ping" />
        {!home && <motion.circle key={"d" + country} cx={x} cy={y} r="9" fill="#090909" stroke="#c6ff00" strokeWidth="5" initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: still ? 0 : 0.85 }} />}
      </svg>
      <motion.span key={country} aria-hidden initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: still || home ? 0 : 0.9 }}
        className="head absolute bg-lime px-2.5 py-1 text-[14px] whitespace-nowrap text-ink sm:text-lg" style={{ left: `${Math.min(90, Math.max(10, (home ? hx : x) / MAP.w * 100))}%`, top: `${(home ? hy : y) / MAP.h * 100}%`, x: "-50%", y: 14 }}>{name}</motion.span>
    </div>
  );
}
