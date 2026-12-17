"use client";

import * as React from "react";
import { cn } from "@/lib/utils/cn";

export function Input({ className, type = "text", ...props }) {
  return (
    <input
      type={type}
      className={cn(
        "flex h-11 w-full rounded-xl border border-[#E4DFD3] bg-white px-3.5 py-2 text-sm text-[#16241F] placeholder:text-[#8E9B95] transition-colors focus-visible:outline-none focus-visible:border-[#18664E] focus-visible:ring-2 focus-visible:ring-[#18664E]/15 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}
