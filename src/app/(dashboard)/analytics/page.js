"use client";

import { useState, useEffect, useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { transactionService } from "@/services/transactions";
import { DATE_RANGES } from "@/constants";
import { formatCurrency, getMonthLabel, getStoredCurrency } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { CashFlowChart } from "@/components/charts/CashFlowChart";
import { SpendingDonutChart } from "@/components/charts/SpendingDonutChart";

function TrendTooltip({ active, payload, label, currency }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-[var(--line)] bg-white px-3.5 py-2.5 shadow-lg text-xs">
      <p className="font-semibold text-[var(--ink)] mb-1.5">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 text-[var(--muted)]">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            {entry.name}
          </span>
          <span className="font-semibold tabular-nums text-[var(--ink)]">
            {formatCurrency(entry.value, currency)}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function AnalyticsPage() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState("30d");
  const [currency] = useState(() => getStoredCurrency());

  useEffect(() => {
    if (!user) return;
    let active = true;
    transactionService
      .getByUser(user.uid, { limitCount: 200 })
      .then((txs) => {
        if (!active) return;
        setTransactions(txs);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        toast.error("Failed to load transactions");
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const startStr = useMemo(() => {
    const now = new Date();
    const start = new Date();
    switch (dateRange) {
      case "7d":
        start.setDate(now.getDate() - 7);
        break;
      case "30d":
        start.setDate(now.getDate() - 30);
        break;
      case "3m":
        start.setMonth(now.getMonth() - 3);
        break;
      case "6m":
        start.setMonth(now.getMonth() - 6);
        break;
      case "ytd":
        start.setMonth(0, 1);
        break;
      default:
        start.setDate(now.getDate() - 30);
    }
    return start.toISOString().split("T")[0];
  }, [dateRange]);

  const filtered = useMemo(
    () => transactions.filter((tx) => !tx.date || tx.date >= startStr),
    [transactions, startStr]
  );

  const summary = useMemo(() => {
    const income = filtered
      .filter((t) => t.type === "income")
      .reduce((s, t) => s + Number(t.amount || 0), 0);
    const expenses = filtered
      .filter((t) => t.type === "expense")
      .reduce((s, t) => s + Number(t.amount || 0), 0);
    return { income, expenses, savings: income - expenses };
  }, [filtered]);

  const monthly = useMemo(() => {
    const data = {};
    filtered.forEach((tx) => {
      if (!tx.date) return;
      const key = String(tx.date).slice(0, 7);
      const month = getMonthLabel(tx.date);
      if (!data[key]) data[key] = { key, month, income: 0, expenses: 0 };
      if (tx.type === "income") data[key].income += Number(tx.amount || 0);
      else data[key].expenses += Number(tx.amount || 0);
    });
    return Object.values(data).sort((a, b) => a.key.localeCompare(b.key));
  }, [filtered]);

  const categoryBreakdown = useMemo(() => {
    const breakdown = {};
    filtered.forEach((tx) => {
      if (tx.type === "expense") {
        breakdown[tx.category] =
          (breakdown[tx.category] || 0) + Number(tx.amount || 0);
      }
    });
    return Object.entries(breakdown)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [filtered]);

  const selectableRanges = DATE_RANGES.filter((r) => r.value !== "custom");

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--blue-dark)]">
            Trends
          </p>
          <h2 className="mt-1 font-serif-display text-3xl font-normal text-[var(--ink)]">
            Analytics
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Visualize cash flow trends and category spending patterns.
          </p>
        </div>

        {/* Interactive Range Pills */}
        <div className="inline-flex flex-wrap gap-1.5 rounded-full border border-[var(--line)] bg-white p-1">
          {selectableRanges.map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() => setDateRange(r.value)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                dateRange === r.value
                  ? "bg-[var(--blue-dark)] text-white"
                  : "text-[var(--muted)] hover:bg-[var(--background)]"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-5 sm:p-6">
            <p className="text-xs font-medium text-[var(--muted)]">Total Income</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-[var(--blue-dark)]">
              {formatCurrency(summary.income, currency)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 sm:p-6">
            <p className="text-xs font-medium text-[var(--muted)]">Total Expenses</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-[var(--coral)]">
              {formatCurrency(summary.expenses, currency)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 sm:p-6">
            <p className="text-xs font-medium text-[var(--muted)]">Net Savings</p>
            <p
              className={`mt-2 text-2xl font-semibold tabular-nums ${
                summary.savings >= 0 ? "text-[var(--blue-dark)]" : "text-[var(--coral)]"
              }`}
            >
              {formatCurrency(summary.savings, currency)}
            </p>
          </CardContent>
        </Card>
      </div>

      {loading ? (
        <div className="h-80 rounded-2xl bg-white border border-[var(--line)] animate-pulse" />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Card className="lg:col-span-12">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle>Income vs expenses over time</CardTitle>
                <p className="mt-0.5 text-xs text-[var(--muted)]">
                  Monthly trajectory across the selected window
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
              {monthly.length === 0 ? (
                <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-[var(--line)] bg-[var(--background)]/60 text-xs text-[var(--muted)]">
                  No transactions in this date range.
                </div>
              ) : (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={monthly}
                      margin={{ top: 10, right: 12, left: -10, bottom: 0 }}
                    >
                      <CartesianGrid
                        stroke="var(--line)"
                        strokeDasharray="3 3"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="month"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "var(--muted)", fontSize: 11 }}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "var(--muted)", fontSize: 11 }}
                      />
                      <Tooltip content={<TrendTooltip currency={currency} />} />
                      <Line
                        type="monotone"
                        dataKey="income"
                        stroke="var(--blue-dark)"
                        strokeWidth={2.5}
                        dot={{ r: 3.5, fill: "var(--blue-dark)" }}
                        name="Income"
                      />
                      <Line
                        type="monotone"
                        dataKey="expenses"
                        stroke="var(--coral)"
                        strokeWidth={2.5}
                        dot={{ r: 3.5, fill: "var(--coral)" }}
                        name="Expenses"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-6">
            <CardHeader>
              <CardTitle>Monthly cash flow comparison</CardTitle>
            </CardHeader>
            <CardContent>
              <CashFlowChart data={monthly} currency={currency} height={240} />
            </CardContent>
          </Card>

          <Card className="lg:col-span-6">
            <CardHeader>
              <CardTitle>Spending by category</CardTitle>
            </CardHeader>
            <CardContent>
              <SpendingDonutChart
                data={categoryBreakdown}
                total={summary.expenses}
                currency={currency}
              />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
