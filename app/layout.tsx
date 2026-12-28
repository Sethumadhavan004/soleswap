import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "SoleSwap Smart Shoes: one pair, multiple possibilities",
  description: "Take the SoleSwap concept shoe apart in 3D. Swap the sole, press the button and switch between Black, White and Beige.",
  openGraph: { title: "SoleSwap Smart Shoes", description: "One pair. Multiple possibilities.", images: ["/og.jpg"] },
};
export const viewport: Viewport = { themeColor: "#090909" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
