"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  TrendingUp,
  TrendingDown,
  Target,
  Sparkles,
  Plus,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { transactionService } from "@/services/transactions";
import { budgetService } from "@/services/budgets";
import { goalService } from "@/services/goals";
import { formatCurrency, formatDate, getStoredCurrency } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { CashFlowChart } from "@/components/charts/CashFlowChart";
import { SpendingDonutChart } from "@/components/charts/SpendingDonutChart";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function getSixMonthsAgoStr() {
  const d = new Date();
  d.setMonth(d.getMonth() - 5);
  d.setDate(1);
  return d.toISOString().slice(0, 10);
}

function isTxInCurrentMonth(txDate) {
  if (!txDate) return false;
  const now = new Date();
  const prefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  return String(txDate).startsWith(prefix);
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [currency] = useState(() => getStoredCurrency());
  const sixMonthsStart = useMemo(() => getSixMonthsAgoStr(), []);

  const fetchDashboardData = useCallback(async () => {
    if (!user?.uid) return null;
    const [txs, buds, goalsList] = await Promise.all([
      transactionService.getByUser(user.uid, {
        limitCount: 200,
        filters: { startDate: sixMonthsStart },
      }),
      budgetService.getByUser(user.uid),
      goalService.getByUser(user.uid),
    ]);
    return { txs, buds, goalsList };
  }, [user, sixMonthsStart]);

  const loadData = useCallback(async () => {
    if (!user?.uid) return;
    try {
      setLoading(true);
      setLoadError(null);
      const data = await fetchDashboardData();
      if (data) {
        setTransactions(data.txs);
        setBudgets(data.buds);
        setGoals(data.goalsList);
      }
    } catch (error) {
      const msg = error?.message || "Failed to load dashboard data";
      setLoadError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [user, fetchDashboardData]);

  useEffect(() => {
    if (!user?.uid) return;
    let active = true;
    fetchDashboardData()
      .then((data) => {
        if (!active || !data) return;
        setTransactions(data.txs);
        setBudgets(data.buds);
        setGoals(data.goalsList);
        setLoadError(null);
        setLoading(false);
      })
      .catch((error) => {
        if (!active) return;
        const msg = error?.message || "Failed to load dashboard data";
        setLoadError(msg);
        toast.error(msg);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, fetchDashboardData]);

  useEffect(() => {
    const onUpdated = () => loadData();
    window.addEventListener("spendsense:transactions-updated", onUpdated);
    return () =>
      window.removeEventListener("spendsense:transactions-updated", onUpdated);
  }, [loadData]);

  const summary = useMemo(() => {
    let income = 0;
    let expenses = 0;
    let incomeCount = 0;
    let expenseCount = 0;

    transactions.forEach((tx) => {
      const amt = Number(tx.amount || 0);
      if (tx.type === "income") {
        income += amt;
        incomeCount += 1;
      } else if (tx.type === "expense") {
        expenses += amt;
        expenseCount += 1;
      }
    });

    const net = income - expenses;
    const savingsRate = income > 0 ? Math.round((net / income) * 100) : 0;

    return {
      income,
      expenses,
      net,
      savingsRate,
      incomeCount,
      expenseCount,
      transactionCount: transactions.length,
    };
  }, [transactions]);

  const monthlyCashFlow = useMemo(() => {
    const byMonth = {};
    transactions.forEach((tx) => {
      if (!tx.date) return;
      const key = String(tx.date).slice(0, 7);
      if (!byMonth[key]) {
        const d = new Date(`${key}-01T00:00:00`);
        const label = isNaN(d.getTime())
          ? key
          : d.toLocaleDateString("en-US", { month: "short" });
        byMonth[key] = { key, month: label, income: 0, expenses: 0 };
      }
      const amt = Number(tx.amount || 0);
      if (tx.type === "income") byMonth[key].income += amt;
      else if (tx.type === "expense") byMonth[key].expenses += amt;
    });

    return Object.values(byMonth)
      .sort((a, b) => a.key.localeCompare(b.key))
      .slice(-6);
  }, [transactions]);

  const spendingByCategory = useMemo(() => {
    const map = {};
    transactions.forEach((tx) => {
      if (tx.type === "expense") {
        const cat = tx.category || "Other";
        map[cat] = (map[cat] || 0) + Number(tx.amount || 0);
      }
    });
    return map;
  }, [transactions]);

  const monthlySpendingByCategory = useMemo(() => {
    const map = {};
    transactions.forEach((tx) => {
      if (tx.type === "expense" && isTxInCurrentMonth(tx.date)) {
        const cat = tx.category || "Other";
        map[cat] = (map[cat] || 0) + Number(tx.amount || 0);
      }
    });
    return map;
  }, [transactions]);

  const categoryBreakdown = useMemo(() => {
    return Object.entries(spendingByCategory)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [spendingByCategory]);

  const smartInsight = useMemo(() => {
    if (transactions.length === 0) {
      return {
        title: "Start tracking to unlock insights",
        body: "Record your first income or expense to see automated category and savings guidance.",
      };
    }
    const overBudget = budgets.find((b) => {
      const spent = monthlySpendingByCategory[b.category] || 0;
      return Number(b.amount || 0) > 0 && spent > Number(b.amount);
    });
    if (overBudget) {
      const spent = monthlySpendingByCategory[overBudget.category] || 0;
      return {
        title: `${overBudget.category} is over budget`,
        body: `You've spent ${formatCurrency(spent, currency)} this month against your ${formatCurrency(overBudget.amount, currency)} limit.`,
      };
    }
    if (categoryBreakdown.length > 0 && summary.expenses > 0) {
      const top = categoryBreakdown[0];
      const share = Math.round((top.value / summary.expenses) * 100);
      return {
        title: `${top.name} leads your spending`,
        body: `${top.name} accounts for ${share}% (${formatCurrency(top.value, currency)}) of your recent expenses.`,
      };
    }
    return {
      title: `Net savings at ${summary.savingsRate}%`,
      body: `You've retained ${formatCurrency(Math.max(0, summary.net), currency)} across ${summary.transactionCount} recorded transactions.`,
    };
  }, [
    transactions.length,
    budgets,
    monthlySpendingByCategory,
    categoryBreakdown,
    summary,
    currency,
  ]);

  if (loading) return <DashboardSkeleton />;

  if (loadError && transactions.length === 0 && budgets.length === 0 && goals.length === 0) {
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <div className="rounded-3xl border border-[var(--sand)] bg-[var(--background)] p-8">
          <AlertCircle className="mx-auto h-10 w-10 text-[var(--coral)]" />
          <h2 className="mt-4 font-serif-display text-2xl text-[var(--ink)]">
            Unable to load your dashboard
          </h2>
          <p className="mt-2 text-sm text-[var(--muted)]">{loadError}</p>
          <Button className="mt-6" onClick={loadData}>
            <RefreshCw className="h-4 w-4" />
            Try again
          </Button>
        </div>
      </div>
    );
  }

  if (transactions.length === 0 && budgets.length === 0 && goals.length === 0) {
    return (
      <EmptyDashboard
        firstName={(user?.displayName || "there").split(" ")[0]}
      />
    );
  }

  const firstName = (
    user?.displayName ||
    user?.email?.split("@")[0] ||
    "there"
  ).split(" ")[0];
  const todayLabel = new Date()
    .toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    })
    .toUpperCase();

  return (
    <div className="space-y-6">
      {/* Greeting Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-[var(--line)] bg-gradient-to-r from-[var(--background)] via-[var(--background)] to-[var(--sand)] p-6 sm:p-8">
        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.14em] text-[var(--blue-dark)]">
              {todayLabel}
            </p>
            <h2 className="mt-1.5 font-serif-display text-3xl sm:text-4xl font-normal text-[var(--ink)]">
              {getGreeting()}, {firstName}.
            </h2>
            <p className="mt-1.5 text-sm text-[var(--muted)]">
              Here is a calm view of your balances, cash flow, and goals over
              the last 6 months.
            </p>
          </div>
          <button
            type="button"
            onClick={loadData}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-full border border-[var(--line)] bg-white/80 px-3.5 py-1.5 text-xs font-medium text-[var(--muted)] hover:bg-white hover:text-[var(--ink)] transition-colors cursor-pointer backdrop-blur-sm"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none hidden sm:block absolute right-10 top-1/2 -translate-y-1/2 h-28 w-28 rounded-full opacity-95"
          style={{
            background:
              "radial-gradient(circle at 35% 30%, var(--surface) 0%, var(--sand) 45%, var(--sand) 82%, var(--sand) 100%)",
            boxShadow:
              "inset -8px -12px 24px rgba(130, 108, 68, 0.24), 0 12px 28px -12px rgba(130, 108, 68, 0.25)",
          }}
        />
      </section>

      {/* 3 Top KPI Cards */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--muted)]">
                Net Balance
              </span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--background)] text-[var(--blue-dark)]">
                <Wallet className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-2xl sm:text-3xl font-semibold tabular-nums text-[var(--ink)]">
              {formatCurrency(summary.net, currency)}
            </p>
            <div className="mt-2.5 flex items-center gap-2 text-xs">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-medium ${
                  summary.net >= 0
                    ? "bg-[var(--background)] text-[var(--blue-dark)]"
                    : "bg-[var(--background)] text-[var(--coral)]"
                }`}
              >
                {summary.savingsRate}% savings rate
              </span>
              <span className="text-[var(--muted)]">
                {summary.transactionCount} entries
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--muted)]">
                Total Income
              </span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--background)] text-[var(--blue-dark)]">
                <TrendingUp className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-2xl sm:text-3xl font-semibold tabular-nums text-[var(--ink)]">
              {formatCurrency(summary.income, currency)}
            </p>
            <div className="mt-2.5 flex items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--background)] px-2.5 py-0.5 font-medium text-[var(--blue-dark)]">
                <ArrowUpRight className="h-3 w-3" />
                {summary.incomeCount} income{summary.incomeCount === 1 ? "" : "s"}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--muted)]">
                Total Expenses
              </span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--background)] text-[var(--coral)]">
                <TrendingDown className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-2xl sm:text-3xl font-semibold tabular-nums text-[var(--ink)]">
              {formatCurrency(summary.expenses, currency)}
            </p>
            <div className="mt-2.5 flex items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--background)] px-2.5 py-0.5 font-medium text-[var(--coral)]">
                <ArrowDownRight className="h-3 w-3" />
                {summary.expenseCount} expense{summary.expenseCount === 1 ? "" : "s"}
              </span>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Charts Row: Cash Flow + Spending Breakdown */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Cash flow</CardTitle>
              <p className="mt-0.5 text-xs text-[var(--muted)]">
                Income vs expenses across recent months
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-[var(--muted)]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--blue-dark)]" />
                Income
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--coral)]" />
                Expenses
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <CashFlowChart data={monthlyCashFlow} currency={currency} height={240} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Spending breakdown</CardTitle>
              <p className="mt-0.5 text-xs text-[var(--muted)]">
                Top expense categories
              </p>
            </div>
            <Link
              href="/analytics"
              className="text-xs font-medium text-[var(--blue-dark)] hover:underline"
            >
              Details
            </Link>
          </CardHeader>
          <CardContent className="pt-2">
            <SpendingDonutChart
              data={categoryBreakdown}
              total={summary.expenses}
              currency={currency}
            />
          </CardContent>
        </Card>
      </section>

      {/* Middle Details Row: Recent Transactions + Monthly Budgets */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Recent transactions</CardTitle>
              <p className="mt-0.5 text-xs text-[var(--muted)]">
                Latest recorded activity
              </p>
            </div>
            <Link
              href="/transactions"
              className="text-xs font-medium text-[var(--blue-dark)] hover:underline"
            >
              View all →
            </Link>
          </CardHeader>
          <CardContent>
            {transactions.length === 0 ? (
              <p className="py-8 text-center text-xs text-[var(--muted)]">
                No transactions recorded yet.
              </p>
            ) : (
              <div className="divide-y divide-[var(--line)]">
                {transactions.slice(0, 5).map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          tx.type === "income"
                            ? "bg-[var(--background)] text-[var(--blue-dark)]"
                            : "bg-[var(--background)] text-[var(--muted)]"
                        }`}
                      >
                        {tx.type === "income" ? (
                          <ArrowUpRight className="h-4 w-4" />
                        ) : (
                          <ArrowDownRight className="h-4 w-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[var(--ink)]">
                          {tx.description}
                        </p>
                        <p className="truncate text-xs text-[var(--muted)]">
                          {tx.category} · {formatDate(tx.date)}
                        </p>
                      </div>
                    </div>
                    <p
                      className={`shrink-0 text-sm font-semibold tabular-nums ${
                        tx.type === "income"
                          ? "text-[var(--blue-dark)]"
                          : "text-[var(--coral)]"
                      }`}
                    >
                      {tx.type === "income" ? "+" : "-"}
                      {formatCurrency(tx.amount, tx.currency || currency)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Monthly budgets</CardTitle>
              <p className="mt-0.5 text-xs text-[var(--muted)]">
                Current month utilization
              </p>
            </div>
            <Link
              href="/budgets"
              className="text-xs font-medium text-[var(--blue-dark)] hover:underline"
            >
              Manage →
            </Link>
          </CardHeader>
          <CardContent>
            {budgets.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-xs text-[var(--muted)]">
                  No budgets set up yet.
                </p>
                <Link
                  href="/budgets"
                  className="mt-2 inline-block text-xs font-medium text-[var(--blue-dark)] hover:underline"
                >
                  Create your first budget →
                </Link>
              </div>
            ) : (
              <div className="space-y-4 pt-1">
                {budgets.slice(0, 4).map((budget) => {
                  const spent = monthlySpendingByCategory[budget.category] || 0;
                  const limitAmt = Number(budget.amount || 0);
                  const pct =
                    limitAmt > 0 ? Math.round((spent / limitAmt) * 100) : 0;
                  const barColor =
                    pct > 90
                      ? "bg-[var(--coral)]"
                      : pct > 70
                      ? "bg-[var(--sand)]"
                      : "bg-[var(--blue-dark)]";
                  return (
                    <div key={budget.id} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[var(--ink)]">
                          {budget.name || budget.category}
                        </span>
                        <span className="tabular-nums text-[var(--muted)]">
                          {formatCurrency(spent, budget.currency || currency, {
                            decimals: 0,
                          })}{" "}
                          /{" "}
                          {formatCurrency(
                            limitAmt,
                            budget.currency || currency,
                            { decimals: 0 }
                          )}
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[var(--background)]">
                        <div
                          className={`h-2 rounded-full transition-all duration-500 ${barColor}`}
                          style={{ width: `${Math.min(pct, 100)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Bottom Row: Savings Goals + SpendSense Insights */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Savings goals</CardTitle>
              <p className="mt-0.5 text-xs text-[var(--muted)]">
                Progress toward your milestones
              </p>
            </div>
            <Link
              href="/goals"
              className="text-xs font-medium text-[var(--blue-dark)] hover:underline"
            >
              View all →
            </Link>
          </CardHeader>
          <CardContent>
            {goals.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-xs text-[var(--muted)]">
                  No savings goals created yet.
                </p>
                <Link
                  href="/goals"
                  className="mt-2 inline-block text-xs font-medium text-[var(--blue-dark)] hover:underline"
                >
                  Set a savings goal →
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {goals.slice(0, 4).map((goal) => {
                  const target = Number(goal.targetAmount || 0);
                  const current = Number(goal.currentAmount || 0);
                  const pct =
                    target > 0 ? Math.round((current / target) * 100) : 0;
                  return (
                    <div
                      key={goal.id}
                      className="rounded-xl border border-[var(--line)] bg-[var(--background)]/70 p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--background)] text-[var(--blue-dark)]">
                            <Target className="h-3.5 w-3.5" />
                          </span>
                          <p className="truncate text-xs font-semibold text-[var(--ink)]">
                            {goal.name}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[11px] font-medium tabular-nums text-[var(--blue-dark)] border border-[var(--line)]">
                          {pct}%
                        </span>
                      </div>
                      <div className="mt-3 h-1.5 w-full rounded-full bg-[var(--line)]">
                        <div
                          className="h-1.5 rounded-full bg-[var(--blue-dark)] transition-all duration-500"
                          style={{ width: `${Math.min(pct, 100)}%` }}
                        />
                      </div>
                      <p className="mt-2 text-[11px] tabular-nums text-[var(--muted)]">
                        {formatCurrency(current, currency, { decimals: 0 })} of{" "}
                        {formatCurrency(target, currency, { decimals: 0 })}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-[var(--sand)] bg-[var(--background)] p-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--sand)]">
              <Sparkles className="h-3.5 w-3.5" />
              SpendSense insight
            </span>
            <h3 className="mt-4 font-serif-display text-2xl font-normal text-[var(--ink)]">
              {smartInsight.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
              {smartInsight.body}
            </p>
          </div>
          <div className="mt-6 flex items-center justify-between pt-4 border-t border-[var(--sand)]">
            <Link
              href="/insights"
              className="text-xs font-semibold text-[var(--blue-dark)] hover:underline"
            >
              Explore insights →
            </Link>
            <Link
              href="/assistant"
              className="text-xs font-medium text-[var(--muted)] hover:text-[var(--ink)]"
            >
              Ask assistant
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-36 rounded-2xl bg-[var(--line)]" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 rounded-2xl bg-white border border-[var(--line)]" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7 h-72 rounded-2xl bg-white border border-[var(--line)]" />
        <div className="lg:col-span-5 h-72 rounded-2xl bg-white border border-[var(--line)]" />
      </div>
    </div>
  );
}

function EmptyDashboard({ firstName }) {
  return (
    <div className="mx-auto max-w-2xl py-12 text-center">
      <div className="rounded-3xl border border-[var(--line)] bg-gradient-to-b from-[var(--background)] to-white p-8 sm:p-12 shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--background)] text-[var(--blue-dark)]">
          <Wallet className="h-7 w-7" />
        </div>
        <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--blue-dark)]">
          Welcome to SpendSense
        </p>
        <h2 className="mt-2 font-serif-display text-3xl sm:text-4xl font-normal text-[var(--ink)]">
          Ready when you are, {firstName}.
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[var(--muted)]">
          Add your first income or expense, or set a monthly budget to see your
          cash flow and category breakdown come to life.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button
            size="large"
            onClick={() =>
              window.dispatchEvent(new CustomEvent("spendsense:open-add-transaction"))
            }
          >
            <Plus className="h-4 w-4" />
            Add first transaction
          </Button>
          <Link
            href="/budgets"
            className="inline-flex h-11 items-center justify-center rounded-full border border-[var(--line)] bg-white px-6 text-sm font-medium text-[var(--ink)] hover:bg-[var(--background)] transition-colors"
          >
            Create a budget
          </Link>
        </div>
      </div>
    </div>
  );
}
