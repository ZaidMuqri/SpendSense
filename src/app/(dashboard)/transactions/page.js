"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  ArrowUpRight,
  ArrowDownRight,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { transactionService } from "@/services/transactions";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/constants";
import { formatCurrency, formatDate, getStoredCurrency } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { AddTransactionModal } from "@/components/transactions/AddTransactionModal";

function TransactionsInner({ initialQ }) {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState(initialQ);
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);
  const [currency] = useState(() => getStoredCurrency());
  const PAGE_SIZE = 10;

  const loadTransactions = useCallback(async () => {
    if (!user?.uid) return;
    try {
      setLoading(true);
      setLoadError(null);
      const txs = await transactionService.getByUser(user.uid, {
        limitCount: 150,
        filters: {
          startDate: startDate || undefined,
          endDate: endDate || undefined,
        },
      });
      setTransactions(txs);
    } catch (error) {
      const msg = error?.message || "Failed to load transactions";
      setLoadError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [user, startDate, endDate]);

  useEffect(() => {
    if (!user?.uid) return;
    let active = true;
    transactionService
      .getByUser(user.uid, {
        limitCount: 150,
        filters: {
          startDate: startDate || undefined,
          endDate: endDate || undefined,
        },
      })
      .then((txs) => {
        if (!active) return;
        setTransactions(txs);
        setLoadError(null);
        setLoading(false);
      })
      .catch((error) => {
        if (!active) return;
        const msg = error?.message || "Failed to load transactions";
        setLoadError(msg);
        toast.error(msg);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, startDate, endDate]);

  useEffect(() => {
    const onUpdated = () => loadTransactions();
    window.addEventListener("spendsense:transactions-updated", onUpdated);
    return () =>
      window.removeEventListener("spendsense:transactions-updated", onUpdated);
  }, [loadTransactions]);

  const filtered = transactions.filter((tx) => {
    const matchSearch = (tx.description || "")
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchType = typeFilter === "all" || tx.type === typeFilter;
    const matchCategory =
      categoryFilter === "all" || tx.category === categoryFilter;
    return matchSearch && matchType && matchCategory;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const totalIncome = filtered
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);
  const totalExpenses = filtered
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const allCategories = Array.from(
    new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES])
  );

  const confirmDelete = async () => {
    if (!deleteTarget || deleting || !user?.uid) return;
    setDeleting(true);
    try {
      await transactionService.delete(deleteTarget.id, user.uid);
      toast.success("Transaction deleted");
      setDeleteTarget(null);
      window.dispatchEvent(new CustomEvent("spendsense:transactions-updated"));
      await loadTransactions();
    } catch (error) {
      toast.error(error?.message || "Failed to delete transaction");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--blue-dark)]">
            Ledger
          </p>
          <h2 className="mt-1 font-serif-display text-3xl font-normal text-[var(--ink)]">
            Transactions
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Review, filter, and manage every income and expense entry.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingTx(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Add transaction
        </Button>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryTile
          label="Total Income"
          value={formatCurrency(totalIncome, currency)}
          tone="emerald"
        />
        <SummaryTile
          label="Total Expenses"
          value={formatCurrency(totalExpenses, currency)}
          tone="coral"
        />
        <SummaryTile
          label="Net Balance"
          value={formatCurrency(totalIncome - totalExpenses, currency)}
          tone={totalIncome - totalExpenses >= 0 ? "emerald" : "coral"}
        />
        <SummaryTile
          label="Matching Entries"
          value={String(filtered.length)}
          tone="neutral"
        />
      </div>

      {loadError && (
        <div className="flex flex-col gap-3 rounded-2xl border border-[var(--sand)] bg-[var(--background)] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5 text-xs text-[var(--coral)]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{loadError}</span>
          </div>
          <Button size="small" variant="outline" onClick={loadTransactions}>
            Retry
          </Button>
        </div>
      )}

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        <div className="relative md:col-span-4">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted)]" />
          <Input
            placeholder="Search by description..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-10"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by type"
          className="md:col-span-2 h-11 rounded-xl border border-[var(--sand)] bg-white px-3 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--blue-dark)]"
        >
          <option value="all">All types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by category"
          className="md:col-span-2 h-11 rounded-xl border border-[var(--sand)] bg-white px-3 text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--blue-dark)]"
        >
          <option value="all">All categories</option>
          {allCategories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <Input
          type="date"
          aria-label="From date"
          value={startDate}
          onChange={(e) => {
            setStartDate(e.target.value);
            setPage(1);
          }}
          className="md:col-span-2"
        />
        <Input
          type="date"
          aria-label="To date"
          value={endDate}
          onChange={(e) => {
            setEndDate(e.target.value);
            setPage(1);
          }}
          className="md:col-span-2"
        />
      </div>

      {/* Transactions Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-12 rounded-xl bg-[var(--background)] animate-pulse"
                />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <p className="text-sm font-medium text-[var(--ink)]">
                No matching transactions found
              </p>
              <p className="mt-1 text-xs text-[var(--muted)]">
                Try clearing your filters or record a new transaction.
              </p>
            </div>
          ) : (
            <div
              tabIndex={0}
              role="region"
              aria-label="Transactions list"
              className="overflow-x-auto"
            >
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--line)] bg-[var(--background)]/70 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                    <th className="py-3.5 pl-6 pr-3">Description</th>
                    <th className="py-3.5 px-3">Category</th>
                    <th className="py-3.5 px-3">Date &amp; Method</th>
                    <th className="py-3.5 px-3">Type</th>
                    <th className="py-3.5 px-3 text-right">Amount</th>
                    <th className="py-3.5 pl-3 pr-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)]">
                  {paginated.map((tx) => (
                    <tr
                      key={tx.id}
                      className="hover:bg-[var(--background)]/80 transition-colors"
                    >
                      <td className="py-3.5 pl-6 pr-3">
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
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
                          </span>
                          <div className="min-w-0">
                            <p className="font-medium text-[var(--ink)]">
                              {tx.description}
                            </p>
                            {tx.notes && (
                              <p className="text-xs text-[var(--muted)] truncate max-w-xs">
                                {tx.notes}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="inline-block rounded-full border border-[var(--line)] bg-[var(--background)] px-2.5 py-0.5 text-xs font-medium text-[var(--muted)]">
                          {tx.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-3">
                        <p className="text-sm text-[var(--ink)]">
                          {formatDate(tx.date)}
                        </p>
                        <p className="text-xs text-[var(--muted)]">
                          {tx.paymentMethod}
                        </p>
                      </td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                            tx.type === "income"
                              ? "bg-[var(--background)] text-[var(--blue-dark)]"
                              : "bg-[var(--background)] text-[var(--coral)]"
                          }`}
                        >
                          {tx.type}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        <span
                          className={`font-semibold tabular-nums ${
                            tx.type === "income"
                              ? "text-[var(--blue-dark)]"
                              : "text-[var(--coral)]"
                          }`}
                        >
                          {tx.type === "income" ? "+" : "-"}
                          {formatCurrency(tx.amount, tx.currency || currency)}
                        </span>
                      </td>
                      <td className="py-3.5 pl-3 pr-6 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="small"
                            aria-label={`Edit ${tx.description}`}
                            onClick={() => {
                              setEditingTx(tx);
                              setModalOpen(true);
                            }}
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="small"
                            aria-label={`Delete ${tx.description}`}
                            onClick={() => setDeleteTarget(tx)}
                            className="hover:text-[var(--coral)] hover:bg-[var(--background)]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {filtered.length > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-xs text-[var(--muted)]">
          <p>
            Showing {(safePage - 1) * PAGE_SIZE + 1} to{" "}
            {Math.min(safePage * PAGE_SIZE, filtered.length)} of{" "}
            {filtered.length} transactions
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="small"
              disabled={safePage === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <span className="px-2 font-medium text-[var(--ink)]">
              Page {safePage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="small"
              disabled={safePage === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      <AddTransactionModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTx(null);
        }}
        editingTransaction={editingTx}
        onSuccess={loadTransactions}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        open={!!deleteTarget}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        title="Delete transaction?"
        subtitle={
          deleteTarget
            ? `This will permanently remove "${deleteTarget.description}" (${formatCurrency(
                deleteTarget.amount,
                deleteTarget.currency || currency
              )}).`
            : ""
        }
      >
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button
            variant="outline"
            onClick={() => setDeleteTarget(null)}
            disabled={deleting}
            autoFocus
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={confirmDelete}
            disabled={deleting}
          >
            {deleting ? "Deleting..." : "Delete"}
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function TransactionsContent() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") || "";
  return <TransactionsInner key={initialQ} initialQ={initialQ} />;
}

export default function TransactionsPage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 rounded-2xl bg-[var(--line)] animate-pulse" />
      }
    >
      <TransactionsContent />
    </Suspense>
  );
}

function SummaryTile({ label, value, tone }) {
  const toneClass =
    tone === "emerald"
      ? "text-[var(--blue-dark)]"
      : tone === "coral"
      ? "text-[var(--coral)]"
      : "text-[var(--ink)]";
  return (
    <Card>
      <CardContent className="p-5">
        <p className="text-xs font-medium text-[var(--muted)]">{label}</p>
        <p className={`mt-2 text-xl font-semibold tabular-nums ${toneClass}`}>
          {value}
        </p>
      </CardContent>
    </Card>
  );
}
