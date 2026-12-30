import { benefits, modes, PRICE, rupees, soles, solesPrice } from "@/lib/content";
import { Look } from "../Look";

export function Benefits() {
  return (
    <section id="benefits" className="band bg-[#ececef] text-ink [--focus:#090909]" aria-labelledby="benefits-title">
      <div className="wrap">
        <h2 id="benefits-title" className="speed h2 max-w-[15ch]">More than just a pair of shoes.</h2>

        {/* The whole argument as one picture: same nine looks, fewer things to own */}
        <div className="mt-12 grid gap-3 md:mt-16 lg:grid-cols-2">
          <figure className="flex flex-col bg-[#b9b9c1] p-[clamp(18px,3vw,40px)]">
            <figcaption>
              <strong className="head block text-2xl">Nine looks, bought separately</strong>
              <span>Nine complete pairs</span>
              <span className="display mt-3 block text-[clamp(2rem,4.6vw,3.9rem)]">{rupees(9 * PRICE.pair)}</span>
            </figcaption>
            <div className="my-auto grid grid-cols-3 gap-x-2 gap-y-1 pt-6">
              {soles.flatMap((s) => modes.map((m) => <Look key={s.id + m.id} mode={m.id} sole={s.id} className="w-full" />))}
            </div>
          </figure>
          <figure className="flex flex-col bg-lime p-[clamp(18px,3vw,40px)]">
            <figcaption>
              <strong className="head block text-2xl">Nine looks with SoleSwap</strong>
              <span>One upper with three colour modes, and three soles</span>
              <span className="display mt-3 block text-[clamp(2rem,4.6vw,3.9rem)]">{rupees(PRICE.pair + solesPrice(2))}</span>
            </figcaption>
            <div className="my-auto grid justify-items-center gap-5 pt-6">
              <img src="renders/alone-upper.webp" alt="One SoleSwap upper" width={900} height={560} loading="lazy" className="h-auto w-[62%]" />
              <div className="grid w-full grid-cols-3 gap-3">
                {soles.map((s) => <img key={s.id} src={`renders/alone-${s.id.toLowerCase()}.webp`} alt={`${s.name} sole`} width={900} height={420} loading="lazy" className="h-auto w-full" />)}
              </div>
            </div>
          </figure>
        </div>

        <ul className="mt-12 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-5">
          {benefits.map((b) => (
            <li key={b.title} className="border-t-4 border-ink pt-4"><h3 className="head text-xl">{b.title}</h3><p className="mt-1.5 leading-snug font-medium">{b.text}</p></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
