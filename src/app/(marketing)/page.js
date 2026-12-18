"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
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

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-100px" },
  transition: { duration: 0.6, ease: "easeOut" }
};

const staggerContainer = {
  initial: { opacity: 0 },
  whileInView: { opacity: 1 },
  viewport: { once: true, margin: "-100px" },
  transition: { staggerChildren: 0.1 }
};

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[var(--surface)] text-[var(--ink)] selection:bg-[var(--blue-dark)] selection:text-white">
      <MarketingNav />

      {/* Hero Section */}
      <section className="relative min-h-[calc(100vh-64px)] flex items-center overflow-hidden bg-gradient-to-b from-[var(--surface)] via-[#E8F0FF] to-[var(--surface)] pt-12 pb-20 sm:pt-16 sm:pb-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="lg:col-span-7"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-white/80 backdrop-blur-sm px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--muted)] shadow-sm">
                <Sparkles className="h-3.5 w-3.5 text-[var(--blue-dark)] animate-pulse" />
                Made for student life
              </div>
              <h1 className="mt-6 font-bold font-serif-display text-5xl sm:text-6xl lg:text-[72px] font-normal leading-[1.04] text-[var(--ink)] tracking-tight">
                Make every rupee <br />
                <span className="italic text-[var(--blue-dark)] font-serif italic">
                  make sense.
                </span>
              </h1>
              <p className="mt-8 max-w-lg text-lg sm:text-xl leading-relaxed text-[var(--muted)] font-medium">
                Track the little spends, plan for the big things, and spend less time figuring out where it all went.
              </p>
              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--blue-dark)] px-8 py-3.5 text-sm font-semibold text-white shadow-sm hover:scale-[1.02] hover:bg-[var(--blue-dark)] active:scale-[0.98] transition-all duration-200"
                >
                  Get started
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="#preview"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('preview')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--line)] bg-white px-8 py-3.5 text-sm font-semibold text-[var(--ink)] shadow-sm hover:bg-[var(--background)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
                >
                  Explore the demo
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.8, rotate: 5 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="lg:col-span-5"
            >
              <div className="relative mx-auto max-w-md lg:max-w-none">
                {/* Decorative Elements */}
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute -top-10 -right-10 h-32 w-32 bg-[var(--mint)] opacity-20 blur-3xl rounded-full"
                />
                <motion.div
                  animate={{ y: [0, 10, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                  className="absolute -bottom-10 -left-10 h-40 w-40 bg-[var(--coral)] opacity-10 blur-3xl rounded-full"
                />

                <div className="relative flex justify-center items-center">
                  <div className="w-full max-w-[400px] aspect-square rounded-[40px] flex items-center justify-center p-8">
                    <svg
                      viewBox="0 0 520 390"
                      className="w-full h-auto drop-shadow-2xl"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient id="wallet-cover" x2=".9" y2="1">
                          <stop stopColor="#fbc5ca" />
                          <stop offset="1" stopColor="#f09cae" />
                        </linearGradient>
                      </defs>

                      <ellipse
                        cx="264"
                        cy="335"
                        rx="151"
                        ry="24"
                        fill="#739bc8"
                        opacity=".22"
                      />

                      <circle cx="272" cy="187" r="153" fill="#eaf3ff" />

                      <circle
                        cx="272"
                        cy="187"
                        r="171"
                        fill="none"
                        stroke="#94b8dc"
                        strokeDasharray="4 9"
                        strokeWidth="2"
                      />

                      <path
                        d="M82 80q0 23 24 25-24 3-24 25-4-22-25-25 21-2 25-25Zm352 132q1 24 25 26-24 3-25 26-3-23-26-26 23-2 26-26Z"
                        fill="#6791c1"
                      />

                      <path
                        d="M408 47q1 16 17 18-16 2-17 18-2-16-18-18 16-2 18-18ZM113 263q1 14 15 16-14 1-15 15-2-14-15-15 13-2 15-16Z"
                        fill="#dc879d"
                      />

                      {/* Wallet - enlarged independently by 15% */}
                      <g transform="rotate(-13 265 216)">
                        <g transform="translate(265 216) scale(1.3) translate(-265 -216)">

                          <rect
                            x="146"
                            y="146"
                            width="244"
                            height="156"
                            rx="32"
                            fill="#ce8197"
                          />

                          <rect
                            x="206"
                            y="91"
                            width="156"
                            height="107"
                            rx="15"
                            fill="#96cfbf"
                            transform="rotate(12 284 144)"
                          />

                          <rect
                            x="184"
                            y="105"
                            width="159"
                            height="103"
                            rx="15"
                            fill="#ffe1a8"
                            stroke="#e5b774"
                            strokeWidth="3"
                            transform="rotate(-8 264 157)"
                          />

                          <circle
                            cx="262"
                            cy="141"
                            r="18"
                            fill="none"
                            stroke="#bd8c45"
                            strokeWidth="2"
                          />

                          <path
                            d="M255 135h14m-14 5h14m-12-5c10 0 9 11 0 10l10 9"
                            stroke="#a36f31"
                            strokeWidth="2"
                            fill="none"
                            strokeLinecap="round"
                          />

                          <rect
                            x="146"
                            y="167"
                            width="244"
                            height="147"
                            rx="30"
                            fill="url(#wallet-cover)"
                            stroke="#d4849a"
                            strokeWidth="2"
                          />

                          <rect
                            x="157"
                            y="178"
                            width="222"
                            height="125"
                            rx="22"
                            fill="none"
                            stroke="#fff1f2"
                            strokeWidth="2"
                            strokeDasharray="4 6"
                          />

                          <path
                            d="M210 218c-14-11-28 9 5 28 34-20 20-40 5-28l-5 5Z"
                            fill="#fff1f2"
                          />

                          <rect
                            x="334"
                            y="212"
                            width="64"
                            height="42"
                            rx="15"
                            fill="#e291a6"
                            stroke="#c77891"
                            strokeWidth="2"
                          />

                          <circle
                            cx="353"
                            cy="233"
                            r="7"
                            fill="#fff3df"
                          />

                        </g>
                      </g>

                      {/* Coin - unchanged */}
                      <g transform="rotate(16 373 103)">
                        <circle cx="373" cy="103" r="35" fill="#e6b474" />

                        <circle
                          cx="369"
                          cy="99"
                          r="33"
                          fill="#ffe0a7"
                          stroke="#edbd7d"
                          strokeWidth="3"
                        />

                        <circle
                          cx="369"
                          cy="99"
                          r="24"
                          fill="none"
                          stroke="#cb9854"
                          strokeWidth="2"
                        />

                        <text
                          x="369"
                          y="108"
                          textAnchor="middle"
                          fill="#8c5d2e"
                          fontSize="26"
                          fontWeight="bold"
                        >
                          ₹
                        </text>
                      </g>
                    </svg>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 hidden sm:block"
        >
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="w-6 h-10 border-2 border-[var(--line)] rounded-full flex justify-center p-1"
          >
            <div className="w-1 h-2 bg-[var(--muted)] rounded-full" />
          </motion.div>
        </motion.div>
      </section>

      {/* Section 2: Know more. Worry less. */}
      <section id="features" className="min-h-screen flex items-center py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <motion.div
            {...fadeInUp}
            className="max-w-xl"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">
              Designed for calm
            </p>
            <h2 className="mt-3 font-serif-display text-3xl sm:text-4xl lg:text-[48px] font-normal leading-tight text-[var(--ink)] tracking-tight">
              Know more. Worry less.
            </h2>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="initial"
            whileInView="whileInView"
            viewport={{ once: true, margin: "-50px" }}
            className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-3"
          >
            {[
              {
                icon: Wallet,
                title: "See every rupee",
                desc: "Log income and expenses in seconds with smart category suggestions and clear monthly totals.",
                color: "var(--blue-dark)"
              },
              {
                icon: PieChart,
                title: "Calm budget limits",
                desc: "Set category budgets and spot utilization shifts early with gentle visual progress bars.",
                color: "var(--mint)"
              },
              {
                icon: Target,
                title: "Goal-first savings",
                desc: "Create dedicated savings targets, track contributions, and watch momentum build.",
                color: "var(--coral)"
              },
            ].map((item) => (
              <motion.div
                key={item.title}
                variants={fadeInUp}
                whileHover={{ y: -8 }}
                className="group rounded-[32px] border border-[var(--line)] bg-white p-8 shadow-sm transition-all duration-300 hover:shadow-xl hover:border-[var(--muted)]"
              >
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--surface)] text-[var(--blue-dark)] transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-6 text-xl font-bold text-[var(--ink)] tracking-tight">
                  {item.title}
                </h3>
                <p className="mt-4 text-base leading-relaxed text-[var(--muted)]">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Section 3: Your money, in focus. */}
      <section
        id="preview"
        className="min-h-screen flex items-center border-y border-[var(--line)] bg-[var(--surface)] py-20 sm:py-24 overflow-hidden"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <motion.div
            {...fadeInUp}
            className="max-w-2xl"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">
              The workspace
            </p>
            <h2 className="mt-3 font-serif-display text-3xl sm:text-4xl lg:text-[48px] font-normal text-[var(--ink)] tracking-tight">
              Your money, in focus.
            </h2>
            <p className="mt-4 text-lg text-[var(--muted)]">
              Everything from cash flow to category breakdowns in one quiet,
              scannable dashboard.
            </p>
          </motion.div>

          {/* Embedded Dashboard Showcase Frame */}
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="mt-16 overflow-hidden rounded-[40px] border border-[var(--line)] bg-[var(--surface)] shadow-[0_32px_80px_-20px_rgba(22,36,31,0.2)]"
          >
            {/* Mock Window Bar */}
            <div className="flex items-center justify-between border-b border-[var(--line)] bg-white/80 px-6 py-4">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-[#FF5F57]" />
                <span className="h-3 w-3 rounded-full bg-[#FFBD2E]" />
                <span className="h-3 w-3 rounded-full bg-[#28C840]" />
              </div>
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-4 py-1.5 text-[11px] text-[var(--muted)]">
                  <span className="h-3 w-3 text-emerald-500">🔒</span>
                  spendsense.app/dashboard
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 h-[600px]">
              {/* Mini Sidebar Preview */}
              <div className="hidden lg:block lg:col-span-3 border-r border-[var(--line)] bg-white p-6">
                <BrandMark href={null} size="sm" />
                <div className="mt-8 space-y-2">
                  <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-widest text-[var(--muted)]">
                    Overview
                  </p>
                  <div className="rounded-xl bg-[var(--mint)] px-4 py-3 text-xs font-bold text-[var(--blue-dark)]">
                    Dashboard
                  </div>
                  <div className="rounded-xl px-4 py-3 text-xs font-medium text-[var(--muted)] hover:bg-[var(--surface)] transition-colors cursor-pointer">
                    Transactions
                  </div>
                  <div className="rounded-xl px-4 py-3 text-xs font-medium text-[var(--muted)] hover:bg-[var(--surface)] transition-colors cursor-pointer">
                    Budgets
                  </div>
                  <div className="rounded-xl px-4 py-3 text-xs font-medium text-[var(--muted)] hover:bg-[var(--surface)] transition-colors cursor-pointer">
                    Savings Goals
                  </div>
                </div>
              </div>

              {/* Main Preview Canvas */}
              <div className="lg:col-span-9 p-8 sm:p-10 space-y-8 bg-[var(--background)] overflow-y-auto custom-scrollbar">
                {/* Greeting Banner */}
                <div className="relative overflow-hidden rounded-3xl border border-[var(--line)] bg-white p-8">
                  <div className="relative z-10">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--muted)]">
                      Morning brief
                    </p>
                    <p className="mt-2 font-serif-display text-3xl text-[var(--ink)]">
                      Good morning, Rida.
                    </p>
                  </div>
                  <div
                    aria-hidden="true"
                    className="absolute -right-6 -top-6 h-48 w-48 rounded-full opacity-20 blur-2xl"
                    style={{
                      background: "radial-gradient(circle, var(--blue-dark) 0%, transparent 70%)",
                    }}
                  />
                </div>

                {/* KPI Preview Cards */}
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                  {[
                    { label: "Net Balance", value: "₹1,14,500", positive: true },
                    { label: "Income", value: "₹92,500", positive: true },
                    { label: "Expenses", value: "₹49,020", positive: false },
                  ].map((kpi) => (
                    <div
                      key={kpi.label}
                      className="rounded-2xl border border-[var(--line)] bg-white p-6 shadow-sm"
                    >
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
                        {kpi.label}
                      </p>
                      <p className="mt-3 text-2xl font-bold tabular-nums text-[var(--ink)]">
                        {kpi.value}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Simplified Chart Preview */}
                <div className="rounded-3xl border border-[var(--line)] bg-white p-8">
                  <div className="flex items-center justify-between mb-8">
                    <p className="text-sm font-bold text-[var(--ink)]">Monthly Activity</p>
                    <div className="flex gap-4">
                      <div className="flex items-center gap-2 text-[10px] font-bold text-[var(--muted)]">
                        <span className="w-2.5 h-2.5 rounded-full bg-[var(--blue-dark)]" />
                        INCOME
                      </div>
                      <div className="flex items-center gap-2 text-[10px] font-bold text-[var(--muted)]">
                        <span className="w-2.5 h-2.5 rounded-full bg-[var(--coral)]" />
                        EXPENSES
                      </div>
                    </div>
                  </div>
                  <div className="flex h-40 items-end justify-between gap-4">
                    {[40, 60, 45, 80, 55, 75, 50, 90].map((h, i) => (
                      <div key={i} className="flex-1 flex gap-1 items-end h-full">
                        <motion.div
                          initial={{ height: 0 }}
                          whileInView={{ height: `${h}%` }}
                          transition={{ duration: 1, delay: i * 0.1 }}
                          className="flex-1 bg-[var(--blue-dark)] rounded-t-lg"
                        />
                        <motion.div
                          initial={{ height: 0 }}
                          whileInView={{ height: `${h * 0.6}%` }}
                          transition={{ duration: 1, delay: i * 0.1 + 0.2 }}
                          className="flex-1 bg-[var(--coral)] rounded-t-lg opacity-80"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Section 6: Security */}
      <section
        id="security"
        className="min-h-screen flex items-center border-t border-[var(--line)] bg-white py-20 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:items-center">
            <motion.div
              {...fadeInUp}
              className="lg:col-span-5"
            >
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--surface)] text-[var(--blue-dark)] shadow-inner">
                <ShieldCheck className="h-7 w-7" />
              </div>
              <p className="mt-8 text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--muted)]">
                Privacy &amp; security
              </p>
              <h2 className="mt-4 font-serif-display text-4xl sm:text-5xl font-normal text-[var(--ink)] tracking-tight">
                Your money. <br />
                Your data.
              </h2>
              <p className="mt-6 text-lg leading-relaxed text-[var(--muted)]">
                Built on Firebase Authentication and owner-scoped Firestore
                storage so your financial history stays strictly yours.
              </p>

              <div className="mt-10 flex gap-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[var(--blue-dark)]">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  Verified Privacy
                </div>
                <div className="flex items-center gap-2 text-sm font-bold text-[var(--blue-dark)]">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  End-to-End Encryption
                </div>
              </div>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="initial"
              whileInView="whileInView"
              viewport={{ once: true }}
              className="lg:col-span-7 space-y-6"
            >
              {[
                {
                  icon: Lock,
                  title: "Protected Authentication",
                  desc: "Military-grade sign-in with Google OAuth and verified server-side tokens.",
                },
                {
                  icon: ShieldCheck,
                  title: "Owner-scoped storage",
                  desc: "Every transaction and budget is tied directly to your unique, private ID.",
                },
                {
                  icon: Sparkles,
                  title: "No Data Sharing",
                  desc: "We don't sell your data or use it to train external AI models. Period.",
                },
              ].map((row) => (
                <motion.div
                  key={row.title}
                  variants={fadeInUp}
                  whileHover={{ x: 10 }}
                  className="group flex items-center gap-6 p-6 rounded-[32px] border border-[var(--line)] bg-white transition-all duration-300 hover:shadow-lg hover:border-[var(--muted)]"
                >
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface)] text-[var(--blue-dark)] group-hover:scale-110 transition-transform">
                    <row.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[var(--ink)] tracking-tight">
                      {row.title}
                    </h3>
                    <p className="mt-1 text-base text-[var(--muted)] leading-relaxed">
                      {row.desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--line)] bg-[var(--surface)] py-16">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-8 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <BrandMark href="/" size="md" />
            <span className="text-sm font-medium text-[var(--muted)]">
              © {new Date().getFullYear()} SpendSense. All rights reserved.
            </span>
          </div>
          <div className="flex items-center gap-8 text-sm font-bold text-[var(--muted)]">
            <a href="#features" className="hover:text-[var(--ink)] transition-colors">Features</a>
            <a href="#security" className="hover:text-[var(--ink)] transition-colors">Security</a>
            <Link href="/login" className="hover:text-[var(--ink)] transition-colors">Sign in</Link>
            <Link href="/register" className="text-[var(--blue-dark)] hover:opacity-80 transition-opacity">Get started</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
