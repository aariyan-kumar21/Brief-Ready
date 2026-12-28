import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

const font = Poppins({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font" });

export const metadata: Metadata = {
  title: "BriefReady",
  description: "Turn a client's message into a clear brief, and find wrong guesses before work starts.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={font.variable}>
      <body>{children}</body>
    </html>
  );
}
