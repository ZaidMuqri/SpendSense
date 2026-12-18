"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { transactionService } from "@/services/transactions";
import { mlService } from "@/services/ml";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, PAYMENT_METHODS } from "@/constants";
import { getCurrencySymbol, getStoredCurrency, parseCurrencyString } from "@/lib/utils";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";

const transactionSchema = z.object({
  description: z.string().min(2, "Description is required"),
  amount: z.string().min(1, "Amount is required"),
  type: z.enum(["income", "expense"]),
  category: z.string().min(1, "Category is required"),
  date: z.string().min(1, "Date is required"),
  paymentMethod: z.string().min(1, "Payment method is required"),
  notes: z.string().optional(),
});

export function AddTransactionModal({
  open,
  onClose,
  editingTransaction = null,
  onSuccess,
}) {
  const { user } = useAuth();
  const [saving, setSaving] = useState(false);
  const [suggestedCategory, setSuggestedCategory] = useState("");
  const currency = getStoredCurrency();
  const currencySymbol = getCurrencySymbol(currency);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      description: "",
      amount: "",
      type: "expense",
      category: "Food & Dining",
      date: new Date().toISOString().split("T")[0],
      paymentMethod: "UPI",
      notes: "",
    },
  });

  const currentType = watch("type");
  const categories = currentType === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  useEffect(() => {
    if (!open) return;
    if (editingTransaction) {
      reset({
        description: editingTransaction.description || "",
        amount: String(editingTransaction.amount ?? ""),
        type: editingTransaction.type || "expense",
        category: editingTransaction.category || "Other",
        date: editingTransaction.date || new Date().toISOString().split("T")[0],
        paymentMethod: editingTransaction.paymentMethod || "UPI",
        notes: editingTransaction.notes || "",
      });
      setSuggestedCategory("");
    } else {
      reset({
        description: "",
        amount: "",
        type: "expense",
        category: "Food & Dining",
        date: new Date().toISOString().split("T")[0],
        paymentMethod: "UPI",
        notes: "",
      });
      setSuggestedCategory("");
    }
  }, [open, editingTransaction, reset]);

  const handleDescriptionChange = (desc) => {
    if (currentType === "expense") {
      const suggestion = mlService.suggestCategory(desc);
      setSuggestedCategory(suggestion && suggestion !== "Other" ? suggestion : "");
    } else {
      setSuggestedCategory("");
    }
  };

  const onSubmit = async (data) => {
    if (saving) return;
    if (!user?.uid) {
      toast.error("You must be signed in to save a transaction.");
      return;
    }

    const amount = parseCurrencyString(data.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error("Please enter a valid positive amount");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        description: data.description.trim(),
        amount,
        currency,
        type: data.type,
        category: data.category || suggestedCategory || "Other",
        date: data.date,
        paymentMethod: data.paymentMethod,
        notes: data.notes?.trim() || "",
      };

      if (editingTransaction?.id) {
        await transactionService.update(editingTransaction.id, payload, user.uid);
        toast.success("Transaction updated");
      } else {
        await transactionService.create({
          userId: user.uid,
          ...payload,
        });
        toast.success("Transaction recorded");
      }

      window.dispatchEvent(new CustomEvent("spendsense:transactions-updated"));
      await onSuccess?.();
      onClose?.();
    } catch (error) {
      console.error("Save transaction failed:", error);
      toast.error(error?.message || "Failed to save transaction");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={() => {
        if (!saving) onClose?.();
      }}
      title={editingTransaction ? "Edit transaction" : "Record transaction"}
      subtitle="Log income or expenses to keep your cash flow up to date."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[var(--background)] border border-[var(--line)]">
          {["expense", "income"].map((t) => (
            <button
              key={t}
              type="button"
              disabled={saving}
              onClick={() => {
                setValue("type", t);
                setValue("category", t === "income" ? "Salary" : "Food & Dining");
                setSuggestedCategory("");
              }}
              className={`h-9 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${
                currentType === t
                  ? t === "income"
                    ? "bg-[var(--blue-dark)] text-white shadow-sm"
                    : "bg-[var(--coral)] text-white shadow-sm"
                  : "text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="tx-description">Description</Label>
          <Input
            id="tx-description"
            placeholder="e.g. Whole Foods groceries"
            autoFocus
            disabled={saving}
            {...register("description", {
              onChange: (e) => handleDescriptionChange(e.target.value),
            })}
          />
          {errors.description && (
            <p className="text-xs text-[var(--coral)]">{errors.description.message}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="space-y-1.5">
            <Label htmlFor="tx-amount">Amount ({currency})</Label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-[var(--muted)]">
                {currencySymbol}
              </span>
              <Input
                id="tx-amount"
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

          <div className="space-y-1.5">
            <Label htmlFor="tx-date">Date</Label>
            <Input id="tx-date" type="date" disabled={saving} {...register("date")} />
            {errors.date && (
              <p className="text-xs text-[var(--coral)]">{errors.date.message}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="space-y-1.5">
            <Label htmlFor="tx-category">Category</Label>
            <select
              id="tx-category"
              disabled={saving}
              {...register("category")}
              className="h-11 w-full rounded-xl border border-[var(--sand)] bg-white px-3 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--blue-dark)] focus:ring-2 focus:ring-[var(--blue-dark)]/15"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="text-xs text-[var(--coral)]">{errors.category.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tx-method">Payment Method</Label>
            <select
              id="tx-method"
              disabled={saving}
              {...register("paymentMethod")}
              className="h-11 w-full rounded-xl border border-[var(--sand)] bg-white px-3 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--blue-dark)] focus:ring-2 focus:ring-[var(--blue-dark)]/15"
            >
              {PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>

        {suggestedCategory && (
          <div className="flex items-center justify-between rounded-xl bg-[var(--background)] px-3 py-2 text-xs text-[var(--blue-dark)]">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Sparkles className="h-3.5 w-3.5" />
              Suggested category: {suggestedCategory}
            </span>
            <button
              type="button"
              onClick={() => setValue("category", suggestedCategory)}
              className="font-semibold underline underline-offset-2 cursor-pointer"
            >
              Apply
            </button>
          </div>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="tx-notes">Notes (optional)</Label>
          <Input
            id="tx-notes"
            placeholder="Merchant or reference note"
            disabled={saving}
            {...register("notes")}
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving
              ? "Saving..."
              : editingTransaction
              ? "Save changes"
              : "Save transaction"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
