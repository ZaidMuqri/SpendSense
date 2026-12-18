"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { AddTransactionModal } from "@/components/transactions/AddTransactionModal";

function getPageTitle(pathname) {
  const titles = {
    "/dashboard": "Overview",
    "/transactions": "Transactions",
    "/budgets": "Budgets",
    "/goals": "Savings Goals",
    "/analytics": "Analytics",
    "/reports": "Reports",
    "/insights": "AI Insights",
    "/assistant": "AI Assistant",
    "/settings": "Settings",
    "/settings/profile": "Profile",
  };

  return titles[pathname] || "Dashboard";
}

export default function DashboardLayout({ children }) {
  const { user, signOut, loading, initialized } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [addTxOpen, setAddTxOpen] = useState(false);

  useEffect(() => {
    if (initialized && !loading && !user) {
      router.replace("/login");
    }
  }, [initialized, loading, user, router]);

  useEffect(() => {
    const handleOpen = () => setAddTxOpen(true);

    window.addEventListener("spendsense:open-add-transaction", handleOpen);

    return () =>
      window.removeEventListener(
        "spendsense:open-add-transaction",
        handleOpen
      );
  }, []);

  // Close mobile navigation when navigating to another page
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  if (!initialized || loading || !user) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[var(--background)]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-[var(--blue-dark)] border-t-transparent" />
          <p className="text-xs font-medium text-[var(--muted)]">
            Preparing your workspace...
          </p>
        </div>
      </div>
    );
  }

  const handleLogout = async () => {
    await signOut();
    router.push("/login");
  };

  return (
    <div className="min-h-dvh bg-[var(--background)] text-[var(--ink)]">
      {/* Fixed Sidebar */}
      <Sidebar
        user={user}
        onLogout={handleLogout}
        mobileOpen={mobileMenuOpen}
        onMobileClose={() => setMobileMenuOpen(false)}
      />

      {/* Main application area */}
      <div className="flex min-h-dvh min-w-0 flex-col lg:ml-64">
        <Header
          title={getPageTitle(pathname)}
          onMenuOpen={() => setMobileMenuOpen(true)}
          onAddTransaction={() => setAddTxOpen(true)}
        />

        <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 lg:px-8 lg:py-7">
          {children}
        </main>
      </div>

      {/* Global Transaction Modal */}
      <AddTransactionModal
        open={addTxOpen}
        onClose={() => setAddTxOpen(false)}
      />
    </div>
  );
}