"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";
import { Logo } from "@/frontend/components/layout/Logo";
import { ThemeToggle } from "@/frontend/components/theme/ThemeToggle";
import { registerSchema, type RegisterInput } from "@/backend/validations/auth";

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  async function onSubmit(values: RegisterInput) {
    setServerError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || "Unable to register.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setServerError("Network error. Please try again.");
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden flex flex-col justify-between bg-transparent canopy-mesh px-4 py-8">
      <div aria-hidden="true" className="mw-hero-guilloche pointer-events-none absolute inset-0" />

      <div className="relative mx-auto flex w-full max-w-md items-center justify-between">
        <Logo size="sm" />
        <ThemeToggle compact />
      </div>

      <div className="relative mx-auto w-full max-w-md my-8">
        <div
          className="rounded-[26px] border border-[var(--mw-border-strong)] mw-glass p-7 sm:p-8"
          style={{ boxShadow: "var(--mw-card-shadow)" }}
        >
          <div className="flex items-center justify-between mb-4">
            <span className="rounded-full bg-[var(--mw-growth-soft)] px-2.5 py-0.5 text-[10px] font-mono-num uppercase tracking-wider text-[var(--mw-growth)]">
              Optional Sync
            </span>
            <Link
              href="/stories"
              className="text-[11px] font-mono-num text-[var(--mw-muted)] hover:text-[var(--mw-growth)]"
            >
              Play as Guest →
            </Link>
          </div>

          <h1 className="font-display text-3xl text-[var(--mw-text)]">Create your account</h1>
          <p className="mt-1 text-xs leading-relaxed text-[var(--mw-muted)]">
            Optional — every story already runs immediately in Guest Mode.
          </p>

          {serverError && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-[var(--mw-risk)]/40 bg-[var(--mw-risk-soft)] px-3.5 py-2.5 text-xs text-[var(--mw-risk)]"
            >
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div>
              <label htmlFor="name" className="block text-[11px] font-mono-num uppercase tracking-wider text-[var(--mw-text-soft)]">
                Full Name
              </label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                placeholder="Aarav Sharma"
                {...register("name")}
                className="mt-1.5 w-full rounded-xl border border-[var(--mw-border-strong)] bg-[var(--mw-card-elevated)] px-3.5 py-2.5 text-sm text-[var(--mw-text)] placeholder:text-[var(--mw-muted)]/60 focus:border-[var(--mw-growth)] focus:outline-none"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-[var(--mw-risk)]">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="block text-[11px] font-mono-num uppercase tracking-wider text-[var(--mw-text-soft)]">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                {...register("email")}
                className="mt-1.5 w-full rounded-xl border border-[var(--mw-border-strong)] bg-[var(--mw-card-elevated)] px-3.5 py-2.5 text-sm text-[var(--mw-text)] placeholder:text-[var(--mw-muted)]/60 focus:border-[var(--mw-growth)] focus:outline-none"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-[var(--mw-risk)]">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-[11px] font-mono-num uppercase tracking-wider text-[var(--mw-text-soft)]">
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                  {...register("password")}
                  className="w-full rounded-xl border border-[var(--mw-border-strong)] bg-[var(--mw-card-elevated)] px-3.5 py-2.5 pr-10 text-sm text-[var(--mw-text)] placeholder:text-[var(--mw-muted)]/60 focus:border-[var(--mw-growth)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--mw-muted)] hover:text-[var(--mw-text)]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-[var(--mw-risk)]">{errors.password.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-[11px] font-mono-num uppercase tracking-wider text-[var(--mw-text-soft)]">
                Confirm Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="confirmPassword"
                  type={showConfirm ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Re-enter password"
                  {...register("confirmPassword")}
                  className="w-full rounded-xl border border-[var(--mw-border-strong)] bg-[var(--mw-card-elevated)] px-3.5 py-2.5 pr-10 text-sm text-[var(--mw-text)] placeholder:text-[var(--mw-muted)]/60 focus:border-[var(--mw-growth)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-label={showConfirm ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--mw-muted)] hover:text-[var(--mw-text)]"
                >
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-[var(--mw-risk)]">{errors.confirmPassword.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--mw-cta-bg)] px-4 py-2.5 text-xs font-semibold text-[var(--mw-cta-ink)] hover:bg-[var(--mw-cta-hover)] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[var(--mw-muted)]">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-[var(--mw-growth)] underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>

      <p className="relative text-center text-[10px] font-mono-num uppercase tracking-wider text-[var(--mw-muted)]">
        Education Only · No Real Banking Credentials
      </p>
    </div>
  );
}
