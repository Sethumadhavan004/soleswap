import { profile } from "@/lib/content";

/** For people who want to read. It sits near the end on purpose. */
export function Facts() {
  return (
    <section id="facts" className="band bg-paper text-ink [--focus:#090909]" aria-labelledby="facts-title">
      <div className="wrap grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <h2 id="facts-title" className="display text-[clamp(1.8rem,3.6vw,3rem)]">The product, in short</h2>
        <dl>
          {profile.map(([k, v]) => (
            <div key={k} className="grid gap-x-8 gap-y-0.5 border-t border-black/25 py-3.5 md:grid-cols-[230px_1fr]"><dt className="text-black/65">{k}</dt><dd className="max-w-[62ch] font-medium">{v}</dd></div>
          ))}
        </dl>
      </div>
    </section>
  );
}
