"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Target,
  Plus,
  Trash2,
  Edit2,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { goalService } from "@/services/goals";
import {
  formatCurrency,
  formatDate,
  getCurrencySymbol,
  getStoredCurrency,
  parseCurrencyString,
} from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Modal } from "@/components/ui/Modal";

const goalSchema = z.object({
  name: z.string().min(2, "Goal name is required"),
  targetAmount: z.string().min(1, "Target amount is required"),
  currentAmount: z.string().optional(),
  targetDate: z.string().optional(),
});

export default function GoalsPage() {
  const { user } = useAuth();
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [contributing, setContributing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [open, setOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [contributeGoal, setContributeGoal] = useState(null);
  const [contribAmount, setContribAmount] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [currency] = useState(() => getStoredCurrency());

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(goalSchema),
    defaultValues: {
      name: "",
      targetAmount: "",
      currentAmount: "0",
      targetDate: "",
    },
  });

  const loadGoals = useCallback(async () => {
    if (!user?.uid) return;
    try {
      setLoading(true);
      setLoadError(null);
      const goalsList = await goalService.getByUser(user.uid);
      setGoals(goalsList);
    } catch (error) {
      const msg = error?.message || "Failed to load goals";
      setLoadError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user?.uid) return;
    let active = true;
    goalService
      .getByUser(user.uid)
      .then((goalsList) => {
        if (!active) return;
        setGoals(goalsList);
        setLoadError(null);
        setLoading(false);
      })
      .catch((error) => {
        if (!active) return;
        const msg = error?.message || "Failed to load goals";
        setLoadError(msg);
        toast.error(msg);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const openCreateModal = () => {
    setEditingGoal(null);
    reset({
      name: "",
      targetAmount: "",
      currentAmount: "0",
      targetDate: "",
    });
    setOpen(true);
  };

  const openEditModal = (goal) => {
    setEditingGoal(goal);
    reset({
      name: goal.name || "",
      targetAmount: String(goal.targetAmount ?? ""),
      currentAmount: String(goal.currentAmount ?? 0),
      targetDate: goal.targetDate || "",
    });
    setOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget || deleting || !user?.uid) return;
    setDeleting(true);
    try {
      await goalService.delete(deleteTarget.id, user.uid);
      toast.success("Goal deleted");
      setDeleteTarget(null);
      await loadGoals();
    } catch (error) {
      toast.error(error?.message || "Failed to delete goal");
    } finally {
      setDeleting(false);
    }
  };

  const handleContributeSubmit = async (e) => {
    e.preventDefault();
    if (contributing || !user?.uid || !contributeGoal) return;
    const amt = parseCurrencyString(contribAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      toast.error("Enter a valid positive amount");
      return;
    }
    setContributing(true);
    try {
      await goalService.addContribution(contributeGoal.id, amt, user.uid);
      toast.success("Contribution added");
      setContributeGoal(null);
      setContribAmount("");
      await loadGoals();
    } catch (error) {
      toast.error(error?.message || "Failed to add contribution");
    } finally {
      setContributing(false);
    }
  };

  const onSubmit = async (data) => {
    if (saving) return;
    if (!user?.uid) {
      toast.error("You must be signed in to save a goal.");
      return;
    }

    const targetAmount = parseCurrencyString(data.targetAmount);
    const currentAmount = parseCurrencyString(data.currentAmount || 0);
    if (!Number.isFinite(targetAmount) || targetAmount <= 0) {
      toast.error("Enter a valid positive target amount");
      return;
    }
    if (!Number.isFinite(currentAmount) || currentAmount < 0) {
      toast.error("Saved amount cannot be negative");
      return;
    }

    setSaving(true);
    try {
      if (editingGoal?.id) {
        await goalService.update(
          editingGoal.id,
          {
            name: data.name.trim(),
            targetAmount,
            currentAmount,
            targetDate: data.targetDate || null,
          },
          user.uid
        );
        toast.success("Savings goal updated");
      } else {
        await goalService.create({
          userId: user.uid,
          name: data.name.trim(),
          targetAmount,
          currentAmount,
          targetDate: data.targetDate || null,
        });
        toast.success("Savings goal created");
      }
      reset({ name: "", targetAmount: "", currentAmount: "0", targetDate: "" });
      setEditingGoal(null);
      setOpen(false);
      await loadGoals();
    } catch (error) {
      console.error("Save goal failed:", error);
      toast.error(error?.message || "Failed to save goal");
    } finally {
      setSaving(false);
    }
  };

  const totalTarget = goals.reduce(
    (sum, g) => sum + Number(g.targetAmount || 0),
    0
  );
  const totalSaved = goals.reduce(
    (sum, g) => sum + Number(g.currentAmount || 0),
    0
  );
  const completedCount = goals.filter(
    (g) => Number(g.currentAmount || 0) >= Number(g.targetAmount || 0)
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--blue-dark)]">
            Milestones
          </p>
          <h2 className="mt-1 font-serif-display text-3xl font-normal text-[var(--ink)]">
            Savings Goals
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Build reserves deliberately and track every contribution.
          </p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="h-4 w-4" />
          Add goal
        </Button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-[var(--muted)]">Active Goals</p>
            <p className="mt-2 text-xl font-semibold tabular-nums text-[var(--ink)]">
              {goals.length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-[var(--muted)]">Total Target</p>
            <p className="mt-2 text-xl font-semibold tabular-nums text-[var(--ink)]">
              {formatCurrency(totalTarget, currency)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-[var(--muted)]">Total Saved</p>
            <p className="mt-2 text-xl font-semibold tabular-nums text-[var(--blue-dark)]">
              {formatCurrency(totalSaved, currency)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-[var(--muted)]">Completed</p>
            <p className="mt-2 text-xl font-semibold tabular-nums text-[var(--blue-dark)]">
              {completedCount}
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
          <Button size="small" variant="outline" onClick={loadGoals}>
            Retry
          </Button>
        </div>
      )}

      {/* Goals Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-44 rounded-2xl bg-white border border-[var(--line)] animate-pulse"
            />
          ))}
        </div>
      ) : goals.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--background)] text-[var(--blue-dark)]">
              <Target className="h-6 w-6" />
            </div>
            <p className="mt-4 text-sm font-medium text-[var(--ink)]">
              No savings goals yet
            </p>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Create a goal for an emergency fund, travel, or major purchase.
            </p>
            <Button className="mt-5" onClick={openCreateModal}>
              <Plus className="h-4 w-4" />
              Create first goal
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {goals.map((goal) => {
            const target = Number(goal.targetAmount || 0);
            const current = Number(goal.currentAmount || 0);
            const progress = target > 0 ? (current / target) * 100 : 0;
            const completed = current >= target && target > 0;
            const remaining = Math.max(0, target - current);

            return (
              <Card key={goal.id} className="flex flex-col justify-between">
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--background)] text-[var(--blue-dark)]">
                        {completed ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : (
                          <Target className="h-4 w-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-semibold text-[var(--ink)]">
                          {goal.name}
                        </h3>
                        <p className="text-xs text-[var(--muted)]">
                          {goal.targetDate
                            ? `Target ${formatDate(goal.targetDate)}`
                            : "Flexible timeline"}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        completed
                          ? "bg-[var(--background)] text-[var(--blue-dark)]"
                          : "bg-[var(--background)] text-[var(--muted)]"
                      }`}
                    >
                      {completed ? "Completed" : `${progress.toFixed(0)}%`}
                    </span>
                  </div>

                  <div>
                    <div className="flex items-baseline justify-between text-xs mb-2">
                      <span className="font-semibold tabular-nums text-[var(--blue-dark)]">
                        {formatCurrency(current, currency)}
                      </span>
                      <span className="tabular-nums text-[var(--muted)]">
                        of {formatCurrency(target, currency)}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[var(--background)]">
                      <div
                        className="h-2 rounded-full bg-[var(--blue-dark)] transition-all duration-500"
                        style={{ width: `${Math.min(progress, 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[var(--line)]">
                    <Button
                      variant={completed ? "secondary" : "soft"}
                      size="small"
                      disabled={completed}
                      onClick={() => {
                        setContributeGoal(goal);
                        setContribAmount("");
                      }}
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" />
                      {completed ? "Goal reached" : "Contribute"}
                    </Button>

                    <div className="flex items-center gap-1">
                      {!completed && (
                        <span className="mr-1 text-[11px] text-[var(--muted)] tabular-nums">
                          {formatCurrency(remaining, currency, { decimals: 0 })} left
                        </span>
                      )}
                      <Button
                        variant="ghost"
                        size="small"
                        aria-label={`Edit ${goal.name}`}
                        onClick={() => openEditModal(goal)}
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="small"
                        aria-label={`Delete ${goal.name}`}
                        onClick={() => setDeleteTarget(goal)}
                        className="hover:text-[var(--coral)] hover:bg-[var(--background)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create / Edit Goal Modal */}
      <Modal
        open={open}
        onClose={() => {
          if (!saving) {
            setOpen(false);
            setEditingGoal(null);
          }
        }}
        title={editingGoal ? "Edit savings goal" : "Create savings goal"}
        subtitle="Define a target amount and optional deadline."
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="goal-name">Goal Name</Label>
            <Input
              id="goal-name"
              placeholder="e.g. Emergency Reserve"
              autoFocus
              disabled={saving}
              {...register("name")}
            />
            {errors.name && (
              <p className="text-xs text-[var(--coral)]">{errors.name.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <Label htmlFor="goal-target">Target ({currency})</Label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--muted)]">
                  {getCurrencySymbol(currency)}
                </span>
                <Input
                  id="goal-target"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  disabled={saving}
                  className="pl-8 tabular-nums"
                  {...register("targetAmount")}
                />
              </div>
              {errors.targetAmount && (
                <p className="text-xs text-[var(--coral)]">
                  {errors.targetAmount.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="goal-current">Saved Amount</Label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--muted)]">
                  {getCurrencySymbol(currency)}
                </span>
                <Input
                  id="goal-current"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  disabled={saving}
                  className="pl-8 tabular-nums"
                  {...register("currentAmount")}
                />
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="goal-date">Target Date (optional)</Label>
            <Input
              id="goal-date"
              type="date"
              disabled={saving}
              {...register("targetDate")}
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={() => {
                setOpen(false);
                setEditingGoal(null);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : editingGoal
                ? "Save changes"
                : "Create goal"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Contribute Modal */}
      <Modal
        open={!!contributeGoal}
        onClose={() => {
          if (!contributing) setContributeGoal(null);
        }}
        title={
          contributeGoal ? `Contribute to ${contributeGoal.name}` : "Contribute"
        }
        subtitle={
          contributeGoal
            ? `Remaining to target: ${formatCurrency(
                Math.max(
                  0,
                  Number(contributeGoal.targetAmount || 0) -
                    Number(contributeGoal.currentAmount || 0)
                ),
                currency
              )}`
            : ""
        }
      >
        <form onSubmit={handleContributeSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="contrib-amount">Amount ({currency})</Label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--muted)]">
                {getCurrencySymbol(currency)}
              </span>
              <Input
                id="contrib-amount"
                type="number"
                step="0.01"
                placeholder="0.00"
                autoFocus
                disabled={contributing}
                value={contribAmount}
                onChange={(e) => setContribAmount(e.target.value)}
                className="pl-8 tabular-nums"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={contributing}
              onClick={() => setContributeGoal(null)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={contributing}>
              {contributing ? "Adding..." : "Add contribution"}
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
        title="Delete goal?"
        subtitle={
          deleteTarget
            ? `Remove "${deleteTarget.name}" permanently?`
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
