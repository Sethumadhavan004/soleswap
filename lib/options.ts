/** The choices a visitor can make. Kept apart from the 3D code so the page text loads without it. */
export type ColourMode = "black" | "white" | "beige";
export type SoleId = "Court" | "Runner" | "Trail";

export const MODES: ColourMode[] = ["black", "white", "beige"];
export const SOLES: SoleId[] = ["Court", "Runner", "Trail"];

/** One colour per part of the shoe, for each mode. The same values were used for the studio renders. */
export type Tint = { knit: string; leather: string; lining: string; lace: string; thread: string; clip: string; marktop: string; insole: string };
export const MODE_TINTS: Record<ColourMode, Tint> = {
  black: { knit: "#29292d", leather: "#131315", lining: "#1a1a1d", lace: "#2a2a2f", thread: "#4a4a52", clip: "#33353b", marktop: "#e9eaee", insole: "#26262a" },
  white: { knit: "#ecebe6", leather: "#f7f6f2", lining: "#dcdad4", lace: "#f8f7f3", thread: "#c9c7c0", clip: "#c9ccd4", marktop: "#17171a", insole: "#d9d6cd" },
  beige: { knit: "#c4aa85", leather: "#d8c3a1", lining: "#a88f6b", lace: "#e2d2b6", thread: "#94794f", clip: "#a88862", marktop: "#1d1813", insole: "#d9d6cd" },
};

/** The colour of the page behind each mode, and the colours that read well on it. */
export const LOOK: Record<ColourMode, { field: string; ink: string; markTop: string; markSole: string }> = {
  black: { field: "#c6ff00", ink: "#090909", markTop: "#090909", markSole: "#ffffff" },
  white: { field: "#9b5cff", ink: "#090909", markTop: "#ffffff", markSole: "#c6ff00" },
  beige: { field: "#090909", ink: "#ffffff", markTop: "#e2d2b6", markSole: "#c6ff00" },
};
