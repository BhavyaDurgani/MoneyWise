"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, ArrowRight } from "lucide-react";
import { Logo } from "./Logo";
import { ThemeToggle } from "@/frontend/components/theme/ThemeToggle";

interface NavbarProps {
  isAuthenticated?: boolean;
}

export function Navbar({ isAuthenticated = false }: NavbarProps) {
  const [open, setOpen] = useState(false);

  const navLinks = [
    { label: "Stories", href: "/stories" },
    { label: "Three Forces", href: "/#lab" },
    { label: "Assumptions", href: "/#assumptions" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--mw-border)] mw-glass">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-5">
          <Logo />
          <span className="hidden lg:inline-flex items-center rounded-full border border-[var(--mw-border)] bg-[var(--mw-card-elevated)] px-2.5 py-0.5 text-[10px] font-mono-num uppercase tracking-[0.12em] text-[var(--mw-muted)]">
            FIN02 · Education Only
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-1 rounded-full border border-[var(--mw-border)] bg-[var(--mw-card-elevated)]/70 p-1">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-3.5 py-1.5 text-xs font-medium text-[var(--mw-muted)] hover:text-[var(--mw-text)] hover:bg-[var(--mw-pill-active-bg)] transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          <ThemeToggle />
          {isAuthenticated ? (
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--mw-cta-bg)] px-4 py-2 text-xs font-semibold text-[var(--mw-cta-ink)] hover:bg-[var(--mw-cta-hover)] transition-colors"
            >
              Dashboard
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg border border-[var(--mw-border)] px-3.5 py-2 text-xs font-medium text-[var(--mw-text-soft)] hover:text-[var(--mw-text)] hover:border-[var(--mw-border-strong)] transition-colors"
              >
                Log In
              </Link>
              <Link
                href="/stories/the-monthly-salary"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--mw-cta-bg)] px-4 py-2 text-xs font-semibold text-[var(--mw-cta-ink)] hover:bg-[var(--mw-cta-hover)] transition-colors"
              >
                Play Free
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </>
          )}
        </div>

        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle compact />
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="rounded-lg border border-[var(--mw-border)] p-1.5 text-[var(--mw-text)]"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-[var(--mw-border)] bg-[var(--mw-card)] px-4 py-4 space-y-2.5">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-2 py-1.5 text-sm font-medium text-[var(--mw-text)]"
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-[var(--mw-border)] flex flex-col gap-2">
            {isAuthenticated ? (
              <Link
                href="/dashboard"
                onClick={() => setOpen(false)}
                className="w-full text-center rounded-lg bg-[var(--mw-cta-bg)] px-4 py-2 text-xs font-semibold text-[var(--mw-cta-ink)]"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/stories/the-monthly-salary"
                  onClick={() => setOpen(false)}
                  className="w-full text-center rounded-lg bg-[var(--mw-cta-bg)] px-4 py-2 text-xs font-semibold text-[var(--mw-cta-ink)]"
                >
                  Play Free (No Sign-Up)
                </Link>
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="w-full text-center rounded-lg border border-[var(--mw-border)] px-4 py-2 text-xs font-medium text-[var(--mw-text)]"
                >
                  Log In / Sync History
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
