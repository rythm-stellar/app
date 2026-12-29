import type { Metadata, Viewport } from "next";
import { Martian_Mono, Schibsted_Grotesk } from "next/font/google";
import "./globals.css";

const sans = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-sans" });
const board = Martian_Mono({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-board" });

export const metadata: Metadata = {
  title: "Rythm: departures from Stellar",
  description: "Send USDC from Stellar to Ethereum, Base or Arbitrum, or bring it home, from any Stellar wallet.",
};

export const viewport: Viewport = { themeColor: "#2433d6" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${board.variable}`}>
      <body>{children}</body>
    </html>
  );
}
