"use client";

import * as React from "react";
import { cn } from "@/lib/utils/cn";

export function Input({ className, type = "text", ...props }) {
  return (
    <input
      type={type}
      className={cn(
        "flex h-11 w-full rounded-xl border border-[var(--sand)] bg-white px-3.5 py-2 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] transition-colors focus-visible:outline-none focus-visible:border-[var(--blue-dark)] focus-visible:ring-2 focus-visible:ring-[var(--blue-dark)]/15 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}
