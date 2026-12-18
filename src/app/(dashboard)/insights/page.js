"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Sparkles,
  TrendingUp,
  TrendingDown,
  Lightbulb,
  PieChart,
  Clock,
  Tag,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { transactionService } from "@/services/transactions";
import { mlService } from "@/services/ml";
import { formatCurrency, getStoredCurrency } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function InsightsPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [insights, setInsights] = useState([]);

  const generateInsights = useCallback((txs, currency) => {
    const items = [];
    const now = new Date();
    const thirtyDaysAgo = new Date(
      now.getTime() - 30 * 24 * 60 * 60 * 1000
    )
      .toISOString()
      .split("T")[0];

    const recent = txs.filter((tx) => tx.date >= thirtyDaysAgo);
    const income = recent
      .filter((t) => t.type === "income")
      .reduce((s, t) => s + Number(t.amount || 0), 0);
    const expenses = recent
      .filter((t) => t.type === "expense")
      .reduce((s, t) => s + Number(t.amount || 0), 0);
    const net = income - expenses;

    if (net > 0) {
      items.push({
        id: "net-savings",
        title: "Positive cash flow this month",
        description: `Over the last 30 days you retained ${formatCurrency(
          net,
          currency
        )} (${formatCurrency(income, currency)} income vs ${formatCurrency(
          expenses,
          currency
        )} expenses).`,
        tone: "emerald",
        icon: TrendingUp,
      });
    } else if (net < 0) {
      items.push({
        id: "net-deficit",
        title: "Expenses exceed income",
        description: `You spent ${formatCurrency(
          Math.abs(net),
          currency
        )} more than your recorded income in the last 30 days. Reviewing discretionary categories may help.`,
        tone: "coral",
        icon: TrendingDown,
      });
    } else {
      items.push({
        id: "net-balanced",
        title: "Balanced monthly cash flow",
        description:
          "Your recorded income and expenses are balanced over the past 30 days. Consider earmarking a portion toward a savings goal.",
        tone: "champagne",
        icon: Lightbulb,
      });
    }

    const byCategory = {};
    recent.forEach((tx) => {
      if (tx.type === "expense") {
        byCategory[tx.category] =
          (byCategory[tx.category] || 0) + Number(tx.amount || 0);
      }
    });
    const topCategory = Object.entries(byCategory).sort(
      ([, a], [, b]) => b - a
    )[0];
    if (topCategory) {
      items.push({
        id: "top-category",
        title: `Top category: ${topCategory[0]}`,
        description: `Your largest spend in the last 30 days was ${formatCurrency(
          topCategory[1],
          currency
        )} on ${topCategory[0]}.`,
        tone: "champagne",
        icon: PieChart,
      });
    }

    if (recent.length > 0) {
      items.push({
        id: "activity",
        title: "Recent ledger cadence",
        description: `You logged ${recent.length} transaction${
          recent.length !== 1 ? "s" : ""
        } during the last 30 days.`,
        tone: "emerald",
        icon: Clock,
      });
    }

    const uncategorized = recent.filter(
      (tx) => tx.category === "Other" && tx.type === "expense"
    );
    if (uncategorized.length > 0) {
      const sample = uncategorized[0];
      const suggestion = mlService.suggestCategory(sample.description);
      if (suggestion && suggestion !== "Other") {
        items.push({
          id: "categorize",
          title: "Categorization opportunity",
          description: `Consider recategorizing "${sample.description}" from Other to ${suggestion} for cleaner reporting.`,
          tone: "champagne",
          icon: Tag,
        });
      }
    }

    return items;
  }, []);

  const loadTransactions = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      const curr = getStoredCurrency();
      const txs = await transactionService.getByUser(user.uid, {
        limitCount: 200,
      });
      setInsights(generateInsights(txs, curr));
    } catch {
      toast.error("Failed to load insights");
    } finally {
      setLoading(false);
    }
  }, [user, generateInsights]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    const curr = getStoredCurrency();
    transactionService
      .getByUser(user.uid, { limitCount: 200 })
      .then((txs) => {
        if (!active) return;
        setInsights(generateInsights(txs, curr));
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        toast.error("Failed to load insights");
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, generateInsights]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--blue-dark)]">
            Deterministic Analysis
          </p>
          <h2 className="mt-1 font-serif-display text-3xl font-normal text-[var(--ink)]">
            AI Insights
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Rule-based financial observations generated directly from your
            ledger.
          </p>
        </div>
        <Button variant="outline" onClick={loadTransactions} disabled={loading}>
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh insights
        </Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-36 rounded-2xl bg-white border border-[var(--line)] animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {insights.map((insight) => {
            const Icon = insight.icon;
            const iconBg =
              insight.tone === "coral"
                ? "bg-[var(--background)] text-[var(--coral)]"
                : insight.tone === "champagne"
                ? "bg-[var(--background)] text-[var(--sand)]"
                : "bg-[var(--background)] text-[var(--blue-dark)]";

            return (
              <Card key={insight.id}>
                <CardContent className="p-6">
                  <div
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${iconBg}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-[var(--ink)]">
                    {insight.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                    {insight.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <div className="rounded-2xl border border-[var(--sand)] bg-gradient-to-r from-[var(--sand)] to-[var(--background)] p-6">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[var(--blue-dark)] border border-[var(--line)]">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[var(--ink)]">
              How insights are calculated
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
              All observations are computed locally using deterministic rules on
              your Firestore transactions. No external third-party AI APIs
              receive your financial records.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
