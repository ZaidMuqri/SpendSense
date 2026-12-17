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
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[#E6E2D6] bg-[#FAF7F2]/90 backdrop-blur-md px-4 lg:px-8">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onMenuOpen}
          className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E6E2D6] bg-white text-[#16241F] hover:bg-[#F3F0E7] transition-colors cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2.5 min-w-0">
          <h1 className="text-sm font-semibold text-[#16241F] truncate">
            {title}
          </h1>
          <span className="hidden sm:inline-block text-[#C9C3B5]">·</span>
          <span className="hidden sm:inline-block text-xs text-[#6C7B74]">
            {monthLabel}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <form onSubmit={handleSearchSubmit} className="relative hidden md:block">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#7D8A83]" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search transactions..."
            aria-label="Search transactions"
            className="h-9 w-52 lg:w-64 rounded-full border border-[#E6E2D6] bg-white pl-9 pr-3.5 text-xs text-[#16241F] placeholder:text-[#8E9B95] focus:outline-none focus:border-[#18664E] transition-colors"
          />
        </form>

        <div className="relative" ref={popoverRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((v) => !v)}
            aria-label="Notifications"
            aria-expanded={notifOpen}
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E6E2D6] bg-white text-[#4B6057] hover:bg-[#F3F0E7] hover:text-[#16241F] transition-colors cursor-pointer"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#B36E5F] ring-2 ring-white" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-[#E6E2D6] bg-white shadow-xl z-40 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-[#E6E2D6]">
                <span className="text-xs font-semibold text-[#16241F]">
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#18664E] hover:underline cursor-pointer"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-[#EFECE3]">
                {notifications.length === 0 ? (
                  <div className="px-4 py-8 text-center text-xs text-[#6C7B74]">
                    You&apos;re all caught up. No alerts right now.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`px-4 py-3 text-xs ${
                        n.read ? "bg-white" : "bg-[#FAF7F2]"
                      }`}
                    >
                      <p className="font-medium text-[#16241F]">{n.title}</p>
                      <p className="mt-0.5 text-[#5A6B63]">{n.body}</p>
                      {n.createdAt?.toDate && (
                        <p className="mt-1 text-[11px] text-[#8E9B95]">
                          {formatRelativeDate(n.createdAt.toDate())}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <Button
          size="small"
          onClick={onAddTransaction}
          className="h-9 px-3.5 sm:px-4 text-xs font-medium"
        >
          <Plus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Add transaction</span>
          <span className="sm:hidden">Add</span>
        </Button>
      </div>
    </header>
  );
}
