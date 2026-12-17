"use client";

import * as React from "react";
import NextLink from "next/link";
import { cn } from "@/lib/utils/cn";

export function Link({ className, ...props }) {
  return (
    <NextLink
      {...props}
      className={cn(
        "text-primary underline-offset-4 hover:underline transition-colors",
        className
      )}
    />
  );
}

export default Link;
