import type { Metadata } from "next";
import { ThemeProvider } from "@/frontend/components/theme/ThemeProvider";
import { AmbientBackdrop } from "@/frontend/components/motion/AmbientBackdrop";
import "./globals.css";

export const metadata: Metadata = {
  title: "MoneyWise — Interactive Money-Choice Simulator",
  description:
    "Explore everyday money decisions across surplus paychecks, emergencies, seasonal dips, interest, inflation, and default risk — education only, zero real money.",
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('moneywise_theme');
    var theme = saved === 'light' || saved === 'dark' ? saved : 'dark';
    document.documentElement.setAttribute('data-theme', theme);
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning className="h-full">
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col text-[var(--mw-text)] antialiased transition-colors duration-200 selection:bg-[var(--mw-pulse)] selection:text-[var(--mw-pulse-ink)]">
        <AmbientBackdrop />
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
