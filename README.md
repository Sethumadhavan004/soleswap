# SoleSwap launch website, version 2

An interactive 3D product launch site for SoleSwap, an imaginary footwear company (college project).

## Run it on your laptop

1. Install Node.js 20 or newer from nodejs.org.
2. Unzip this folder and open a terminal inside it.
3. Run `npm install` (once), then `npm run dev`.
4. Open http://localhost:3000.

`npm run build` creates the finished site in the `out` folder. You can put that folder on any web host.

## How it is hosted

The site is on GitHub Pages. Every push to the `main` branch rebuilds and updates it by itself, using `.github/workflows/deploy.yml`. Progress shows in the Actions tab.

## Where to change things

| I want to change | Open this file |
|---|---|
| Any words on the site | `lib/content.ts` |
| Prices, store addresses, sizes and delivery times | top of `lib/content.ts` |
| What goes in the box and how the total is worked out | `lib/order.ts` |
| The fonts, and which one does which job | top of `app/globals.css` |
| Which look goes with which day | `week` in `lib/content.ts` |
| The order in which looks appear by themselves | `ORDER` in `lib/store.ts` |
| How fast the site changes looks | `gap` in `components/Autopilot.tsx` |
| When the shoe comes apart as you scroll | `apartAt` in `lib/timeline.ts` |
| How far the parts fly apart | `TRAVEL` in `components/scene/ShoeCanvas.tsx` |
| Shoe and page colours for each mode | `lib/options.ts` |
| Leather, metal, rubber | `lib/shoe-materials.ts` |
| The shape of the shoe or the S | the `studio` folder |

If you change shoe colours in `lib/options.ts`, the live 3D shoe changes at once. The photographs do not, because they are finished pictures.

## How it works, and why

**The page decides where the shoe goes.** Each opening scene has an empty box (`data-slot`). The shoe measures that box and fits itself inside. In version 1 the page and the shoe worked out their positions separately, so buttons could cover the shoe.

**One number runs the opening.** The first three scenes share one pinned screen. Scrolling moves a number called `p`. How far apart the shoe is, where it sits and which words show are all worked out from `p`. So the teardown plays as you scroll, and plays backwards when you scroll up.

**The site shows itself.** `Autopilot` changes the look four times in the first five seconds, then more slowly. It waits nine seconds after a visitor makes their own choice, and it stops when they scroll on to read.

**One shared memory.** The chosen colour and sole live in `lib/store.ts`. The shoe, wordmark, backgrounds, pictures and sign-up section all read from it, so they always match.

**The shop works from three numbers.** ₹3,999, ₹599 and ₹999 sit in `PRICE` in `lib/content.ts`. Every total on the site is calculated from them, so changing one number changes it everywhere.

**One order, seen from four places.** The shop, the store list, the world map and the order sheet all read the same order from `lib/order.ts`. Pick a store or a country in one place and the others follow.

**Five typefaces, five jobs.** Archivo is the brand (logo and prices), Sofia Sans Extra Condensed is energy, Fraunces is craft, Permanent Marker is handwritten notes, Instrument Sans is for reading. The "One upper. Nine looks." and "Build your box." headlines change typeface when the sole changes: same words, different sole.

**Nine looks from six pictures.** Every upper and every sole was photographed from the same spot. Laid on top of each other they form one shoe. Three uppers times three soles is nine looks, which is the business idea itself.

**Real shadows, baked once.** A phone cannot trace light rays. Blender does that work once and stores the soft shadows on the model. That is most of what makes the live shoe look solid.

**The S is really engraved.** The outsole texture stores depth, so light catches the edges of each S as the shoe turns.

## Questions an examiner may ask

- **Why show before telling?** People decide in seconds whether to stay. The first half of the page needs no reading. The facts wait near the end for those who want them.
- **Why Next.js?** It sends the page as ready HTML, so text shows before the 3D loads and search engines can read it.
- **Why is the form a demo?** There is no server, so the site says that nothing is saved. To make it real, connect a form service in `components/sections/Join.tsx`.
- **What about people who dislike motion or cannot use 3D?** With "reduce motion" switched on, nothing moves by itself. Without 3D, photographs take the shoe's place. Every action has a normal button.
- **Are the stores and orders real?** No. The addresses are samples, no payment is taken and nothing is saved. The site says so in the store list and in the order sheet. To make it real, connect a payment service in `components/OrderSheet.tsx`.
- **Is this the real product?** No. It is a concept model, and the site says so.
- **Are Court, Runner and Trail in the brief?** No. The brief asks for interchangeable soles but names none, so these were added to show the idea working.

## Built with

Next.js, React, TypeScript, Tailwind CSS, Three.js, React Three Fiber, Drei, GSAP, Framer Motion (now published as `motion`), Zustand and Blender. The model decoder in `lib/vendor` is from meshoptimizer (MIT licence). The world map dots come from Natural Earth (public domain). Typefaces: Archivo, Sofia Sans Extra Condensed, Fraunces, Permanent Marker and Instrument Sans (all open licences).
