import type { Metadata } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "MoneyWise — Your Financial Decisions, Your Future",
  description:
    "Interactive story-based money-choice simulator for financial literacy. Experience realistic financial consequences without risking real money.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${fraunces.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-[#F5F3EC] text-[#252D28]">
        {children}
      </body>
    </html>
  );
}
