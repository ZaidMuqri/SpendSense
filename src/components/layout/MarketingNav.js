"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Menu, X, ArrowRight } from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";

export function MarketingNav() {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleCancel = (e) => {
      e.preventDefault();
      setOpen(false);
    };
    dialog.addEventListener("cancel", handleCancel);
    return () => dialog.removeEventListener("cancel", handleCancel);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-[#E6E2D6] bg-[#FAF7F2]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandMark href="/" size="md" />

        <nav aria-label="Primary" className="hidden md:flex items-center gap-8">
          <a
            href="#features"
            className="text-sm font-medium text-[#4B6057] hover:text-[#16241F] transition-colors"
          >
            Features
          </a>
          <a
            href="#preview"
            className="text-sm font-medium text-[#4B6057] hover:text-[#16241F] transition-colors"
          >
            Overview
          </a>
          <a
            href="#security"
            className="text-sm font-medium text-[#4B6057] hover:text-[#16241F] transition-colors"
          >
            Security
          </a>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/login"
            className="rounded-full px-4 py-2 text-sm font-medium text-[#16241F] hover:bg-[#EFECE3] transition-colors"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#18664E] px-5 py-2 text-sm font-medium text-white shadow-sm hover:bg-[#12503D] transition-colors"
          >
            Get started
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          aria-expanded={open}
          className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E6E2D6] bg-white text-[#16241F] cursor-pointer"
        >
          <Menu className="h-4 w-4" />
        </button>
      </div>

      {/* Mobile navigation modal drawer */}
      <dialog
        ref={dialogRef}
        aria-label="Site navigation"
        onClick={(e) => {
          if (e.target === dialogRef.current) setOpen(false);
        }}
        className="spendsense-drawer md:hidden"
      >
        <div className="flex h-[100dvh] w-[min(19rem,84vw)] flex-col justify-between bg-[#FAF7F2] border-r border-[#E6E2D6] p-5 shadow-2xl">
          <div>
            <div className="flex items-center justify-between pb-5 border-b border-[#E6E2D6]">
              <BrandMark href="/" size="md" />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#4B6057] hover:bg-[#EFECE3] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ul className="mt-5 space-y-1">
              {[
                { label: "Features", href: "#features" },
                { label: "Overview", href: "#preview" },
                { label: "Security", href: "#security" },
              ].map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-xl px-3 py-2.5 text-sm font-medium text-[#16241F] hover:bg-[#EFECE3]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5 pt-5 border-t border-[#E6E2D6]">
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="flex w-full items-center justify-center rounded-full border border-[#E6E2D6] bg-white px-4 py-2.5 text-sm font-medium text-[#16241F]"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              onClick={() => setOpen(false)}
              className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[#18664E] px-4 py-2.5 text-sm font-medium text-white"
            >
              Get started <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </dialog>
    </header>
  );
}

