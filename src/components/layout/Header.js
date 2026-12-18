"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, Bell, Menu, Plus, CheckCheck } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { notificationService } from "@/services/notifications";
import { Button } from "@/components/ui/Button";
import { formatRelativeDate } from "@/lib/utils";

export function Header({ title, onMenuOpen, onAddTransaction }) {
  const { user } = useAuth();
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const popoverRef = useRef(null);

  useEffect(() => {
    if (!user) return;
    let active = true;
    async function loadNotifs() {
      try {
        const items = await notificationService.getByUser(user.uid, {
          limitCount: 8,
        });
        if (!active) return;
        setNotifications(items);
        setUnreadCount(items.filter((n) => !n.read).length);
      } catch {
        // Silently ignore if notifications index isn't populated yet
      }
    }
    loadNotifs();
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    function handleOutside(e) {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    }
    if (notifOpen) {
      document.addEventListener("mousedown", handleOutside);
    }
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [notifOpen]);

  const handleMarkAllRead = async () => {
    if (!user) return;
    try {
      await notificationService.markAllAsRead(user.uid);
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch {
      // ignore
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    router.push(
      q ? `/transactions?q=${encodeURIComponent(q)}` : "/transactions"
    );
  };

  const monthLabel = new Date().toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 bg-var(--surface) text-var(--ink) px-4 lg:px-8">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onMenuOpen}
          className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--blue-dark)] hover:text-white transition-colors cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2.5 min-w-0">
          <h1 className="text-sm font-semibold text-[var(--ink)] truncate">
            {title}
          </h1>
          <span className="hidden sm:inline-block text-[var(--muted)]">·</span>
          <span className="hidden sm:inline-block text-xs text-[var(--muted)]">
            {monthLabel}
          </span>
        </div>
      </div>
    </header>
  );
}
