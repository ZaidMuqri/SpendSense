"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  Target,
  BarChart3,
  FileText,
  Sparkles,
  MessageSquare,
  Settings,
  User,
  LogOut,
  X,
} from "lucide-react";
import { NAVIGATION } from "@/constants";
import { BrandMark } from "@/components/ui/BrandMark";
import { cn } from "@/lib/utils/cn";

const ICON_MAP = {
  LayoutDashboard,
  List: ArrowLeftRight,
  CreditCard: Wallet,
  PiggyBank: Target,
  BarChart: BarChart3,
  FileText,
  Sparkles,
  Bot: MessageSquare,
  Settings,
  User,
};

function SidebarNavContent({ user, onLogout, onNavigate }) {
  const pathname = usePathname();

  const groups = {};
  NAVIGATION.forEach((item) => {
    if (!groups[item.group]) groups[item.group] = [];
    groups[item.group].push(item);
  });

  const displayName =
    user?.displayName || user?.email?.split("@")[0] || "Member";

  const initials = displayName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex h-full min-h-0 flex-col bg-[var(--surface-secondary)] text-[var(--ink)]">
      {/* Brand */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-var(--line) px-5">
        <BrandMark href="/dashboard" size="md" />
      </div>

      {/* Navigation - independently scrollable */}
      <nav
        aria-label="Dashboard navigation"
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-5 space-y-6"
      >
        {Object.entries(groups).map(([group, items]) => (
          <div key={group}>
            <h2 className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">
              {group}
            </h2>

            <ul className="space-y-0.5">
              {items.map((item) => {
                const Icon = ICON_MAP[item.icon];

                const active =
                  item.href === "/dashboard"
                    ? pathname === "/dashboard"
                    : pathname === item.href ||
                    (item.href !== "/settings" &&
                      pathname?.startsWith(item.href));

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                        active
                          ? "bg-[var(--surface)] text-[var(--blue-dark)] shadow-[inset_0_0_0_1px_rgba(85,127,174,0.12)]"
                          : "text-[var(--muted)] hover:bg-[var(--blue-dark)] hover:text-[var(--ink)]"
                      )}
                    >
                      {Icon && (
                        <Icon
                          className={cn(
                            "h-4 w-4 shrink-0",
                            active
                              ? "text-[var(--blue-dark)]"
                              : "text-[var(--muted)]"
                          )}
                        />
                      )}

                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Fixed bottom user section */}
      <div className="shrink-0 border-t border-var(--line) bg-[var(--surface)] p-3.5 space-y-2">
        <Link
          href="/settings/profile"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-[var(--background)]"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--blue-dark)] text-xs font-semibold text-white">
            {initials || "S"}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-[var(--ink)]">
              {displayName}
            </p>

            <p className="truncate text-xs text-[var(--muted)]">
              {user?.email || ""}
            </p>
          </div>
        </Link>

        <button
          type="button"
          onClick={onLogout}
          className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[var(--muted)] transition-colors hover:bg-[rgba(244,164,164,0.15)] hover:text-[var(--coral)]"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );
}

export function Sidebar({ user, onLogout, mobileOpen, onMobileClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (mobileOpen) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [mobileOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (e) => {
      e.preventDefault();
      onMobileClose?.();
    };

    dialog.addEventListener("cancel", handleCancel);

    return () => dialog.removeEventListener("cancel", handleCancel);
  }, [onMobileClose]);

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden h-dvh w-64 flex-col overflow-hidden border-r border-var(--line) bg-[var(--surface)] lg:flex">
        <SidebarNavContent user={user} onLogout={onLogout} />
      </aside>

      {/* Mobile / Tablet native modal drawer */}
      <dialog
        ref={dialogRef}
        aria-label="Navigation menu"
        onClick={(e) => {
          if (e.target === dialogRef.current) onMobileClose?.();
        }}
        className="spendsense-drawer lg:hidden"
      >
        <div className="relative flex h-dvh w-[min(19rem,84vw)] flex-col overflow-hidden border-r border-var(--line) bg-[var(--surface)] shadow-2xl">
          <button
            type="button"
            onClick={onMobileClose}
            aria-label="Close navigation menu"
            className="absolute right-3 top-4 z-10 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--muted)] hover:bg-[var(--background)]"
          >
            <X className="h-4 w-4" />
          </button>

          <SidebarNavContent
            user={user}
            onLogout={onLogout}
            onNavigate={onMobileClose}
          />
        </div>
      </dialog>
    </>
  );
}