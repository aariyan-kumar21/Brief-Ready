import type { Metadata } from "next";
import { Instrument_Sans } from "next/font/google";
import "./globals.css";

const font = Instrument_Sans({ subsets: ["latin"], variable: "--font" });

export const metadata: Metadata = {
  title: "BriefReady",
  description: "Turn a client's message into a clear brief, and find wrong guesses before work starts.",
  // Transparent letters, so light and dark browser themes each need their own colour.
  icons: {
    icon: [
      { url: "/icon-light.png", type: "image/png", sizes: "96x96", media: "(prefers-color-scheme: light)" },
      { url: "/icon-dark.png", type: "image/png", sizes: "96x96", media: "(prefers-color-scheme: dark)" },
    ],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={font.variable}>
      <body>{children}</body>
    </html>
  );
}
