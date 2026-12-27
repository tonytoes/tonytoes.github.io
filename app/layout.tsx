import type { Metadata } from "next";
import { Funnel_Display, Zen_Maru_Gothic } from "next/font/google";
import "./globals.css";

const heading = Funnel_Display({ subsets: ["latin"], variable: "--font-heading" });
const text = Zen_Maru_Gothic({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-text" });

export const metadata: Metadata = {
  title: "Tony, portfolio",
  description: "Portfolio of Tony, developer, gamer and reader",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${heading.variable} ${text.variable}`}>
      <body>{children}</body>
    </html>
  );
}
