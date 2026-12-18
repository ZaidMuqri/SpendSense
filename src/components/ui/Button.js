"use client";

import * as React from "react";
import { cn } from "@/lib/utils/cn";

export function Button({
  className,
  variant = "default",
  size = "medium",
  disabled,
  type = "button",
  asChild = false,
  ...props
}) {
  const Comp = asChild ? React.Fragment : "button";

  const variants = {
    default:
      "bg-[var(--blue-dark)] text-white hover:bg-[var(--blue-dark)] shadow-sm active:scale-[0.99]",
    secondary:
      "bg-[var(--background)] text-[var(--ink)] border border-[var(--line)] hover:bg-[var(--line)]",
    outline:
      "bg-white text-[var(--ink)] border border-[var(--line)] hover:bg-[var(--background)] hover:border-[var(--line)]",
    ghost:
      "text-[var(--muted)] hover:bg-[var(--background)] hover:text-[var(--ink)]",
    soft:
      "bg-[var(--background)] text-[var(--blue-dark)] hover:bg-[var(--line)]",
    danger:
      "bg-[var(--coral)] text-white hover:bg-[var(--coral)] shadow-sm",
    "danger-outline":
      "bg-white text-[var(--coral)] border border-[var(--sand)] hover:bg-[var(--background)]",
    success:
      "bg-[var(--blue-dark)] text-white hover:bg-[var(--blue-dark)]",
  };

  const sizes = {
    small: "h-8 px-3 text-xs rounded-full gap-1.5",
    sm: "h-8 px-3 text-xs rounded-full gap-1.5",
    medium: "h-10 px-4 text-sm rounded-full gap-2",
    large: "h-11 px-6 text-sm rounded-full gap-2",
  };

  const classes = cn(
    "inline-flex items-center justify-center font-medium transition-all duration-150 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--blue-dark)]/40 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none",
    variants[variant] || variants.default,
    sizes[size] || sizes.medium,
    className
  );

  if (asChild) {
    return <Comp {...props} />;
  }

  return (
    <Comp
      type={type}
      className={classes}
      disabled={disabled}
      {...props}
    />
  );
}
