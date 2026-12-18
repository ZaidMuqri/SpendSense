"use client";

import Link from "next/link";
import { cn } from "@/lib/utils/cn";

export function BrandMark({ href = "/", size = "md", showWordmark = true, className }) {
  const sizes = {
    sm: { box: "w-7 h-7 rounded-lg", icon: "w-4 h-4", text: "text-base" },
    md: { box: "w-8 h-8 rounded-xl", icon: "w-4 h-4", text: "text-lg" },
    lg: { box: "w-10 h-10 rounded-xl", icon: "w-5 h-5", text: "text-xl" },
  };
  const s = sizes[size] || sizes.md;

  const content = (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "inline-flex items-center justify-center bg-[var(--blue-dark)] text-white shadow-sm shrink-0",
          s.box
        )}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={s.icon}
        >
          <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M14.7 9.2C14.1 8.4 13.1 8 12 8C10.3 8 9 9 9 10.3C9 11.7 10.4 12.1 12.1 12.4C13.8 12.7 15 13.2 15 14.6C15 15.9 13.6 16.8 11.9 16.8C10.5 16.8 9.4 16.2 8.8 15.3"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {showWordmark && (
        <span className={cn("font-semibold tracking-tight text-[var(--ink)]", s.text)}>
          SpendSense
        </span>
      )}
    </span>
  );

  if (href) {
    return (
      <Link href={href} className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--blue-dark)] rounded-lg">
        {content}
      </Link>
    );
  }

  return content;
}

