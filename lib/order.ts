import { create } from "zustand";
import { delivery, PRICE, solesPrice, stores, type StoreId } from "./content";
import { SOLES, type ColourMode, type SoleId } from "./options";
import { useShoe } from "./store";
import { PLACES } from "./world";

/**
 * What is in the box, and how it gets to you.
 * WHY: the shop, the store list, the map and the order sheet all show the same order,
 * so they read it from here. The sole on the shoe itself lives in lib/store.ts.
 */
type Order = {
  /** false = the visitor already owns the shoe and only wants soles */
  shoe: boolean;
  /** Soles that are paid for on top of the one that comes on the shoe */
  extra: SoleId[];
  size: number | null;
  way: "store" | "ship";
  store: StoreId;
  country: string;
  open: boolean;
  setShoe: (shoe: boolean) => void;
  /** Fill the box with this many paid soles */
  setCount: (n: number) => void;
  toggle: (s: SoleId) => void;
};

export const useOrder = create<Order>((set, get) => ({
  shoe: true, extra: [], size: null, way: "store", store: "nanganallur", country: "IN", open: false,
  setShoe: (shoe) => { const on = useShoe.getState().sole, e = get().extra; set({ shoe, extra: shoe ? e.filter((s) => s !== on) : e.length ? e : [on] }); },
  setCount: (n) => {
    const on = useShoe.getState().sole, { shoe, extra } = get(), rest = [...(shoe ? [] : [on]), ...SOLES].filter((s, i, a) => a.indexOf(s) === i && !extra.includes(s) && !(shoe && s === on));
    set({ extra: [...extra, ...rest].slice(0, n) });
  },
  toggle: (s) => set(({ extra }) => ({ extra: extra.includes(s) ? extra.filter((x) => x !== s) : [...extra, s] })),
}));

// The sole on the shoe is never also an extra. If you put an extra one on the shoe, the old one goes in the box.
useShoe.subscribe((now, was) => {
  const { shoe, extra } = useOrder.getState();
  if (shoe && now.sole !== was.sole && extra.includes(now.sole)) useOrder.setState({ extra: extra.map((s) => (s === now.sole ? was.sole : s)) });
});

export const boxPrice = (o: Pick<Order, "shoe" | "extra">) => (o.shoe ? PRICE.pair : 0) + solesPrice(o.extra.length);
export const shipPrice = (o: Pick<Order, "way" | "country">) => (o.way === "store" ? 0 : o.country === "IN" ? PRICE.shipIndia : PRICE.shipWorld);
export const shipDays = (country: string) => (country === "IN" ? delivery.india : delivery.world);
export const placeName = (code: string) => PLACES.find((p) => p[0] === code)![1];
export const storeOf = (id: StoreId) => stores.find((s) => s.id === id)!;

const list = (s: SoleId[]) => (s.length > 1 ? `${s.slice(0, -1).join(", ")} and ${s[s.length - 1]}` : s[0]);
export function lines(o: Order, sole: SoleId): [string, string, number][] {
  const n = o.extra.length;
  return [
    ...(o.shoe ? [["SoleSwap pair", `Black, White and Beige built in, ${sole} sole`, PRICE.pair] as [string, string, number]] : []),
    ...(n ? [[n === 1 ? "One sole" : n === 2 ? "Two-sole combo" : "Combo and one sole", list(o.extra), solesPrice(n)] as [string, string, number]] : []),
    o.way === "store" ? ["Pick up", storeOf(o.store).name, 0] : ["Shipping", `${placeName(o.country)}, ${shipDays(o.country)}`, shipPrice(o)],
  ];
}
export type { ColourMode };
