"use client";

import Image from "next/image";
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
          <Image
            src="/images/hero-emerald-orb.jpg"
            alt="SpendSense emerald orbital sculpture"
            fill
            priority
            sizes="50vw"
            className="object-cover"
          />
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

