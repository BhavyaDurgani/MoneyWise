"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutGrid,
  BookOpen,
  TrendingUp,
  History,
  User,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { Logo } from "./Logo";
import { ThemeToggle } from "@/frontend/components/theme/ThemeToggle";
import { cn } from "@/frontend/utils";

interface AppShellProps {
  userName: string;
  userEmail: string;
  completedChapters?: number;
  totalChapters?: number;
  children: React.ReactNode;
}

const navItems = [
  { label: "Overview", href: "/dashboard", icon: LayoutGrid },
  { label: "Stories", href: "/stories", icon: BookOpen },
  { label: "Progress", href: "/progress", icon: TrendingUp },
  { label: "History", href: "/progress#history", icon: History },
  { label: "Profile", href: "/profile", icon: User },
];

export function AppShell({
  userName,
  userEmail,
  completedChapters,
  totalChapters = 4,
  children,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [currentHash, setCurrentHash] = useState("");

  useEffect(() => {
    const syncHash = () => setCurrentHash(window.location.hash || "");
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [pathname]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  const completed = typeof completedChapters === "number" ? completedChapters : null;
  const batteryRatio = completed !== null ? completed / totalChapters : 0.25;
  const activeTicks = Math.round(batteryRatio * 14);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-transparent text-[var(--mw-text)]">
      {/* Mobile Header */}
      <div className="lg:hidden sticky top-0 z-40 flex h-14 items-center justify-between border-b border-[var(--mw-border)] mw-glass px-4">
        <Logo href="/dashboard" size="sm" />
        <div className="flex items-center gap-2">
          <ThemeToggle compact />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle sidebar"
            className="rounded-lg border border-[var(--mw-border)] p-1.5 text-[var(--mw-text)]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Sidebar navigation */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 border-r border-[var(--mw-border)] bg-[var(--mw-rail)] flex flex-col justify-between transition-transform lg:static lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="p-4">
          <div className="hidden lg:flex items-center justify-between px-2 pt-1 pb-5 border-b border-[var(--mw-border)]">
            <Logo href="/dashboard" size="sm" />
            <ThemeToggle compact />
          </div>

          <div className="mt-5 mb-4 flex items-center gap-3 rounded-2xl border border-[var(--mw-border)] bg-[var(--mw-card)] px-3 py-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--mw-focal)] text-xs font-mono-num font-semibold text-[var(--mw-pulse)]">
              {userName.slice(0, 1).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[var(--mw-text)] truncate">
                {userName}
              </p>
              <p className="text-[10px] font-mono-num text-[var(--mw-muted)] truncate">
                {userEmail}
              </p>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : item.href === "/stories"
                  ? pathname.startsWith("/stories")
                  : item.href === "/profile"
                  ? pathname === "/profile"
                  : item.href === "/progress#history"
                  ? pathname === "/progress" && currentHash === "#history"
                  : pathname === "/progress" && currentHash !== "#history";

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => {
                    setMobileOpen(false);
                    setCurrentHash(item.href.includes("#history") ? "#history" : "");
                  }}
                  className={cn(
                    "flex items-center justify-between rounded-full px-3.5 py-2.5 text-sm font-medium transition-all",
                    active
                      ? "bg-[var(--mw-pill-active-bg)] text-[var(--mw-text)]"
                      : "text-[var(--mw-muted)] hover:text-[var(--mw-text)] hover:bg-[var(--mw-card-elevated)]"
                  )}
                  style={active ? { boxShadow: "var(--mw-pill-active-shadow)" } : undefined}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0",
                        active ? "text-[var(--mw-growth)]" : "text-[var(--mw-muted)]"
                      )}
                    />
                    {item.label}
                  </span>
                  {item.label === "Stories" && (
                    <span className="rounded-full bg-[var(--mw-card-elevated)] border border-[var(--mw-border)] px-1.5 py-0.5 text-[10px] font-mono-num text-[var(--mw-muted)]">
                      4
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Focal Runway / Completion Battery Capsule */}
        <div className="p-4 space-y-3">
          <div className="rounded-2xl border border-[var(--mw-focal-border)] bg-[var(--mw-focal)] p-4 text-[var(--mw-focal-text)]">
            <div className="flex items-center justify-between text-[10px] font-mono-num uppercase tracking-wider text-[var(--mw-focal-muted)]">
              <span>Curriculum Runway</span>
              <span>{completed !== null ? `${completed}/${totalChapters}` : "FIN02"}</span>
            </div>
            <p className="mt-1 font-mono-num text-base font-medium">
              {completed !== null
                ? `${completed} of ${totalChapters} done`
                : "Education Only"}
            </p>
            <div className="mt-2.5 flex items-center gap-[3px] h-3.5" aria-hidden="true">
              {Array.from({ length: 14 }, (_, idx) => (
                <span
                  key={idx}
                  className={`h-full flex-1 rounded-full ${
                    idx < activeTicks ? "bg-[var(--mw-pulse)]" : "bg-white/12"
                  }`}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-[var(--mw-border)] px-3.5 py-2 text-xs font-medium text-[var(--mw-muted)] hover:text-[var(--mw-text)] hover:border-[var(--mw-border-strong)] transition-colors disabled:opacity-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            {loggingOut ? "Signing out..." : "Sign Out"}
          </button>
        </div>
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        <div className="mx-auto max-w-6xl px-4 py-7 sm:px-8 sm:py-9">{children}</div>
      </main>
    </div>
  );
}
