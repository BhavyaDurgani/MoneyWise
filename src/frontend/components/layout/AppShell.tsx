"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  TrendingUp,
  History,
  User,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { Logo } from "./Logo";
import { cn } from "@/frontend/utils";

interface AppShellProps {
  userName: string;
  userEmail: string;
  children: React.ReactNode;
}

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Explore Stories", href: "/stories", icon: BookOpen },
  { label: "My Progress", href: "/progress", icon: TrendingUp },
  { label: "Decision History", href: "/progress#history", icon: History },
  { label: "Profile", href: "/profile", icon: User },
];

export function AppShell({ userName, userEmail, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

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

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F5F3EC]">
      {/* Mobile Header */}
      <div className="lg:hidden sticky top-0 z-40 flex h-14 items-center justify-between border-b border-[#E3E0D6] bg-[#FFFEFA] px-4">
        <Logo href="/dashboard" size="sm" />
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle sidebar"
          className="rounded-lg p-2 text-[#252D28] hover:bg-[#EDEAE1]"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 border-r border-[#E3E0D6] bg-[#FFFEFA] flex flex-col justify-between transition-transform lg:static lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div>
          <div className="hidden lg:flex h-16 items-center px-6 border-b border-[#E3E0D6]">
            <Logo href="/dashboard" size="sm" />
          </div>

          <div className="p-4">
            <div className="mb-4 rounded-xl bg-[#EDEAE1]/70 px-3.5 py-3 border border-[#E3E0D6]">
              <p className="text-xs font-medium uppercase tracking-wider text-[#747A70]">
                Learner
              </p>
              <p className="mt-0.5 text-sm font-semibold text-[#252D28] truncate">
                {userName}
              </p>
              <p className="text-xs text-[#747A70] truncate">{userEmail}</p>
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
                    : pathname === "/progress" && !item.href.includes("#");

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors",
                      active
                        ? "bg-[#244B3B] text-[#FFFEFA]"
                        : "text-[#252D28] hover:bg-[#EDEAE1]"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="p-4 border-t border-[#E3E0D6] space-y-3">
          <div className="rounded-lg bg-[#F5F3EC] px-3 py-2 text-[11px] leading-relaxed text-[#747A70]">
            Educational Simulation Only. All balances and rates are simulated.
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center gap-2.5 rounded-lg px-3.5 py-2 text-sm font-medium text-[#747A70] hover:bg-[#EDEAE1] hover:text-[#252D28] transition-colors disabled:opacity-50"
          >
            <LogOut className="h-4 w-4" />
            {loggingOut ? "Signing out..." : "Logout"}
          </button>
        </div>
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/25 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-8 sm:py-8">{children}</div>
      </main>
    </div>
  );
}
