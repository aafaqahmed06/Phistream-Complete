import { DM_Sans } from "next/font/google";
import localFont from "next/font/local";

/**
 * The two brand typefaces, loaded once in app/layout.tsx for every page.
 * Newsreader is a local file so it keeps its optical sizes: the big headlines
 * use its fine display cut and small text stays sturdy.
 */
export const newsreader = localFont({
  src: "../app/fonts/newsreader-display.woff2",
  weight: "200 800",
  variable: "--font-newsreader",
  display: "swap",
});

export const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap" });
