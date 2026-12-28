import { S_SOLE, S_TOP, S_VIEWBOX } from "@/lib/s-mark";

/** The split S from the side of the shoe. */
export function SMark({ className = "", top = "currentColor", sole = "#c6ff00" }: { className?: string; top?: string; sole?: string }) {
  return (
    <svg viewBox={S_VIEWBOX} className={className} aria-hidden>
      <path d={S_TOP} fill={top} />
      <path d={S_SOLE} fill={sole} />
    </svg>
  );
}

/** Rows of the S, drifting slowly. Used behind the hero. */
export function SPattern() {
  return (
    <svg className="s-drift absolute -inset-x-[260px] -inset-y-[180px] h-[calc(100%+360px)] w-[calc(100%+520px)]" aria-hidden>
      <defs>
        <pattern id="s-tile" width="260" height="180" patternUnits="userSpaceOnUse">
          {[[70, 48], [200, 138]].map(([x, y]) => (
            <g key={x} transform={`translate(${x} ${y}) scale(.62)`}><path d={S_TOP} fill="#fff" fillOpacity=".07" /><path d={S_SOLE} fill="#fff" fillOpacity=".13" /></g>
          ))}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#s-tile)" />
    </svg>
  );
}
