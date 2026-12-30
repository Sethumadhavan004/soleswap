/** Every word on the site lives here, so you can edit copy without touching design code. */

export const brand = {
  name: "SoleSwap",
  product: "SoleSwap Smart Shoes",
  tagline: "One Pair. Multiple Possibilities.",
  email: "hello@soleswap.example",
};

/** All prices, in rupees. Every total on the site is worked out from these numbers. */
export const PRICE = { pair: 3999, oneSole: 599, twoSoles: 999, shipIndia: 0, shipWorld: 1500 };
export const rupees = (n: number) => "₹" + n.toLocaleString("en-IN");
/** Soles are cheaper in twos: 1 = 599, 2 = 999, 3 = 999 + 599 */
export const solesPrice = (n: number) => Math.floor(n / 2) * PRICE.twoSoles + (n % 2) * PRICE.oneSole;

export const sizes = [5, 6, 7, 8, 9, 10, 11];
export const delivery = { india: "3 to 5 days", world: "7 to 14 days" };

/** Sample addresses for the concept stores. The first one is the head store, and it is open when the page loads. */
export const stores = [
  { id: "nungambakkam", name: "Nungambakkam", street: "Nungambakkam High Road", city: "Chennai 600034", near: "Near M.O.P. Vaishnav College for Women", head: true, hours: "11 am to 9 pm, every day" },
  { id: "nanganallur", name: "Nanganallur", street: "4th Main Road, Nanganallur", city: "Chennai 600061", near: "", head: false, hours: "11 am to 9 pm, every day" },
  { id: "bengaluru", name: "Bangalore", street: "100 Feet Road, Indiranagar", city: "Bangalore 560038", near: "", head: false, hours: "11 am to 9 pm, every day" },
] as const;
export type StoreId = (typeof stores)[number]["id"];

export const nav = [
  { href: "#technology", label: "Technology" },
  { href: "#colours", label: "Colours" },
  { href: "#looks", label: "Looks" },
  { href: "#get", label: "Stores" },
  { href: "#why", label: "Why SoleSwap" },
  { href: "#company", label: "Company" },
  { href: "#future", label: "Future" },
];

export type PartId = "upper" | "button" | "connector" | "sole";

export const parts: { id: PartId; name: string; text: string }[] = [
  { id: "upper", name: "Shoe Upper", text: "The part you wear. It stays with you while the sole changes, and it carries the three colour modes." },
  { id: "button", name: "Colour Control Button", text: "A physical button on the heel. Press it to move between Black, White and Beige." },
  { id: "connector", name: "Sole Connection System", text: "A carbon-look frame between the upper and the sole. Six violet locks hold the sole, then slide in to let it go." },
  { id: "sole", name: "Interchangeable Sole", text: "Every compatible sole has the same rim and the same channel, so it seats on the same frame." },
];

export const soles = [
  { id: "Court", name: "Court", text: "Slim, flat and clean, for campus and city." },
  { id: "Runner", name: "Runner", text: "Light and low, for long days on your feet." },
  { id: "Trail", name: "Trail", text: "Deep grip for rough or wet ground." },
] as const;

export const modes = [
  { id: "black", name: "Black mode", swatch: "#090909" },
  { id: "white", name: "White mode", swatch: "#ffffff" },
  { id: "beige", name: "Beige mode", swatch: "#d3bd9b" },
] as const;

export const reasons = [
  { title: "Multiple styling possibilities", text: "Change the colour, the sole or both. One pair keeps up with different outfits." },
  { title: "Interchangeable sole system", text: "Detach the sole and fit another compatible one, whenever your day changes." },
  { title: "Convenient colour selection", text: "Pick Black, White or Beige with a button on the shoe itself." },
  { title: "Comfortable construction", text: "Designed for regular use, with a soft knit upper and a padded collar." },
  { title: "Reusable components", text: "The upper and soles are separate parts, so each one can stay useful for longer." },
  { title: "Modern footwear design", text: "A clean shape that suits class, work and weekends." },
];

export const profile = [
  ["Product", "SoleSwap Smart Shoes"],
  ["Category", "Innovative and smart footwear"],
  ["Two main innovations", "An interchangeable sole system, and three selectable colour modes"],
  ["Colour modes", "Black, White and Beige, chosen with a physical button"],
  ["Price", `${rupees(PRICE.pair)} for the pair, ${rupees(PRICE.oneSole)} for one more sole, ${rupees(PRICE.twoSoles)} for two`],
  ["Qualities", "Stylish, comfortable, flexible, reusable, designed for durability and everyday use"],
  ["What makes it different", "Three colour modes and an interchangeable sole in one pair, so you get more ways to style it without buying several complete pairs"],
] as const;

export const company = {
  intro:
    "SoleSwap is a footwear company that designs stylish, comfortable and practical shoes. We combine fashion and technology to give people more styling possibilities through one pair, with interchangeable soles and multiple colour options.",
  vision:
    "To become a recognised and trusted footwear brand by introducing innovative products that change how people experience and personalise their shoes.",
  mission:
    "To transform everyday footwear into a flexible and personalised experience by combining innovation, comfort, quality and modern fashion.",
  objectives: [
    "Introduce innovative footwear solutions",
    "Provide customers with multiple styling options",
    "Reduce the need to purchase several complete pairs of shoes",
    "Maintain product quality, comfort and durability",
    "Make innovative footwear accessible to young customers",
    "Build a strong and trusted footwear brand",
  ],
  values: [
    { name: "Innovation", text: "Thinking beyond traditional footwear." },
    { name: "Personalisation", text: "Giving customers control over their style." },
    { name: "Comfort", text: "Making everyday footwear comfortable." },
    { name: "Quality", text: "Maintaining good product standards." },
    { name: "Sustainability", text: "Encouraging reusable footwear components." },
    { name: "Customer satisfaction", text: "Understanding and meeting customer expectations." },
  ],
  business:
    "Footwear and fashion technology. We design footwear, develop products, manufacture and market them.",
  customers:
    "College students, young adults, working professionals, fashion-conscious customers and people interested in innovative products.",
};

export const benefits = [
  { title: "More styling choices", text: "Mix colour modes with soles." },
  { title: "Personalised appearance", text: "The look is your decision, every day." },
  { title: "Convenient colour selection", text: "One press on the shoe." },
  { title: "Flexible footwear experience", text: "Change the sole when the day changes." },
  { title: "Reduced need for multiple pairs", text: "Swap a part, keep the shoe." },
];

export const future = [
  { title: "Additional colour options", text: "More modes beyond Black, White and Beige." },
  { title: "New interchangeable sole designs", text: "More soles made for the same frame." },
  { title: "More footwear collections", text: "The same idea in other kinds of shoes." },
  { title: "Improved technology", text: "A better button, frame and locks." },
  { title: "Additional personalisation features", text: "More of the shoe that you can choose." },
];

/** One pair through one week. Shown as seven big pictures. */
export const week = [
  { day: "Mon", plan: "Early class", mode: "white", sole: "Court" },
  { day: "Tue", plan: "Long day out", mode: "beige", sole: "Runner" },
  { day: "Wed", plan: "Rain", mode: "black", sole: "Trail" },
  { day: "Thu", plan: "Presentation", mode: "beige", sole: "Court" },
  { day: "Fri", plan: "Night out", mode: "black", sole: "Runner" },
  { day: "Sat", plan: "Road trip", mode: "white", sole: "Trail" },
  { day: "Sun", plan: "Slow morning", mode: "white", sole: "Runner" },
] as const;

export const details = [
  { src: "renders/detail-button.webp", alt: "Close view of the round lime button set into the black chrome heel clip", caption: "The colour button sits in a metal heel clip." },
  { src: "renders/detail-s.webp", alt: "Close view of the two-part S on the side of the shoe", caption: "The S is two halves. One is the shoe, one is the sole you swap." },
  { src: "renders/detail-laces.webp", alt: "The laces and tongue seen from above", caption: "Crossed laces, double stitching, soft knit." },
];
