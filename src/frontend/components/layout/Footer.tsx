import Link from "next/link";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="border-t border-[var(--mw-border)] bg-[var(--mw-rail)]/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 pt-14 pb-8 sm:px-6 lg:px-8 mw-edge-frame">
        <div className="grid gap-10 md:grid-cols-12 pb-12 border-b border-[var(--mw-border)]">
          <div className="md:col-span-5">
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[var(--mw-muted)]">
              Story-based money-choice simulator helping learners experience how
              surplus, emergencies, seasonal dips, interest, inflation, and
              defaults unfold over time.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[var(--mw-caution)]/40 bg-[var(--mw-caution-soft)] px-3 py-1 text-[10px] font-mono-num uppercase tracking-wider text-[var(--mw-caution)]">
              Education Only · Simulated INR
            </div>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-[11px] font-mono-num uppercase tracking-[0.14em] text-[var(--mw-text-soft)]">
              Chapters
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[var(--mw-muted)]">
              <li>
                <Link href="/stories/the-monthly-salary" className="hover:text-[var(--mw-growth)] transition-colors">
                  01 · The Monthly Salary
                </Link>
              </li>
              <li>
                <Link href="/stories/the-unexpected-emergency" className="hover:text-[var(--mw-growth)] transition-colors">
                  02 · Unexpected Emergency
                </Link>
              </li>
              <li>
                <Link href="/stories/the-seasonal-worker" className="hover:text-[var(--mw-growth)] transition-colors">
                  03 · The Seasonal Worker
                </Link>
              </li>
              <li>
                <Link href="/stories/buy-now-or-save-later" className="hover:text-[var(--mw-growth)] transition-colors">
                  04 · Buy Now or Save Later
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-[11px] font-mono-num uppercase tracking-[0.14em] text-[var(--mw-text-soft)]">
              Colophon
            </h3>
            <dl className="mt-3 space-y-2 text-xs font-mono-num text-[var(--mw-muted)]">
              <div className="flex justify-between border-b border-[var(--mw-border)] pb-1.5">
                <dt>Track</dt>
                <dd className="text-[var(--mw-text)]">FIN02 · HACKDAY 2.0</dd>
              </div>
              <div className="flex justify-between border-b border-[var(--mw-border)] pb-1.5">
                <dt>Team</dt>
                <dd className="text-[var(--mw-text)]">Brain dead</dd>
              </div>
              <div className="flex justify-between border-b border-[var(--mw-border)] pb-1.5">
                <dt>Authors</dt>
                <dd className="text-[var(--mw-text)]">Bhavya Durgani &amp; Jinay Bhatt</dd>
              </div>
              <div className="flex justify-between">
                <dt>License</dt>
                <dd className="text-[var(--mw-text)]">MIT · Open Simulation</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Oversized Editorial Closing Wordmark */}
        <div className="py-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 select-none">
          <p className="font-display text-6xl sm:text-8xl leading-[0.88] text-[var(--mw-text)]/15 tracking-tight">
            Money<span className="italic text-[var(--mw-growth)]/30">Wise</span>
          </p>
          <p className="max-w-xs text-[11px] leading-relaxed text-[var(--mw-muted)] sm:text-right">
            All interest rates (5.5%–24% p.a.), inflation (6% p.a.), and default
            fees (₹500/mo) are fictional educational examples — never financial advice.
          </p>
        </div>
      </div>
    </footer>
  );
}
