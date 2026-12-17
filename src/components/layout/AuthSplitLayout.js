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
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#FAF7F2] text-[#16241F]">
      {/* Left Form Column */}
      <div className="flex min-h-screen flex-col justify-between px-6 py-6 sm:px-10 lg:px-14">
        <div className="flex items-center justify-between">
          <BrandMark href="/" size="md" />
          {topActionHref && topActionLabel && (
            <Link
              href={topActionHref}
              className="text-xs font-medium text-[#4B6057] hover:text-[#18664E] transition-colors"
            >
              {topActionLabel}
            </Link>
          )}
        </div>

        <div className="mx-auto w-full max-w-[400px] py-10">
          {eyebrow && (
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#3D876E]">
              {eyebrow}
            </p>
          )}
          <h1 className="mt-2 font-serif-display text-3xl sm:text-4xl font-normal text-[#16241F]">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-2 text-sm text-[#5A6B63]">{subtitle}</p>
          )}

          <div className="mt-7">{children}</div>
        </div>

        <div className="flex items-center justify-between text-xs text-[#7D8A83]">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 hover:text-[#16241F] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to home
          </Link>
          <span>Secured by Firebase</span>
        </div>
      </div>

      {/* Right Artwork Showcase Column */}
      <div className="hidden lg:block p-4">
        <div className="relative h-full min-h-[640px] w-full overflow-hidden rounded-3xl border border-[#E6E2D6] bg-[#F4F1E8]">
          <Image
            src="/images/hero-emerald-orb.jpg"
            alt="SpendSense emerald orbital sculpture"
            fill
            priority
            sizes="50vw"
            className="object-cover"
          />
          <div className="absolute inset-x-7 bottom-7 rounded-2xl border border-white/70 bg-white/85 p-6 backdrop-blur-md shadow-lg">
            <p className="font-serif-display text-2xl text-[#16241F]">
              {showcaseTitle}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-[#4B6057]">
              {showcaseSubtitle}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

