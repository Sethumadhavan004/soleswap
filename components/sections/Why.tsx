import { reasons } from "@/lib/content";

export function Why() {
  return (
    <section id="why" className="band field" aria-labelledby="why-title">
      <div className="wrap grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <h2 id="why-title" className="display h2">WHY SETTLE FOR ONE STYLE?</h2>
          <p className="mt-6 max-w-[34ch] text-xl leading-snug">Don&rsquo;t buy another pair. Swap your style.</p>
        </div>
        <ul className="border-t-[6px] border-current">
          {reasons.map((r) => (
            <li key={r.title} className="grid gap-x-8 gap-y-1 border-b-2 border-current py-5 sm:grid-cols-2"><h3 className="head text-xl">{r.title}</h3><p>{r.text}</p></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
