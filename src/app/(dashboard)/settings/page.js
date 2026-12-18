"use client";

import { useState } from "react";
import Link from "next/link";
import { User, Download, Globe, ChevronRight, LogOut } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { CURRENCIES, DEFAULT_CURRENCY } from "@/constants";
import { formatCurrency, getCurrencySymbol } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Label } from "@/components/ui/Label";

export default function SettingsPage() {
  const { user, signOut } = useAuth();
  const [currency, setCurrency] = useState(() => {
    if (typeof window === "undefined") return DEFAULT_CURRENCY;
    return localStorage.getItem("spendsense_currency") || DEFAULT_CURRENCY;
  });

  const handleCurrencyChange = (e) => {
    const code = e.target.value;
    setCurrency(code);
    localStorage.setItem("spendsense_currency", code);
    toast.success(`Currency updated to ${code}`);
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch {
      toast.error("Sign out failed");
    }
  };

  const displayName = user?.displayName || user?.email?.split("@")[0] || "Member";
  const initials = displayName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--blue-dark)]">
          Preferences
        </p>
        <h2 className="mt-1 font-serif-display text-3xl font-normal text-[var(--ink)]">
          Settings
        </h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Configure your display currency, profile, and account actions.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          {/* Profile Card */}
          <Card>
            <CardHeader>
              <CardTitle>Account profile</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--blue-dark)] text-sm font-semibold text-white">
                  {initials || "S"}
                </div>
                <div>
                  <p className="text-sm font-semibold text-[var(--ink)]">
                    {displayName}
                  </p>
                  <p className="text-xs text-[var(--muted)]">{user?.email || ""}</p>
                </div>
              </div>
              <Link
                href="/settings/profile"
                className="inline-flex items-center justify-center rounded-full border border-[var(--line)] bg-white px-4 py-2 text-xs font-medium text-[var(--ink)] hover:bg-[var(--background)] transition-colors"
              >
                Edit profile
              </Link>
            </CardContent>
          </Card>

          {/* Currency Card */}
          <Card>
            <CardHeader>
              <CardTitle>Currency &amp; formatting</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="currency">Default Display Currency</Label>
                <select
                  id="currency"
                  value={currency}
                  onChange={handleCurrencyChange}
                  className="h-11 w-full rounded-xl border border-[var(--sand)] bg-white px-3.5 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--blue-dark)]"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} — {c.name} ({getCurrencySymbol(c.code)})
                    </option>
                  ))}
                </select>
                <p className="text-xs text-[var(--muted)]">
                  Used across dashboard totals, charts, budgets, and reports.
                </p>
              </div>

              <div className="rounded-xl border border-[var(--line)] bg-[var(--background)] p-4 flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-[var(--muted)]">
                  Preview format
                </span>
                <span className="text-base font-semibold tabular-nums text-[var(--blue-dark)]">
                  {formatCurrency(12500.5, currency)}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5 lg:col-span-5">
          <Card>
            <CardHeader>
              <CardTitle>Workspace shortcuts</CardTitle>
            </CardHeader>
            <CardContent className="divide-y divide-[var(--line)] p-0">
              <Link
                href="/reports"
                className="flex items-center justify-between px-6 py-4 hover:bg-[var(--background)] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--background)] text-[var(--blue-dark)]">
                    <Download className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-[var(--ink)]">
                      Export data
                    </p>
                    <p className="text-xs text-[var(--muted)]">
                      Download CSV or PDF statements
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[var(--muted)]" />
              </Link>

              <div className="flex items-center justify-between px-6 py-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--background)] text-[var(--muted)]">
                    <Globe className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-[var(--ink)]">
                      Language
                    </p>
                    <p className="text-xs text-[var(--muted)]">English (Default)</p>
                  </div>
                </div>
              </div>

              <Link
                href="/settings/profile"
                className="flex items-center justify-between px-6 py-4 hover:bg-[var(--background)] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--background)] text-[var(--muted)]">
                    <User className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-[var(--ink)]">
                      Profile details
                    </p>
                    <p className="text-xs text-[var(--muted)]">
                      Update display name &amp; info
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[var(--muted)]" />
              </Link>
            </CardContent>
          </Card>

          <Card className="border-[var(--sand)] bg-[var(--background)]/40">
            <CardHeader>
              <CardTitle className="text-[var(--ink)]">Session</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-[var(--muted)] mb-4">
                Sign out of your SpendSense session on this browser.
              </p>
              <Button
                variant="danger"
                onClick={handleSignOut}
                className="w-full"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
