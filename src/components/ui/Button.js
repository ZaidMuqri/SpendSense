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
      "bg-[#18664E] text-white hover:bg-[#12503D] shadow-sm active:scale-[0.99]",
    secondary:
      "bg-[#F6F3EA] text-[#16241F] border border-[#E6E2D6] hover:bg-[#EDE8DA]",
    outline:
      "bg-white text-[#16241F] border border-[#E6E2D6] hover:bg-[#FAF7F2] hover:border-[#D6D0C0]",
    ghost:
      "text-[#4B6057] hover:bg-[#F3F0E7] hover:text-[#16241F]",
    soft:
      "bg-[#E6F0EC] text-[#18664E] hover:bg-[#D8E8E2]",
    danger:
      "bg-[#B36E5F] text-white hover:bg-[#9B5B4D] shadow-sm",
    "danger-outline":
      "bg-white text-[#B36E5F] border border-[#E6D4CF] hover:bg-[#FBF1EF]",
    success:
      "bg-[#18664E] text-white hover:bg-[#12503D]",
  };

  const sizes = {
    small: "h-8 px-3 text-xs rounded-full gap-1.5",
    sm: "h-8 px-3 text-xs rounded-full gap-1.5",
    medium: "h-10 px-4 text-sm rounded-full gap-2",
    large: "h-11 px-6 text-sm rounded-full gap-2",
  };

  const classes = cn(
    "inline-flex items-center justify-center font-medium transition-all duration-150 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18664E]/40 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none",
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
