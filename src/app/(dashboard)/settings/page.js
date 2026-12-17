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
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#3D876E]">
          Preferences
        </p>
        <h2 className="mt-1 font-serif-display text-3xl font-normal text-[#16241F]">
          Settings
        </h2>
        <p className="mt-1 text-sm text-[#5A6B63]">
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
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#18664E] text-sm font-semibold text-white">
                  {initials || "S"}
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#16241F]">
                    {displayName}
                  </p>
                  <p className="text-xs text-[#6C7B74]">{user?.email || ""}</p>
                </div>
              </div>
              <Link
                href="/settings/profile"
                className="inline-flex items-center justify-center rounded-full border border-[#E6E2D6] bg-white px-4 py-2 text-xs font-medium text-[#16241F] hover:bg-[#FAF7F2] transition-colors"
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
                  className="h-11 w-full rounded-xl border border-[#E4DFD3] bg-white px-3.5 text-sm text-[#16241F] focus:outline-none focus:border-[#18664E]"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} — {c.name} ({getCurrencySymbol(c.code)})
                    </option>
                  ))}
                </select>
                <p className="text-xs text-[#6C7B74]">
                  Used across dashboard totals, charts, budgets, and reports.
                </p>
              </div>

              <div className="rounded-xl border border-[#E6E2D6] bg-[#FAF7F2] p-4 flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-[#6C7B74]">
                  Preview format
                </span>
                <span className="text-base font-semibold tabular-nums text-[#18664E]">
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
            <CardContent className="divide-y divide-[#EFECE3] p-0">
              <Link
                href="/reports"
                className="flex items-center justify-between px-6 py-4 hover:bg-[#FAF7F2] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E6F0EC] text-[#18664E]">
                    <Download className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-[#16241F]">
                      Export data
                    </p>
                    <p className="text-xs text-[#6C7B74]">
                      Download CSV or PDF statements
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[#8E9B95]" />
              </Link>

              <div className="flex items-center justify-between px-6 py-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F6F3EA] text-[#4B6057]">
                    <Globe className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-[#16241F]">
                      Language
                    </p>
                    <p className="text-xs text-[#6C7B74]">English (Default)</p>
                  </div>
                </div>
              </div>

              <Link
                href="/settings/profile"
                className="flex items-center justify-between px-6 py-4 hover:bg-[#FAF7F2] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F6F3EA] text-[#4B6057]">
                    <User className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-[#16241F]">
                      Profile details
                    </p>
                    <p className="text-xs text-[#6C7B74]">
                      Update display name &amp; info
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[#8E9B95]" />
              </Link>
            </CardContent>
          </Card>

          <Card className="border-[#E6D4CF] bg-[#FBF1EF]/40">
            <CardHeader>
              <CardTitle className="text-[#16241F]">Session</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-[#5A6B63] mb-4">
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
