"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";
import { Logo } from "@/frontend/components/layout/Logo";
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
    <div className="min-h-screen flex flex-col justify-between bg-[#F5F3EC] px-4 py-8">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>

        <div className="rounded-2xl border border-[#E3E0D6] bg-[#FFFEFA] p-6 sm:p-8 shadow-xs">
          <h1 className="font-editorial text-2xl font-semibold text-[#252D28]">
            Create your MoneyWise account
          </h1>
          <p className="mt-1.5 text-sm text-[#747A70]">
            Save your story progress, track decisions, and unlock personalized
            learning reports.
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
                htmlFor="name"
                className="block text-sm font-medium text-[#252D28]"
              >
                Full Name
              </label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                placeholder="Aarav Sharma"
                {...register("name")}
                className="mt-1.5 w-full rounded-lg border border-[#E3E0D6] bg-[#F5F3EC]/50 px-3.5 py-2.5 text-sm text-[#252D28] placeholder:text-[#747A70]/60 focus:border-[#244B3B] focus:outline-none focus:ring-1 focus:ring-[#244B3B]"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-[#b85d28]">{errors.name.message}</p>
              )}
            </div>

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
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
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

            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-medium text-[#252D28]"
              >
                Confirm Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="confirmPassword"
                  type={showConfirm ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Re-enter password"
                  {...register("confirmPassword")}
                  className="w-full rounded-lg border border-[#E3E0D6] bg-[#F5F3EC]/50 px-3.5 py-2.5 pr-10 text-sm text-[#252D28] placeholder:text-[#747A70]/60 focus:border-[#244B3B] focus:outline-none focus:ring-1 focus:ring-[#244B3B]"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-label={showConfirm ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#747A70] hover:text-[#252D28]"
                >
                  {showConfirm ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-[#b85d28]">
                  {errors.confirmPassword.message}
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
                  Creating account...
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#747A70]">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-[#244B3B] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>

      <p className="mt-8 text-center text-xs text-[#747A70]">
        Educational Use Only · No real banking or financial credentials required.
      </p>
    </div>
  );
}
