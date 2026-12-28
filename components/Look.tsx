import type { ColourMode, SoleId } from "@/lib/options";
import { modes } from "@/lib/content";

export const upperSrc = (m: ColourMode) => `renders/upper-${m}.webp`;
export const soleSrc = (s: SoleId) => `renders/sole-${s.toLowerCase()}.webp`;

/** One look, made of two photographs that fit together: an upper and a sole. */
export function Look({ mode, sole, className = "", eager = false }: { mode: ColourMode; sole: SoleId; className?: string; eager?: boolean }) {
  const name = modes.find((m) => m.id === mode)!.name.toLowerCase();
  return (
    <span className={`relative block aspect-[2/1] ${className}`} role="img" aria-label={`SoleSwap in ${name} on the ${sole} sole`}>
      <img src={upperSrc(mode)} alt="" loading={eager ? "eager" : "lazy"} className="absolute inset-0 size-full" />
      <img src={soleSrc(sole)} alt="" loading={eager ? "eager" : "lazy"} className="absolute inset-0 size-full" />
    </span>
  );
}
