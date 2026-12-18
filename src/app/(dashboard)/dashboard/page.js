"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";

export default function DashboardPage() {
  const { user } = useAuth();
  const [showWelcome, setShowWelcome] = useState(false);

  useEffect(() => {
    if (user) {
      setShowWelcome(true);
    }
  }, [user]);

  if (!showWelcome) {
    return null;
  }

  const displayName =
    user?.displayName || user?.email?.split("@")[0] || "Member";

  return (
    <div className="min-h-screen bg-[var(--surface)] text-[var(--ink)] p-4 lg:p-8">
      <div className="max-w-3xl mx-auto text-center">
        <h1 className="mt-8 text-4xl font-serif-display text-[var(--blue-dark)] tracking-tight">
          Welcome back, {displayName}!
        </h1>
        <p className="mt-4 text-lg text-[var(--muted)] max-w-2xl mx-auto">
          Your SpendSense workspace is ready. Use the dashboard to track your finances and stay on top of your goals.
        </p>
      </div>
    </div>
  );
}