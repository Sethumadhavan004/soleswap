import { rupees } from "@/lib/content";

/** A price whose digits roll to the new value. `cut` gives it a sole, like the wordmark. */
export function Price({ value, cut = false, className = "" }: { value: number; cut?: boolean; className?: string }) {
  const text = rupees(value);
  const row = [...text].map((c, i) => {
    const key = text.length - i; // counted from the right, so the last digit stays the last digit
    return /\d/.test(c) ? (
      <span key={key} className="roll"><span style={{ transform: `translateY(${-Number(c) * 10}%)` }}>{"0123456789".split("").map((d) => <i key={d}>{d}</i>)}</span></span>
    ) : <span key={key + c}>{c}</span>;
  });
  return (
    <span className={`${cut ? "mark" : "display"} price block ${className}`}>
      <span className="sr-only">{text}</span>
      <span className="m-upper" aria-hidden>{row}</span>
      {cut && <span className="m-sole" aria-hidden>{row}</span>}
    </span>
  );
}
