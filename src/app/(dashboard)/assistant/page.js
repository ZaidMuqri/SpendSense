"use client";

import { useState, useCallback, useEffect, useMemo } from "react";
import { Send, Bot, Sparkles, AlertCircle, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { transactionService } from "@/services/transactions";
import { budgetService } from "@/services/budgets";
import { goalService } from "@/services/goals";
import { formatCurrency, getStoredCurrency } from "@/lib/utils";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";

const INTENTS = {
  BALANCE: "balance",
  MONTHLY: "monthly",
  SPENDING: "spending",
  INCOME: "income",
  CATEGORY: "category",
  BUDGET: "budget",
  SAVINGS: "savings",
  UNKNOWN: "unknown",
};

function detectIntent(message) {
  const text = message.toLowerCase();
  if (
    text.includes("this month") ||
    text.includes("monthly") ||
    text.includes("month")
  ) {
    if (text.includes("budget")) return INTENTS.BUDGET;
    return INTENTS.MONTHLY;
  }
  if (text.includes("budget")) {
    return INTENTS.BUDGET;
  }
  if (
    text.includes("balance") ||
    text.includes("net worth") ||
    text.includes("how much do i have")
  ) {
    return INTENTS.BALANCE;
  }
  if (
    text.includes("spend") ||
    text.includes("expense") ||
    text.includes("spent")
  ) {
    return INTENTS.SPENDING;
  }
  if (
    text.includes("income") ||
    text.includes("earn") ||
    text.includes("salary")
  ) {
    return INTENTS.INCOME;
  }
  if (
    text.includes("category") ||
    text.includes("categories") ||
    text.includes("breakdown") ||
    text.includes("top")
  ) {
    return INTENTS.CATEGORY;
  }
  if (
    text.includes("sav") ||
    text.includes("goal") ||
    text.includes("target")
  ) {
    return INTENTS.SAVINGS;
  }
  return INTENTS.UNKNOWN;
}

export default function AssistantPage() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [goals, setGoals] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState(null);
  const [replying, setReplying] = useState(false);
  const [input, setInput] = useState("");
  const [currency] = useState(() => getStoredCurrency());
  const [messages, setMessages] = useState([
    {
      id: "1",
      type: "bot",
      text: "Hello! I'm your SpendSense assistant. Ask me about your balance, monthly income and expenses, spending categories, budgets, or savings goals.",
    },
  ]);

  const loadRecords = useCallback(async () => {
    if (!user?.uid) return;
    try {
      setDataLoading(true);
      setDataError(null);
      const [txs, buds, gls] = await Promise.all([
        transactionService.getByUser(user.uid, { limitCount: 250 }),
        budgetService.getByUser(user.uid),
        goalService.getByUser(user.uid),
      ]);
      setTransactions(txs);
      setBudgets(buds);
      setGoals(gls);
    } catch (error) {
      const msg = error?.message || "Failed to load your financial records";
      setDataError(msg);
      toast.error(msg);
    } finally {
      setDataLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user?.uid) return;
    let active = true;
    Promise.all([
      transactionService.getByUser(user.uid, { limitCount: 250 }),
      budgetService.getByUser(user.uid),
      goalService.getByUser(user.uid),
    ])
      .then(([txs, buds, gls]) => {
        if (!active) return;
        setTransactions(txs);
        setBudgets(buds);
        setGoals(gls);
        setDataError(null);
        setDataLoading(false);
      })
      .catch((error) => {
        if (!active) return;
        const msg = error?.message || "Failed to load your financial records";
        setDataError(msg);
        toast.error(msg);
        setDataLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const metrics = useMemo(() => {
    const now = new Date();
    const monthPrefix = `${now.getFullYear()}-${String(
      now.getMonth() + 1
    ).padStart(2, "0")}`;

    let totalIncome = 0;
    let totalExpenses = 0;
    let monthIncome = 0;
    let monthExpenses = 0;
    const categoryTotals = {};
    const monthCategoryTotals = {};

    transactions.forEach((tx) => {
      const amt = Number(tx.amount || 0);
      const isThisMonth = tx.date && String(tx.date).startsWith(monthPrefix);

      if (tx.type === "income") {
        totalIncome += amt;
        if (isThisMonth) monthIncome += amt;
      } else if (tx.type === "expense") {
        totalExpenses += amt;
        const cat = tx.category || "Other";
        categoryTotals[cat] = (categoryTotals[cat] || 0) + amt;
        if (isThisMonth) {
          monthExpenses += amt;
          monthCategoryTotals[cat] = (monthCategoryTotals[cat] || 0) + amt;
        }
      }
    });

    const sortedCategories = Object.entries(categoryTotals).sort(
      (a, b) => b[1] - a[1]
    );

    return {
      totalIncome,
      totalExpenses,
      netBalance: totalIncome - totalExpenses,
      monthIncome,
      monthExpenses,
      monthNet: monthIncome - monthExpenses,
      sortedCategories,
      monthCategoryTotals,
    };
  }, [transactions]);

  const handleSend = useCallback(
    (overrideText) => {
      const textToSend = (overrideText ?? input).trim();
      if (!textToSend || replying) return;

      const userMessage = {
        id: Date.now().toString(),
        type: "user",
        text: textToSend,
      };
      setMessages((prev) => [...prev, userMessage]);
      if (overrideText === undefined) setInput("");
      setReplying(true);

      setTimeout(() => {
        let response = "";
        if (dataError) {
          response = `I couldn't verify your latest records because loading failed (${dataError}). Please use Retry above and ask again.`;
        } else if (dataLoading) {
          response =
            "I'm still loading your Firestore records. Please wait a moment and ask again.";
        } else {
          const intent = detectIntent(textToSend);
          const hasTransactions = transactions.length > 0;

          switch (intent) {
            case INTENTS.BALANCE:
              if (!hasTransactions) {
                response =
                  "Your account doesn't have any recorded transactions yet, so your current net balance is " +
                  `${formatCurrency(0, currency)}. Add an income or expense to start tracking.`;
              } else {
                response = `Based on your ${transactions.length} recorded transactions, your net balance is ${formatCurrency(
                  metrics.netBalance,
                  currency
                )} (Total Income: ${formatCurrency(
                  metrics.totalIncome,
                  currency
                )}, Total Expenses: ${formatCurrency(
                  metrics.totalExpenses,
                  currency
                )}).`;
              }
              break;

            case INTENTS.MONTHLY:
              if (!hasTransactions) {
                response =
                  "You have no transactions recorded for this month yet.";
              } else {
                const monthName = new Date().toLocaleDateString("en-US", {
                  month: "long",
                  year: "numeric",
                });
                response = `For ${monthName}, your recorded income is ${formatCurrency(
                  metrics.monthIncome,
                  currency
                )}, expenses are ${formatCurrency(
                  metrics.monthExpenses,
                  currency
                )}, and monthly net savings are ${formatCurrency(
                  metrics.monthNet,
                  currency
                )}.`;
              }
              break;

            case INTENTS.SPENDING:
              if (!hasTransactions || metrics.totalExpenses === 0) {
                response = "You haven't recorded any expense transactions yet.";
              } else {
                response = `Your total recorded expenses are ${formatCurrency(
                  metrics.totalExpenses,
                  currency
                )} overall, with ${formatCurrency(
                  metrics.monthExpenses,
                  currency
                )} spent so far this month.`;
              }
              break;

            case INTENTS.INCOME:
              if (!hasTransactions || metrics.totalIncome === 0) {
                response = "You haven't recorded any income transactions yet.";
              } else {
                response = `Your total recorded income is ${formatCurrency(
                  metrics.totalIncome,
                  currency
                )} overall (${formatCurrency(
                  metrics.monthIncome,
                  currency
                )} this month).`;
              }
              break;

            case INTENTS.CATEGORY:
              if (metrics.sortedCategories.length === 0) {
                response =
                  "You have no recorded expenses yet, so there are no spending categories to rank.";
              } else {
                const topThree = metrics.sortedCategories
                  .slice(0, 3)
                  .map(([cat, amt]) => {
                    const pct =
                      metrics.totalExpenses > 0
                        ? Math.round((amt / metrics.totalExpenses) * 100)
                        : 0;
                    return `${cat} (${formatCurrency(amt, currency)}, ${pct}%)`;
                  })
                  .join(", ");
                response = `Your top spending categories are: ${topThree}.`;
              }
              break;

            case INTENTS.BUDGET:
              if (budgets.length === 0) {
                response =
                  "You haven't created any budgets yet. Visit the Budgets page to set a monthly or weekly spending limit.";
              } else {
                const over = budgets.filter(
                  (b) =>
                    (metrics.monthCategoryTotals[b.category] || 0) >
                    Number(b.amount || 0)
                );
                const totalCap = budgets.reduce(
                  (s, b) => s + Number(b.amount || 0),
                  0
                );
                response =
                  over.length > 0
                    ? `You have ${budgets.length} active budget(s) totaling ${formatCurrency(
                        totalCap,
                        currency
                      )}. Alert: ${over
                        .map((b) => b.category)
                        .join(", ")} exceeded this month's limit.`
                    : `You have ${budgets.length} active budget(s) totaling ${formatCurrency(
                        totalCap,
                        currency
                      )}, and all categories are currently within their monthly limits.`;
              }
              break;

            case INTENTS.SAVINGS:
              if (goals.length === 0 && !hasTransactions) {
                response =
                  "You don't have any transactions or savings goals yet. Create a goal on the Savings Goals page to start tracking progress.";
              } else if (goals.length === 0) {
                response = `Your net retained cash flow is ${formatCurrency(
                  Math.max(0, metrics.netBalance),
                  currency
                )}. You haven't created any dedicated savings goals yet.`;
              } else {
                const totalGoalTarget = goals.reduce(
                  (s, g) => s + Number(g.targetAmount || 0),
                  0
                );
                const totalGoalSaved = goals.reduce(
                  (s, g) => s + Number(g.currentAmount || 0),
                  0
                );
                response = `Across ${goals.length} savings goal(s), you've saved ${formatCurrency(
                  totalGoalSaved,
                  currency
                )} toward a combined target of ${formatCurrency(
                  totalGoalTarget,
                  currency
                )}.`;
              }
              break;

            default:
              response =
                "I can only answer deterministic questions based on your SpendSense records — such as your net balance, this month's income and expenses, top spending categories, budget status, or savings goals. I can't answer external financial, tax, or investment advice questions.";
          }
        }

        setMessages((prev) => [
          ...prev,
          { id: (Date.now() + 1).toString(), type: "bot", text: response },
        ]);
        setReplying(false);
      }, 250);
    },
    [
      input,
      replying,
      dataError,
      dataLoading,
      transactions.length,
      budgets,
      goals,
      metrics,
      currency,
    ]
  );

  const suggestions = [
    "What's my balance?",
    "How am I doing this month?",
    "What's my top spending category?",
    "How are my budgets?",
    "How are my savings goals?",
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--blue-dark)]">
            Rule-based Q&amp;A
          </p>
          <h2 className="mt-1 font-serif-display text-3xl font-normal text-[var(--ink)]">
            AI Assistant
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Ask direct questions about your balances, monthly cash flow,
            categories, budgets, and goals.
          </p>
        </div>
        <Button
          variant="outline"
          size="small"
          onClick={loadRecords}
          disabled={dataLoading}
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${dataLoading ? "animate-spin" : ""}`}
          />
          Sync records
        </Button>
      </div>

      {dataError && (
        <div className="flex flex-col gap-3 rounded-2xl border border-[var(--sand)] bg-[var(--background)] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5 text-xs text-[var(--coral)]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{dataError}</span>
          </div>
          <Button size="small" variant="outline" onClick={loadRecords}>
            Retry
          </Button>
        </div>
      )}

      <Card className="flex h-[calc(100vh-16rem)] min-h-[460px] flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${
                msg.type === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.type === "user"
                    ? "rounded-tr-sm bg-[var(--blue-dark)] text-white"
                    : "rounded-tl-sm border border-[var(--line)] bg-[var(--background)] text-[var(--ink)]"
                }`}
              >
                {msg.type === "bot" && (
                  <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--blue-dark)]">
                    <Sparkles className="h-3 w-3" />
                    SpendSense
                  </div>
                )}
                <p>{msg.text}</p>
              </div>
            </div>
          ))}
          {replying && (
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-tl-sm border border-[var(--line)] bg-[var(--background)] px-4 py-2.5 text-xs text-[var(--muted)]">
                Checking your ledger...
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-[var(--line)] bg-[var(--background)]/60 p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap gap-2">
            {suggestions.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSend(q)}
                className="rounded-full border border-[var(--line)] bg-white px-3 py-1 text-xs font-medium text-[var(--muted)] hover:border-[var(--blue-dark)] hover:text-[var(--blue-dark)] transition-colors cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex gap-2.5"
          >
            <Label htmlFor="assistant-input" className="sr-only">
              Ask a question
            </Label>
            <Input
              id="assistant-input"
              placeholder="Ask about your balance, monthly spending, categories, budgets..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={replying}
              className="flex-1"
            />
            <Button type="submit" disabled={replying || !input.trim()}>
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Send</span>
            </Button>
          </form>

          <p className="flex items-center gap-1.5 text-[11px] text-[var(--muted)]">
            <Bot className="h-3.5 w-3.5 text-[var(--blue-dark)]" />
            Deterministic assistant — answers are computed directly from your
            Firestore records with no external AI APIs.
          </p>
        </div>
      </Card>
    </div>
  );
}
