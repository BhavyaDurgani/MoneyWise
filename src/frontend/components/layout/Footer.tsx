import Link from "next/link";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="border-t border-[#E3E0D6] bg-[#EDEAE1]/60">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <Logo />
            <p className="mt-3 text-sm leading-relaxed text-[#747A70]">
              Your Financial Decisions, Your Future. An interactive story-based
              money-choice simulator built for HACKDAY 2.0 (Problem Statement FIN02).
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#252D28]">Explore</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#747A70]">
              <li>
                <Link href="/stories" className="hover:text-[#244B3B] transition-colors">
                  All Financial Stories
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="hover:text-[#244B3B] transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-[#244B3B] transition-colors">
                  Create Free Account
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#244B3B] transition-colors">
                  Sign In
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#252D28]">
              Project & Team
            </h3>
            <p className="mt-3 text-sm text-[#747A70]">
              HACKDAY 2.0 · DECODEP · FinTech for Social Good
            </p>
            <p className="mt-1.5 text-sm font-medium text-[#252D28]">
              Team Brain dead
            </p>
            <p className="text-sm text-[#747A70]">
              Bhavya Durgani &amp; Jinay Bhatt
            </p>
          </div>
        </div>

        <div className="mt-10 border-t border-[#E3E0D6] pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#747A70]">
          <p>
            <strong className="text-[#252D28]">Educational Use Only:</strong>{" "}
            MoneyWise is a financial literacy simulator. All balances, loans,
            interest rates, and inflation projections are simulated educational
            assumptions and not real financial advice.
          </p>
          <p className="shrink-0">MIT License · MoneyWise</p>
        </div>
      </div>
    </footer>
  );
}
