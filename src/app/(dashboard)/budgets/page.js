"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { Plus, Search, Trash2, Edit2, AlertCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { budgetService } from "@/services/budgets";
import { transactionService } from "@/services/transactions";
import { EXPENSE_CATEGORIES } from "@/constants";
import {
  formatCurrency,
  getCurrencySymbol,
  getStoredCurrency,
  parseCurrencyString,
} from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Modal } from "@/components/ui/Modal";

const budgetSchema = z.object({
  name: z.string().min(2, "Budget name is required"),
  amount: z.string().min(1, "Amount is required"),
  category: z.string().min(1, "Category is required"),
  period: z.string().min(1, "Period is required"),
});

function isTxInBudgetPeriod(txDate, period) {
  if (!txDate) return false;
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");

  if (period === "yearly") {
    return String(txDate).startsWith(`${yyyy}-`);
  }
  if (period === "weekly") {
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    return String(txDate) >= weekAgo;
  }
  return String(txDate).startsWith(`${yyyy}-${mm}`);
}

export default function BudgetsPage() {
  const { user } = useAuth();
  const [budgets, setBudgets] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [search, setSearch] = useState("");
  const [currency] = useState(() => getStoredCurrency());

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(budgetSchema),
    defaultValues: {
      name: "",
      amount: "",
      category: "Food & Dining",
      period: "monthly",
    },
  });

  const yearStart = useMemo(() => `${new Date().getFullYear()}-01-01`, []);

  const loadData = useCallback(async () => {
    if (!user?.uid) return;
    try {
      setLoading(true);
      setLoadError(null);
      const [budgetsList, txs] = await Promise.all([
        budgetService.getByUser(user.uid),
        transactionService.getByUser(user.uid, {
          limitCount: 250,
          filters: { type: "expense", startDate: yearStart },
        }),
      ]);
      setBudgets(budgetsList);
      setTransactions(txs);
    } catch (error) {
      const msg = error?.message || "Failed to load budgets";
      setLoadError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [user, yearStart]);

  useEffect(() => {
    if (!user?.uid) return;
    let active = true;
    Promise.all([
      budgetService.getByUser(user.uid),
      transactionService.getByUser(user.uid, {
        limitCount: 250,
        filters: { type: "expense", startDate: yearStart },
      }),
    ])
      .then(([budgetsList, txs]) => {
        if (!active) return;
        setBudgets(budgetsList);
        setTransactions(txs);
        setLoadError(null);
        setLoading(false);
      })
      .catch((error) => {
        if (!active) return;
        const msg = error?.message || "Failed to load budgets";
        setLoadError(msg);
        toast.error(msg);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, yearStart]);

  useEffect(() => {
    const onUpdated = () => loadData();
    window.addEventListener("spendsense:transactions-updated", onUpdated);
    return () =>
      window.removeEventListener("spendsense:transactions-updated", onUpdated);
  }, [loadData]);

  const openCreate = () => {
    setEditing(null);
    reset({
      name: "",
      amount: "",
      category: "Food & Dining",
      period: "monthly",
    });
    setOpen(true);
  };

  const handleEditBudget = (budget) => {
    setValue("name", budget.name);
    setValue("amount", String(budget.amount));
    setValue("category", budget.category);
    setValue("period", budget.period || "monthly");
    setEditing(budget.id);
    setOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget || deleting || !user?.uid) return;
    setDeleting(true);
    try {
      await budgetService.delete(deleteTarget.id, user.uid);
      toast.success("Budget deleted");
      setDeleteTarget(null);
      await loadData();
    } catch (error) {
      toast.error(error?.message || "Failed to delete budget");
    } finally {
      setDeleting(false);
    }
  };

  const getSpentForBudget = useCallback(
    (budget) => {
      return transactions
        .filter(
          (tx) =>
            tx.type === "expense" &&
            tx.category === budget.category &&
            isTxInBudgetPeriod(tx.date, budget.period || "monthly")
        )
        .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
    },
    [transactions]
  );

  const filteredBudgets = budgets.filter((b) =>
    (b.name || "").toLowerCase().includes(search.toLowerCase())
  );

  const onSubmit = async (data) => {
    if (saving) return;
    if (!user?.uid) {
      toast.error("You must be signed in to save a budget.");
      return;
    }

    const amount = parseCurrencyString(data.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error("Enter a valid positive limit");
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        await budgetService.update(
          editing,
          {
            name: data.name.trim(),
            amount,
            currency,
            category: data.category,
            period: data.period,
          },
          user.uid
        );
        toast.success("Budget updated");
      } else {
        await budgetService.create({
          userId: user.uid,
          name: data.name.trim(),
          amount,
          currency,
          category: data.category,
          period: data.period,
          spent: 0,
        });
        toast.success("Budget created");
      }
      reset();
      setOpen(false);
      setEditing(null);
      await loadData();
    } catch (error) {
      console.error("Save budget failed:", error);
      toast.error(error?.message || "Failed to save budget");
    } finally {
      setSaving(false);
    }
  };

  const totalBudgeted = budgets.reduce((s, b) => s + Number(b.amount || 0), 0);
  const totalSpent = budgets.reduce((s, b) => s + getSpentForBudget(b), 0);
  const overBudgetCount = budgets.filter(
    (b) => getSpentForBudget(b) > Number(b.amount || 0)
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--blue-dark)]">
            Planning
          </p>
          <h2 className="mt-1 font-serif-display text-3xl font-normal text-[var(--ink)]">
            Budgets
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Set calm category limits and track period utilization.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Create budget
        </Button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-[var(--muted)]">Total Budgeted</p>
            <p className="mt-2 text-xl font-semibold tabular-nums text-[var(--ink)]">
              {formatCurrency(totalBudgeted, currency)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-[var(--muted)]">Period Spent</p>
            <p className="mt-2 text-xl font-semibold tabular-nums text-[var(--coral)]">
              {formatCurrency(totalSpent, currency)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-[var(--muted)]">Active Budgets</p>
            <p className="mt-2 text-xl font-semibold tabular-nums text-[var(--blue-dark)]">
              {budgets.length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-[var(--muted)]">Over Limit</p>
            <p
              className={`mt-2 text-xl font-semibold tabular-nums ${
                overBudgetCount > 0 ? "text-[var(--coral)]" : "text-[var(--blue-dark)]"
              }`}
            >
              {overBudgetCount}
            </p>
          </CardContent>
        </Card>
      </div>

      {loadError && (
        <div className="flex flex-col gap-3 rounded-2xl border border-[var(--sand)] bg-[var(--background)] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5 text-xs text-[var(--coral)]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{loadError}</span>
          </div>
          <Button size="small" variant="outline" onClick={loadData}>
            Retry
          </Button>
        </div>
      )}

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted)]" />
        <Input
          placeholder="Search budgets..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Budgets Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-12 rounded-xl bg-[var(--background)] animate-pulse"
                />
              ))}
            </div>
          ) : filteredBudgets.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <p className="text-sm font-medium text-[var(--ink)]">
                No budgets created yet
              </p>
              <p className="mt-1 text-xs text-[var(--muted)]">
                Create a monthly or weekly cap for any expense category.
              </p>
            </div>
          ) : (
            <div
              tabIndex={0}
              role="region"
              aria-label="Budgets table"
              className="overflow-x-auto"
            >
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--line)] bg-[var(--background)]/70 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                    <th className="py-3.5 pl-6 pr-3">Budget</th>
                    <th className="py-3.5 px-3">Category</th>
                    <th className="py-3.5 px-3 text-right">Limit</th>
                    <th className="py-3.5 px-3 text-right">Spent</th>
                    <th className="py-3.5 px-3 min-w-[160px]">Utilization</th>
                    <th className="py-3.5 px-3 text-right">Remaining</th>
                    <th className="py-3.5 pl-3 pr-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)]">
                  {filteredBudgets.map((budget) => {
                    const spent = getSpentForBudget(budget);
                    const limit = Number(budget.amount || 0);
                    const remaining = limit - spent;
                    const progress = limit > 0 ? (spent / limit) * 100 : 0;
                    const isOver = spent > limit;
                    const barColor = isOver
                      ? "bg-[var(--coral)]"
                      : progress > 70
                      ? "bg-[var(--sand)]"
                      : "bg-[var(--blue-dark)]";

                    return (
                      <tr
                        key={budget.id}
                        className="hover:bg-[var(--background)]/80 transition-colors"
                      >
                        <td className="py-3.5 pl-6 pr-3">
                          <p className="font-medium text-[var(--ink)]">
                            {budget.name}
                          </p>
                          <p className="text-xs capitalize text-[var(--muted)]">
                            {budget.period}
                          </p>
                        </td>
                        <td className="py-3.5 px-3">
                          <span className="inline-block rounded-full border border-[var(--line)] bg-[var(--background)] px-2.5 py-0.5 text-xs font-medium text-[var(--muted)]">
                            {budget.category}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-right font-medium tabular-nums text-[var(--ink)]">
                          {formatCurrency(limit, budget.currency || currency)}
                        </td>
                        <td
                          className={`py-3.5 px-3 text-right font-medium tabular-nums ${
                            isOver ? "text-[var(--coral)]" : "text-[var(--ink)]"
                          }`}
                        >
                          {formatCurrency(spent, budget.currency || currency)}
                        </td>
                        <td className="py-3.5 px-3">
                          <div className="flex items-center gap-2.5">
                            <div className="h-2 flex-1 rounded-full bg-[var(--background)]">
                              <div
                                className={`h-2 rounded-full transition-all duration-500 ${barColor}`}
                                style={{
                                  width: `${Math.min(progress, 100)}%`,
                                }}
                              />
                            </div>
                            <span className="w-10 text-right text-xs font-medium tabular-nums text-[var(--muted)]">
                              {progress.toFixed(0)}%
                            </span>
                          </div>
                        </td>
                        <td
                          className={`py-3.5 px-3 text-right font-semibold tabular-nums ${
                            remaining < 0 ? "text-[var(--coral)]" : "text-[var(--blue-dark)]"
                          }`}
                        >
                          {remaining < 0 ? "-" : ""}
                          {formatCurrency(
                            Math.abs(remaining),
                            budget.currency || currency
                          )}
                        </td>
                        <td className="py-3.5 pl-3 pr-6 text-right">
                          <div className="inline-flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="small"
                              aria-label={`Edit ${budget.name}`}
                              onClick={() => handleEditBudget(budget)}
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="small"
                              aria-label={`Delete ${budget.name}`}
                              onClick={() => setDeleteTarget(budget)}
                              className="hover:text-[var(--coral)] hover:bg-[var(--background)]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create / Edit Modal */}
      <Modal
        open={open}
        onClose={() => {
          if (!saving) {
            setOpen(false);
            setEditing(null);
          }
        }}
        title={editing ? "Edit budget" : "Create budget"}
        subtitle="Set a target spending ceiling for an expense category."
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="budget-name">Budget Name</Label>
            <Input
              id="budget-name"
              placeholder="e.g. Monthly Groceries"
              autoFocus
              disabled={saving}
              {...register("name")}
            />
            {errors.name && (
              <p className="text-xs text-[var(--coral)]">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="budget-amount">Spending Limit ({currency})</Label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--muted)]">
                {getCurrencySymbol(currency)}
              </span>
              <Input
                id="budget-amount"
                type="number"
                step="0.01"
                placeholder="0.00"
                disabled={saving}
                className="pl-8 tabular-nums"
                {...register("amount")}
              />
            </div>
            {errors.amount && (
              <p className="text-xs text-[var(--coral)]">{errors.amount.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <Label htmlFor="budget-category">Category</Label>
              <select
                id="budget-category"
                disabled={saving}
                {...register("category")}
                className="h-11 w-full rounded-xl border border-[var(--sand)] bg-white px-3 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--blue-dark)]"
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="budget-period">Period</Label>
              <select
                id="budget-period"
                disabled={saving}
                {...register("period")}
                className="h-11 w-full rounded-xl border border-[var(--sand)] bg-white px-3 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--blue-dark)]"
              >
                <option value="monthly">Monthly</option>
                <option value="weekly">Weekly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={() => {
                setOpen(false);
                setEditing(null);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : editing ? "Save changes" : "Create budget"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={!!deleteTarget}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        title="Delete budget?"
        subtitle={
          deleteTarget
            ? `Remove "${deleteTarget.name}" (${deleteTarget.category})?`
            : ""
        }
      >
        <div className="flex justify-end gap-2.5 pt-2">
          <Button
            variant="outline"
            onClick={() => setDeleteTarget(null)}
            disabled={deleting}
            autoFocus
          >
            Cancel
          </Button>
          <Button variant="danger" onClick={confirmDelete} disabled={deleting}>
            {deleting ? "Deleting..." : "Delete"}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
