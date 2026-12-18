"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";

export function AuthSplitLayout({
  eyebrow,
  title,
  subtitle,
  topActionHref,
  topActionLabel,
  showcaseTitle,
  showcaseSubtitle,
  children,
}) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[var(--background)] text-[var(--ink)]">
      {/* Left Form Column */}
      <div className="flex min-h-screen flex-col justify-between px-6 py-6 sm:px-10 lg:px-14">
        <div className="flex items-center justify-between">
          <BrandMark href="/" size="md" />

          {topActionHref && topActionLabel && (
            <Link
              href={topActionHref}
              className="text-xs font-medium text-[var(--muted)] hover:text-[var(--blue-dark)] transition-colors"
            >
              {topActionLabel}
            </Link>
          )}
        </div>

        <div className="mx-auto w-full max-w-[400px] py-10">
          {eyebrow && (
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--blue-dark)]">
              {eyebrow}
            </p>
          )}

          <h1 className="mt-2 font-serif-display text-3xl sm:text-4xl font-normal text-[var(--ink)]">
            {title}
          </h1>

          {subtitle && (
            <p className="mt-2 text-sm text-[var(--muted)]">{subtitle}</p>
          )}

          <div className="mt-7">{children}</div>
        </div>

        <div className="flex items-center justify-between text-xs text-[var(--muted)]">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 hover:text-[var(--ink)] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to home
          </Link>

          <span>Secured by Firebase</span>
        </div>
      </div>

      {/* Right Artwork Showcase Column */}
      <div className="hidden lg:block p-4">
        <div className="relative h-full min-h-[640px] w-full overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--background)]">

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
              <g transform="translate(265 216) scale(1.15) translate(-265 -216)">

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

          {/* Bottom Showcase Card */}
          <div className="absolute inset-x-7 bottom-7 rounded-2xl border border-white/70 bg-white/85 p-6 backdrop-blur-md shadow-lg">
            <p className="font-serif-display text-2xl text-[var(--ink)]">
              {showcaseTitle}
            </p>

            <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
              {showcaseSubtitle}
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}