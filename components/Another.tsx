"use client";

import { useShoe } from "@/lib/store";

/** The "Try another style" button. It appears in several places and always does the same thing. */
export function Another({ className = "", small = false }: { className?: string; small?: boolean }) {
  const another = useShoe((s) => s.another);
  return (
    <button type="button" onClick={() => another()} aria-label="Try another style" className={`shuffle ${className}`}>
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden><path d="M4 9.5C5.2 6.3 8.2 4.5 12 4.5c3 0 5.4 1.3 6.9 3.4M19.5 3.5v5h-5M20 14.5c-1.2 3.2-4.2 5-8 5-3 0-5.4-1.3-6.9-3.4M4.500 20.500v-5h5" /></svg>
      {!small && <span>TRY ANOTHER STYLE</span>}
    </button>
  );
}
