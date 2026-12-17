import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Wallet,
  PieChart,
  Target,
  ShieldCheck,
  Lock,
  Sparkles,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { MarketingNav } from "@/components/layout/MarketingNav";
import { BrandMark } from "@/components/ui/BrandMark";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#16241F]">
      <MarketingNav />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#F4F1E8] via-[#F2F3EC] to-[#FAF7F2] pt-12 pb-20 sm:pt-16 sm:pb-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#3D876E]">
                Personal Finance Clarity
              </p>
              <h1 className="mt-4 font-serif-display text-5xl sm:text-6xl lg:text-[64px] font-normal leading-[1.04] text-[#16241F]">
                See where your{" "}
                <span className="italic text-[#18664E] block sm:inline">
                  money can go.
                </span>
              </h1>
              <p className="mt-6 max-w-lg text-base sm:text-lg leading-relaxed text-[#4B6057]">
                Track daily spending, shape calmer monthly budgets, and watch your
                savings goals grow in one quiet, thoughtful workspace.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-full bg-[#18664E] px-6 py-3 text-sm font-medium text-white shadow-sm hover:bg-[#12503D] transition-all"
                >
                  Get started
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#preview"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E2D6] bg-white px-5 py-3 text-sm font-medium text-[#16241F] hover:bg-[#F6F3EA] transition-colors"
                >
                  See it in focus
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative mx-auto max-w-lg">
                <div className="overflow-hidden rounded-[28px] border border-[#E6E2D6] bg-[#F5F1E8] shadow-[0_24px_60px_-20px_rgba(22,36,31,0.18)]">
                  <Image
                    src="/images/hero-emerald-orb.jpg"
                    alt="Sculptural emerald crystal orb encircled by champagne gold and sage glass rings"
                    width={960}
                    height={960}
                    priority
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Know more. Worry less. */}
      <section id="features" className="py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#3D876E]">
              Designed for calm
            </p>
            <h2 className="mt-3 font-serif-display text-3xl sm:text-4xl lg:text-[42px] font-normal leading-tight text-[#16241F]">
              Know more. Worry less.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              {
                icon: Wallet,
                title: "See every rupee",
                desc: "Log income and expenses in seconds with smart category suggestions and clear monthly totals.",
              },
              {
                icon: PieChart,
                title: "Calm budget limits",
                desc: "Set category budgets and spot utilization shifts early with gentle visual progress bars.",
              },
              {
                icon: Target,
                title: "Goal-first savings",
                desc: "Create dedicated savings targets, track contributions, and watch momentum build.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-[#E6E2D6] bg-white p-6 shadow-[0_1px_2px_rgba(22,36,31,0.03)] transition-shadow hover:shadow-[0_10px_28px_-10px_rgba(22,36,31,0.08)]"
              >
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E6E2D6] bg-[#F6F3EA] text-[#18664E]">
                  <item.icon className="h-4 w-4" />
                </div>
                <h3 className="mt-5 text-base font-semibold text-[#16241F]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5A6B63]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Your money, in focus. */}
      <section
        id="preview"
        className="border-y border-[#E6E2D6] bg-[#F4F1E8]/70 py-20 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#3D876E]">
              The workspace
            </p>
            <h2 className="mt-3 font-serif-display text-3xl sm:text-4xl lg:text-[42px] font-normal text-[#16241F]">
              Your money, in focus.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#5A6B63]">
              Everything from cash flow to category breakdowns in one quiet,
              scannable dashboard.
            </p>
          </div>

          {/* Embedded Dashboard Showcase Frame matching Figma */}
          <div className="mt-10 overflow-hidden rounded-3xl border border-[#E6E2D6] bg-[#FAF7F2] shadow-[0_24px_70px_-22px_rgba(22,36,31,0.14)]">
            {/* Mock Window Bar */}
            <div className="flex items-center justify-between border-b border-[#E6E2D6] bg-white/80 px-5 py-3">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#E6E2D6]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#E6E2D6]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#E6E2D6]" />
              </div>
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-block rounded-full border border-[#E6E2D6] bg-[#FAF7F2] px-3 py-1 text-[11px] text-[#5A6B63]">
                  spendsense.app/dashboard
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#18664E] px-3 py-1 text-[11px] font-medium text-white">
                  + Add transaction
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Mini Sidebar Preview */}
              <div className="hidden lg:block lg:col-span-3 border-r border-[#E6E2D6] bg-[#F6F3EA] p-5">
                <BrandMark href={null} size="sm" />
                <div className="mt-6 space-y-1">
                  <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[#7D8A83]">
                    Overview
                  </p>
                  <div className="rounded-xl bg-[#E6F0EC] px-3 py-2 text-xs font-medium text-[#18664E]">
                    Dashboard
                  </div>
                  <div className="rounded-xl px-3 py-2 text-xs text-[#4B6057]">
                    Transactions
                  </div>
                  <div className="rounded-xl px-3 py-2 text-xs text-[#4B6057]">
                    Budgets
                  </div>
                  <div className="rounded-xl px-3 py-2 text-xs text-[#4B6057]">
                    Savings Goals
                  </div>
                  <div className="rounded-xl px-3 py-2 text-xs text-[#4B6057]">
                    Analytics
                  </div>
                </div>
              </div>

              {/* Main Preview Canvas */}
              <div className="lg:col-span-9 p-5 sm:p-7 space-y-5">
                {/* Greeting Banner */}
                <div className="relative overflow-hidden rounded-2xl border border-[#E6E2D6] bg-gradient-to-r from-[#EAF1EC] via-[#F5F2E9] to-[#EDE4D0] p-5 sm:p-6">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#3D876E]">
                    Morning brief
                  </p>
                  <p className="mt-1 font-serif-display text-2xl sm:text-3xl text-[#16241F]">
                    Good morning, Rida.
                  </p>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-4 top-1/2 -translate-y-1/2 h-24 w-24 sm:h-28 sm:w-28 rounded-full opacity-90"
                    style={{
                      background:
                        "radial-gradient(circle at 35% 30%, #FFFDF8 0%, #E9DEC5 45%, #C9B58D 85%, #B59E74 100%)",
                      boxShadow: "inset -6px -10px 20px rgba(130, 108, 68, 0.25)",
                    }}
                  />
                </div>

                {/* 3 KPI Preview Cards */}
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                  {[
                    {
                      label: "Net Balance",
                      value: "₹1,14,500",
                      badge: "+8.4%",
                      positive: true,
                    },
                    {
                      label: "Monthly Income",
                      value: "₹92,500",
                      badge: "On track",
                      positive: true,
                    },
                    {
                      label: "Monthly Expenses",
                      value: "₹49,020",
                      badge: "-4.1%",
                      positive: false,
                    },
                  ].map((kpi) => (
                    <div
                      key={kpi.label}
                      className="rounded-xl border border-[#E6E2D6] bg-white p-4"
                    >
                      <p className="text-[11px] font-medium text-[#5A6B63]">
                        {kpi.label}
                      </p>
                      <p className="mt-1.5 text-xl font-semibold tabular-nums text-[#16241F]">
                        {kpi.value}
                      </p>
                      <span
                        className={`mt-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                          kpi.positive
                            ? "bg-[#E6F0EC] text-[#18664E]"
                            : "bg-[#FBF1EF] text-[#B36E5F]"
                        }`}
                      >
                        {kpi.positive ? (
                          <TrendingUp className="h-3 w-3" />
                        ) : (
                          <TrendingDown className="h-3 w-3" />
                        )}
                        {kpi.badge}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Cash Flow + Donut Preview */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                  <div className="md:col-span-7 rounded-xl border border-[#E6E2D6] bg-white p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-[#16241F]">
                        Cash flow
                      </p>
                      <div className="flex items-center gap-3 text-[10px] text-[#5A6B63]">
                        <span className="inline-flex items-center gap-1">
                          <span className="h-2 w-2 rounded-full bg-[#18664E]" />
                          Income
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <span className="h-2 w-2 rounded-full bg-[#B36E5F]" />
                          Expenses
                        </span>
                      </div>
                    </div>
                    <div className="mt-5 flex h-32 items-end justify-between gap-3 px-2">
                      {[
                        { m: "Jul", inc: 68, exp: 42 },
                        { m: "Aug", inc: 74, exp: 48 },
                        { m: "Sep", inc: 82, exp: 45 },
                        { m: "Oct", inc: 80, exp: 56 },
                        { m: "Nov", inc: 84, exp: 51 },
                        { m: "Dec", inc: 94, exp: 47 },
                      ].map((bar) => (
                        <div
                          key={bar.m}
                          className="flex flex-1 flex-col items-center gap-1.5"
                        >
                          <div className="flex w-full items-end justify-center gap-1 h-24">
                            <div
                              className="w-2.5 sm:w-3 rounded-t-sm bg-[#18664E]"
                              style={{ height: `${bar.inc}%` }}
                            />
                            <div
                              className="w-2.5 sm:w-3 rounded-t-sm bg-[#B36E5F]"
                              style={{ height: `${bar.exp}%` }}
                            />
                          </div>
                          <span className="text-[10px] text-[#7D8A83]">
                            {bar.m}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="md:col-span-5 rounded-xl border border-[#E6E2D6] bg-white p-4">
                    <p className="text-xs font-semibold text-[#16241F]">
                      Spending breakdown
                    </p>
                    <div className="mt-4 flex items-center gap-4">
                      <div
                        className="relative h-24 w-24 shrink-0 rounded-full"
                        style={{
                          background:
                            "conic-gradient(#18664E 0% 38%, #3D876E 38% 64%, #C29752 64% 82%, #B36E5F 82% 100%)",
                        }}
                      >
                        <div className="absolute inset-3.5 rounded-full bg-white flex flex-col items-center justify-center">
                          <span className="text-[9px] text-[#7D8A83]">Total</span>
                          <span className="text-[11px] font-semibold text-[#16241F]">
                            ₹49.0k
                          </span>
                        </div>
                      </div>
                      <ul className="flex-1 space-y-1.5 text-[11px]">
                        {[
                          { label: "Housing", color: "#18664E", pct: "38%" },
                          { label: "Groceries", color: "#3D876E", pct: "26%" },
                          { label: "Dining", color: "#C29752", pct: "18%" },
                          { label: "Travel", color: "#B36E5F", pct: "18%" },
                        ].map((row) => (
                          <li
                            key={row.label}
                            className="flex items-center justify-between text-[#4B6057]"
                          >
                            <span className="inline-flex items-center gap-1.5">
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: row.color }}
                              />
                              {row.label}
                            </span>
                            <span className="font-medium text-[#16241F] tabular-nums">
                              {row.pct}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: From numbers to next steps. */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#3D876E]">
              How it works
            </p>
            <h2 className="mt-3 font-serif-display text-3xl sm:text-4xl lg:text-[42px] font-normal text-[#16241F]">
              From numbers to next steps.
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                num: "01",
                title: "Add in seconds",
                desc: "Create your account, pick your preferred currency, and record income or expenses with automatic category suggestions.",
              },
              {
                num: "02",
                title: "Spot patterns early",
                desc: "Cash flow charts, category breakdowns, and monthly budget tracking highlight shifts before they surprise you.",
              },
              {
                num: "03",
                title: "Build lasting habits",
                desc: "Export clean PDF & CSV reports, fund your savings goals, and review deterministic insights anytime.",
              },
            ].map((step) => (
              <div
                key={step.num}
                className="border-t border-[#E6E2D6] pt-6"
              >
                <span className="text-xs font-semibold tracking-widest text-[#A38B65]">
                  {step.num}
                </span>
                <h3 className="mt-3 text-lg font-semibold text-[#16241F]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5A6B63]">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Section 5: Highlight Callout Card ("Spot the change. Know what to do next.") */}
          <div className="mt-16 rounded-3xl border border-[#E6E2D6] bg-gradient-to-r from-[#F5EFE3] via-[#F7F4EC] to-[#EAF1EC] p-7 sm:p-10 lg:p-12">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A38B65]">
                  Smart guidance
                </p>
                <h3 className="mt-3 font-serif-display text-3xl sm:text-4xl font-normal leading-tight text-[#16241F]">
                  Spot the change.
                  <br />
                  Know what to do next.
                </h3>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-[#4B6057]">
                  Deterministic insights analyze your real transaction history
                  to highlight budget pressure and savings opportunities —
                  without external AI sharing your data.
                </p>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-[#E6E2D6] bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#B36E5F]">
                      <Sparkles className="h-3.5 w-3.5" />
                      Budget watch
                    </span>
                    <span className="text-[11px] text-[#7D8A83]">This month</span>
                  </div>
                  <p className="mt-2 text-lg font-semibold tabular-nums text-[#16241F]">
                    Dining &amp; Groceries
                  </p>
                  <p className="mt-1 text-xs text-[#5A6B63]">
                    Real-time utilization tracked against your monthly caps.
                  </p>
                  <div className="mt-4 space-y-2.5">
                    <div>
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="text-[#4B6057]">Food &amp; Dining</span>
                        <span className="font-medium text-[#B36E5F]">86%</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#F3F0E7]">
                        <div className="h-2 w-[86%] rounded-full bg-[#B36E5F]" />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="text-[#4B6057]">Groceries</span>
                        <span className="font-medium text-[#18664E]">58%</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#F3F0E7]">
                        <div className="h-2 w-[58%] rounded-full bg-[#18664E]" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 6: Your money. Your data. */}
      <section
        id="security"
        className="border-t border-[#E6E2D6] bg-white/60 py-20 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E6E2D6] bg-[#F6F3EA] text-[#18664E]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#3D876E]">
                Privacy &amp; security
              </p>
              <h2 className="mt-2 font-serif-display text-3xl sm:text-4xl font-normal text-[#16241F]">
                Your money. Your data.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#5A6B63]">
                Built on Firebase Authentication and owner-scoped Firestore
                storage so your financial history stays strictly yours.
              </p>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#E6E2D6] border-t border-b border-[#E6E2D6]">
              {[
                {
                  icon: Lock,
                  title: "Firebase Authentication",
                  desc: "Protected sign-in with email/password or Google OAuth and verified server-side API tokens.",
                },
                {
                  icon: ShieldCheck,
                  title: "Owner-scoped financial records",
                  desc: "Every transaction, budget, and savings goal is tied directly to your authenticated user ID.",
                },
                {
                  icon: Sparkles,
                  title: "Deterministic on-device insights",
                  desc: "Smart categorization and spending insights run without sending your ledger to external AI providers.",
                },
              ].map((row) => (
                <div key={row.title} className="flex items-start gap-4 py-5">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E6F0EC] text-[#18664E]">
                    <row.icon className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#16241F]">
                      {row.title}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-[#5A6B63]">
                      {row.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 7: Final CTA Banner ("Make your next move.") */}
          <div className="mt-20 rounded-3xl border border-[#E6E2D6] bg-gradient-to-r from-[#EAF1EC] via-[#F2F3EC] to-[#F5EFE3] p-8 sm:p-12">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#3D876E]">
                  Start today
                </p>
                <h2 className="mt-2 font-serif-display text-3xl sm:text-4xl font-normal text-[#16241F]">
                  Make your next move.
                </h2>
                <p className="mt-2 text-sm text-[#4B6057]">
                  Set up your SpendSense workspace in less than a minute.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-full bg-[#18664E] px-6 py-3 text-sm font-medium text-white shadow-sm hover:bg-[#12503D] transition-colors"
                >
                  Create free account
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E6E2D6] bg-[#FAF7F2] py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <BrandMark href="/" size="sm" />
            <span className="text-xs text-[#7D8A83]">
              © {new Date().getFullYear()} SpendSense
            </span>
          </div>
          <div className="flex items-center gap-6 text-xs font-medium text-[#5A6B63]">
            <a href="#features" className="hover:text-[#16241F]">
              Features
            </a>
            <a href="#security" className="hover:text-[#16241F]">
              Security
            </a>
            <Link href="/login" className="hover:text-[#16241F]">
              Sign in
            </Link>
            <Link href="/register" className="hover:text-[#18664E]">
              Get started
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
