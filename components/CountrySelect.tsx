"use client";

import { useOrder } from "@/lib/order";
import { PLACES } from "@/lib/world";

export function CountrySelect({ id, className = "" }: { id: string; className?: string }) {
  const country = useOrder((s) => s.country);
  return (
    <div>
      <label htmlFor={id} className="block font-semibold">Country or region</label>
      <div className="relative mt-2">
        <select id={id} value={country} onChange={(e) => useOrder.setState({ country: e.target.value, way: "ship" })} className={`head min-h-[60px] w-full cursor-pointer appearance-none truncate rounded-none pr-12 pl-4 text-lg ${className}`}>
          {PLACES.map(([c, name]) => <option key={c} value={c}>{name}</option>)}
        </select>
        <svg viewBox="0 0 24 24" width="22" height="22" className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden><path d="M4 8.500l8 8 8-8" /></svg>
      </div>
    </div>
  );
}
