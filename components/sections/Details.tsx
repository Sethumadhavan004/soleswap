import { details } from "@/lib/content";

/** Big photographs first. The words are only captions. */
export function Details() {
  return (
    <section id="details" className="bg-ink" aria-labelledby="details-title">
      <div className="overflow-hidden bg-[#1d1d20] pb-10 md:pb-14">
        <img src="renders/detail-engraved.webp" alt="The underside of the Court sole, engraved with rows of the S and one large S in lime" width={1800} height={760} loading="lazy" className="mx-auto h-auto w-full max-w-[1500px] max-md:w-[150%] max-md:max-w-none max-md:-translate-x-[17%]" />
        <h2 id="details-title" className="craft px-[clamp(20px,4vw,56px)] text-center text-[clamp(2.8rem,9.4vw,9.5rem)]">Engraved, not printed.</h2>
      </div>
      <ul className="grid md:grid-cols-3">
        {details.map((d, i) => (
          <li key={d.src} className={["bg-lime text-ink", "bg-violet text-ink", "bg-[#2a2a2c]"][i]}>
            <img src={d.src} alt={d.alt} loading="lazy" className="block aspect-[4/3] w-full object-cover" />
            <p className="head p-5 text-lg md:p-7">{d.caption}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
