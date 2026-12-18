"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useSpring } from "framer-motion";
import { Menu, X, ArrowRight } from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";

export function MarketingNav() {
  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const dialogRef = useRef(null);

  useEffect(() => {
    const sections = ["features", "preview", "security"];
    const observerOptions = {
      root: null,
      rootMargin: "-40% 0px -40% 0px",
      threshold: 0,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    }, observerOptions);

    sections.forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  const scrollToSection = (e, id) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
      setOpen(false);
    }
  };

  const navLinks = [
    { label: "Features", id: "features" },
    { label: "Overview", id: "preview" },
    { label: "Security", id: "security" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[#E6E2D6] bg-[#FAF7F2]/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandMark href="/" size="md" />

        <nav aria-label="Primary" className="hidden md:flex items-center gap-1 p-1 rounded-full border border-[#E6E2D6] bg-white/50">
          {navLinks.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => scrollToSection(e, link.id)}
              className={`relative px-4 py-1.5 text-sm font-medium transition-colors duration-200 rounded-full ${
                activeSection === link.id ? "text-[var(--blue-dark)]" : "text-[#4B6057] hover:text-[#16241F]"
              }`}
            >
              {activeSection === link.id && (
                <motion.div
                  layoutId="activeNav"
                  className="absolute inset-0 bg-[#EFECE3] rounded-full -z-10"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              {link.label}
            </a>
          ))}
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
              {navLinks.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => scrollToSection(e, item.id)}
                    className={`block rounded-xl px-3 py-2.5 text-sm font-medium ${
                      activeSection === item.id ? "bg-[#EFECE3] text-[#18664E]" : "text-[#16241F] hover:bg-[#EFECE3]"
                    }`}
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
