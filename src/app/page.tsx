import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  ShieldCheck,
  TrendingUp,
  Scale,
  Compass,
  CheckCircle2,
  Clock,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/frontend/components/layout/Navbar";
import { Footer } from "@/frontend/components/layout/Footer";
import { getCurrentUser } from "@/backend/auth/session";
import { ALL_STORIES } from "@/backend/stories";
import { formatINR } from "@/frontend/utils";

export default async function LandingPage() {
  const user = await getCurrentUser();
  const isAuthenticated = Boolean(user);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F3EC] text-[#252D28]">
      <Navbar isAuthenticated={isAuthenticated} />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-[#E3E0D6]">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-lg border border-[#E3E0D6] bg-[#FFFEFA] px-3 py-1.5 text-xs font-medium text-[#244B3B]">
                  <Sparkles className="h-3.5 w-3.5 text-[#D9915B]" />
                  Educational Financial Literacy Simulator · FinTech for Social Good
                </div>

                <h1 className="mt-6 font-editorial text-4xl font-semibold tracking-tight text-[#252D28] sm:text-5xl lg:text-[3.4rem] lg:leading-[1.1]">
                  Small Decisions.{" "}
                  <span className="text-[#244B3B]">Big Financial Futures.</span>
                </h1>

                <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#747A70] sm:text-lg">
                  Learn to make smarter money decisions through realistic
                  interactive stories. Experience financial consequences,
                  understand risks and build better money habits — without
                  risking real money.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    href={isAuthenticated ? "/dashboard" : "/register"}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#244B3B] px-6 py-3.5 text-sm font-semibold text-[#FFFEFA] shadow-xs hover:bg-[#1B392D] transition-colors"
                  >
                    Start Your Journey
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  <Link
                    href="/stories"
                    className="inline-flex items-center gap-2 rounded-lg border border-[#E3E0D6] bg-[#FFFEFA] px-6 py-3.5 text-sm font-semibold text-[#252D28] hover:bg-[#EDEAE1] transition-colors"
                  >
                    <BookOpen className="h-4 w-4 text-[#244B3B]" />
                    Explore Stories
                  </Link>
                </div>

                <p className="mt-5 text-xs text-[#747A70]">
                  100% simulated balances in INR (₹). Clearly labelled example
                  rates. Educational use only.
                </p>
              </div>

              {/* Custom Financial Simulation Preview Card */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-[#E3E0D6] bg-[#FFFEFA] p-6 shadow-sm">
                  <div className="flex items-center justify-between border-b border-[#E3E0D6] pb-4">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider text-[#747A70]">
                        Interactive Scenario Preview
                      </p>
                      <h2 className="mt-0.5 font-editorial text-lg font-semibold text-[#252D28]">
                        The Monthly Salary
                      </h2>
                    </div>
                    <span className="rounded-md bg-[#EDEAE1] px-2.5 py-1 text-xs font-medium text-[#244B3B]">
                      Simulated
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-[#F5F3EC] p-3.5 border border-[#E3E0D6]">
                      <p className="text-xs text-[#747A70]">Monthly Salary</p>
                      <p className="mt-1 text-lg font-bold text-[#252D28]">
                        ₹20,000
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#F5F3EC] p-3.5 border border-[#E3E0D6]">
                      <p className="text-xs text-[#747A70]">Surplus Available</p>
                      <p className="mt-1 text-lg font-bold text-[#244B3B]">
                        ₹9,000
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2.5">
                    <div className="flex items-center justify-between rounded-lg border border-[#244B3B]/30 bg-[#244B3B]/5 px-3.5 py-2.5 text-sm">
                      <span className="font-medium text-[#252D28]">
                        Save ₹6,000/mo at 6% p.a.
                      </span>
                      <span className="font-semibold text-[#244B3B]">
                        +Buffer
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg border border-[#E3E0D6] bg-[#FFFEFA] px-3.5 py-2.5 text-sm">
                      <span className="text-[#747A70]">
                        Buy gadget on 18% p.a. EMI
                      </span>
                      <span className="font-medium text-[#D9915B]">
                        +Interest Cost
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 rounded-xl bg-[#EDEAE1]/70 p-3.5 text-xs leading-relaxed text-[#747A70]">
                    <span className="font-semibold text-[#252D28]">
                      Real-Time Consequence:
                    </span>{" "}
                    Every choice recalculates your balance, savings growth,
                    interest paid, and long-term resilience score.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section
          id="how-it-works"
          className="border-b border-[#E3E0D6] bg-[#EDEAE1]/55 py-16 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#244B3B]">
                How It Works
              </p>
              <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#252D28]">
                Practice everyday money choices in three clear steps
              </h2>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {[
                {
                  step: "01",
                  title: "Choose a financial story",
                  body: "Pick from four realistic Indian household and earner scenarios — from your first ₹20,000 paycheck to irregular seasonal income.",
                  icon: Compass,
                },
                {
                  step: "02",
                  title: "Make real-life financial decisions",
                  body: "Decide how much to save, when to cut wants, whether to borrow, or how to handle sudden emergencies with transparent assumptions.",
                  icon: Scale,
                },
                {
                  step: "03",
                  title: "Discover the long-term consequences",
                  body: "Watch your balance, savings, interest, and debt update step by step, then review a personalized learning debrief.",
                  icon: TrendingUp,
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="rounded-xl border border-[#E3E0D6] bg-[#FFFEFA] p-6 transition-shadow hover:shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#244B3B]/10 text-[#244B3B]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-editorial text-2xl font-semibold text-[#91A58C]">
                        {item.step}
                      </span>
                    </div>
                    <h3 className="mt-5 text-lg font-semibold text-[#252D28]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#747A70]">
                      {item.body}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Featured Financial Stories */}
        <section className="border-b border-[#E3E0D6] py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#244B3B]">
                  Featured Stories
                </p>
                <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#252D28]">
                  Four real-world money simulations
                </h2>
              </div>
              <Link
                href="/stories"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#244B3B] hover:underline"
              >
                View full story library
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {ALL_STORIES.map((story) => (
                <div
                  key={story.meta.slug}
                  className="flex flex-col justify-between rounded-xl border border-[#E3E0D6] bg-[#FFFEFA] p-6 transition-all hover:border-[#91A58C] hover:shadow-sm"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-md bg-[#EDEAE1] px-2.5 py-1 text-xs font-medium text-[#244B3B]">
                        {story.meta.category}
                      </span>
                      <div className="flex items-center gap-3 text-xs text-[#747A70]">
                        <span>{story.meta.difficulty}</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {story.meta.estimatedDuration}
                        </span>
                      </div>
                    </div>

                    <h3 className="mt-4 font-editorial text-xl font-semibold text-[#252D28]">
                      {story.meta.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#747A70]">
                      {story.meta.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#E3E0D6] flex items-center justify-between">
                    <span className="text-xs font-medium text-[#747A70]">
                      Starting Balance:{" "}
                      <strong className="text-[#252D28]">
                        {formatINR(story.meta.initialBalance)}
                      </strong>
                    </span>
                    <Link
                      href={`/stories/${story.meta.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#244B3B] hover:text-[#1B392D]"
                    >
                      Play Story
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Why MoneyWise Section */}
        <section
          id="about"
          className="border-b border-[#E3E0D6] bg-[#EDEAE1]/55 py-16 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#244B3B]">
                  Why MoneyWise
                </p>
                <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#252D28]">
                  Built for real comprehension, not abstract theory
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#747A70] sm:text-base">
                  Traditional financial advice tells people what to do without
                  letting them see why. MoneyWise lets learners experience how
                  interest, inflation, irregular income, and missed payments
                  unfold over months — in a calm, risk-free environment.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  {
                    title: "Transparent Math",
                    desc: "Every EMI, compound return, late fee, and inflation figure is computed deterministically with visible assumptions.",
                  },
                  {
                    title: "Consequence-Driven",
                    desc: "No binary right/wrong quiz popups — every decision reshapes your future options and ending.",
                  },
                  {
                    title: "Indian Rupee Context",
                    desc: "Realistic ₹5,000–₹40,000 household scenarios designed for students, first-time earners, and seasonal workers.",
                  },
                  {
                    title: "Safe & Educational",
                    desc: "Zero real money, zero banking credentials, and clear educational disclaimers on every simulation.",
                  },
                ].map((point) => (
                  <div
                    key={point.title}
                    className="rounded-xl border border-[#E3E0D6] bg-[#FFFEFA] p-5"
                  >
                    <ShieldCheck className="h-5 w-5 text-[#244B3B]" />
                    <h3 className="mt-3 text-sm font-semibold text-[#252D28]">
                      {point.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#747A70]">
                      {point.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Learning Outcomes Section */}
        <section className="border-b border-[#E3E0D6] py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#244B3B]">
                Learning Outcomes
              </p>
              <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#252D28]">
                Practical habits you take into real life
              </h2>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                "Separating fixed essentials from flexible monthly surplus",
                "Using emergency funds instead of 18%–24% p.a. reactive loans",
                "Smoothing irregular seasonal income across lean months",
                "Comparing inflation against EMI interest before big purchases",
              ].map((outcome) => (
                <div
                  key={outcome}
                  className="flex items-start gap-3 rounded-xl border border-[#E3E0D6] bg-[#FFFEFA] p-5"
                >
                  <CheckCircle2 className="h-5 w-5 text-[#244B3B] shrink-0 mt-0.5" />
                  <p className="text-sm leading-relaxed text-[#252D28]">
                    {outcome}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 text-center">
            <div className="rounded-2xl border border-[#E3E0D6] bg-[#244B3B] px-6 py-12 sm:px-12 text-[#FFFEFA]">
              <h2 className="font-editorial text-3xl font-semibold">
                Ready to test your financial instincts?
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#EDEAE1]">
                Create a free account to save your story progress, track your
                decisions, and earn your personalized financial learning report.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-4">
                <Link
                  href={isAuthenticated ? "/dashboard" : "/register"}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#D9915B] px-6 py-3 text-sm font-semibold text-[#252D28] hover:bg-[#c8814d] transition-colors"
                >
                  {isAuthenticated ? "Open Dashboard" : "Start Free Simulation"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/stories"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#FFFEFA]/30 px-6 py-3 text-sm font-semibold text-[#FFFEFA] hover:bg-[#FFFEFA]/10 transition-colors"
                >
                  Browse Stories
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
