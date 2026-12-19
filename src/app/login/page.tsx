"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";
import { Logo } from "@/frontend/components/layout/Logo";
import { loginSchema, type LoginInput } from "@/backend/validations/auth";

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(values: LoginInput) {
    setServerError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || "Invalid email or password.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setServerError("Network error. Please try again.");
    }
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F5F3EC] px-4 py-8">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>

        <div className="rounded-2xl border border-[#E3E0D6] bg-[#FFFEFA] p-6 sm:p-8 shadow-xs">
          <h1 className="font-editorial text-2xl font-semibold text-[#252D28]">
            Welcome back
          </h1>
          <p className="mt-1.5 text-sm text-[#747A70]">
            Sign in to continue your financial simulations and view your
            learning progress.
          </p>

          {serverError && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-[#D9915B] bg-[#D9915B]/10 px-3.5 py-2.5 text-sm text-[#252D28]"
            >
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-[#252D28]"
              >
                Email Address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                {...register("email")}
                className="mt-1.5 w-full rounded-lg border border-[#E3E0D6] bg-[#F5F3EC]/50 px-3.5 py-2.5 text-sm text-[#252D28] placeholder:text-[#747A70]/60 focus:border-[#244B3B] focus:outline-none focus:ring-1 focus:ring-[#244B3B]"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-[#b85d28]">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-[#252D28]"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  {...register("password")}
                  className="w-full rounded-lg border border-[#E3E0D6] bg-[#F5F3EC]/50 px-3.5 py-2.5 pr-10 text-sm text-[#252D28] placeholder:text-[#747A70]/60 focus:border-[#244B3B] focus:outline-none focus:ring-1 focus:ring-[#244B3B]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#747A70] hover:text-[#252D28]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-[#b85d28]">
                  {errors.password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-[#244B3B] px-4 py-2.5 text-sm font-semibold text-[#FFFEFA] hover:bg-[#1B392D] transition-colors disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#747A70]">
            New to MoneyWise?{" "}
            <Link
              href="/register"
              className="font-semibold text-[#244B3B] hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>

      <p className="mt-8 text-center text-xs text-[#747A70]">
        Educational Use Only · MoneyWise Financial Literacy Simulator
      </p>
    </div>
  );
}
