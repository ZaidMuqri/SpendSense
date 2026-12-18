"use client";

import * as React from "react";
import { cn } from "@/lib/utils/cn";

export function Label({ className, ...props }) {
  return (
    <label
      className={cn(
        "block text-xs font-medium tracking-wide text-[var(--muted)]",
        className
      )}
      {...props}
    />
  );
}
