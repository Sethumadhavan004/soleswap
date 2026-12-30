import { future } from "@/lib/content";

export function Future() {
  return (
    <section id="future" className="band overflow-hidden bg-ink" aria-labelledby="future-title">
      <div className="wrap grid items-center gap-x-10 gap-y-6 lg:grid-cols-2">
        <div>
          <h2 id="future-title" className="display h2">THIS IS JUST THE BEGINNING.</h2>
          <p className="mt-6 max-w-[42ch] text-lg text-white/85">The frame is the part that matters. Anything designed to fit it can become the next SoleSwap.</p>
          <ul className="mt-10">
            {future.map((f) => (
              <li key={f.title} className="border-t border-white/25 py-4"><h3 className="head text-xl text-lime">{f.title}</h3><p className="text-white/80">{f.text}</p></li>
            ))}
          </ul>
        </div>
        <img src="renders/detail-teardown.webp" alt="The SoleSwap shoe taken apart: upper, frame, sole and tread" width={1200} height={1200} loading="lazy" className="mx-auto h-auto w-full max-w-[720px]" />
      </div>
    </section>
  );
}
