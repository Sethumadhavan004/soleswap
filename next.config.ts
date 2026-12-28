import type { NextConfig } from "next";

// "export" turns the site into plain files in /out, so any free host can serve it.
// GitHub Pages serves the site from /soleswap/ instead of /, so the workflow passes that path in.
const config: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  basePath: process.env.PAGES_BASE_PATH || "",
};
export default config;
