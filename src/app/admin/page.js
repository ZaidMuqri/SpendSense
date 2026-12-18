"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Users,
  List,
  BarChart3,
  Activity,
  Plus,
  Trash2,
  Edit2,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { ADMIN_NAVIGATION } from "@/constants";
import { categoryService } from "@/services/categories";
import { transactionService } from "@/services/transactions";
import { notificationService } from "@/services/notifications";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { BrandMark } from "@/components/ui/BrandMark";

const ICON_MAP = {
  Users,
  List,
  BarChart: BarChart3,
  Activity,
};

export default function AdminPage() {
  const { user, loading } = useAuth();
  const [activeSection, setActiveSection] = useState("users");

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--background)]">
        <div className="h-9 w-9 rounded-full border-2 border-[var(--blue-dark)] border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--background)] px-4 text-center">
        <BrandMark href="/" size="lg" />
        <h1 className="mt-6 font-serif-display text-3xl text-[var(--ink)]">
          Sign in required
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Sign in with an administrator account to access this console.
        </p>
        <Link
          href="/login"
          className="mt-6 rounded-full bg-[var(--blue-dark)] px-6 py-2.5 text-sm font-medium text-white"
        >
          Go to sign in
        </Link>
      </div>
    );
  }

  const isAdmin =
    user.email &&
    (user.email.endsWith("@admin.com") ||
      user.email === "admin@spendsense.local");

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--background)] px-4 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--background)] text-[var(--coral)]">
          <Activity className="h-7 w-7" />
        </div>
        <h1 className="mt-5 font-serif-display text-3xl text-[var(--ink)]">
          Access Denied
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          You don&apos;t have permission to access the admin panel.
        </p>
        <Link
          href="/dashboard"
          className="mt-6 rounded-full bg-[var(--blue-dark)] px-6 py-2.5 text-sm font-medium text-white hover:bg-[var(--blue-dark)] transition-colors"
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--ink)]">
      <header className="border-b border-[var(--line)] bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandMark href="/dashboard" size="md" />
          <Link
            href="/dashboard"
            className="text-xs font-medium text-[var(--blue-dark)] hover:underline"
          >
            ← Back to Dashboard
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--blue-dark)]">
            Administration
          </p>
          <h1 className="mt-1 font-serif-display text-3xl text-[var(--ink)]">
            Admin Panel
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Manage categories, system activity, and workspace metrics.
          </p>
        </div>

        <div className="flex flex-col gap-6 md:flex-row">
          <aside className="flex md:w-56 shrink-0 flex-row md:flex-col gap-1.5 overflow-x-auto">
            {ADMIN_NAVIGATION.map((item) => {
              const Icon = ICON_MAP[item.icon];
              const key = item.label.toLowerCase();
              const active = activeSection === key;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setActiveSection(key)}
                  className={`inline-flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? "bg-[var(--background)] text-[var(--blue-dark)]"
                      : "text-[var(--muted)] hover:bg-[var(--line)]"
                  }`}
                >
                  {Icon && <Icon className="h-4 w-4" />}
                  {item.label}
                </button>
              );
            })}
          </aside>

          <div className="flex-1 min-w-0">
            {activeSection === "users" && <AdminUsers user={user} />}
            {activeSection === "categories" && <AdminCategories user={user} />}
            {activeSection === "statistics" && <AdminStatistics user={user} />}
            {activeSection === "activity logs" && <AdminActivity user={user} />}
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminUsers({ user }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Users</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--line)] bg-[var(--background)]/70 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                <th className="py-3 pl-6 pr-3">Name</th>
                <th className="py-3 px-3">Email</th>
                <th className="py-3 px-3">Role</th>
                <th className="py-3 pl-3 pr-6 text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-[var(--line)]">
                <td className="py-4 pl-6 pr-3 font-medium text-[var(--ink)]">
                  {user.displayName || "Admin User"}
                </td>
                <td className="py-4 px-3 text-[var(--muted)]">{user.email}</td>
                <td className="py-4 px-3 font-medium text-[var(--blue-dark)]">
                  Administrator
                </td>
                <td className="py-4 pl-3 pr-6 text-right">
                  <span className="rounded-full bg-[var(--background)] px-2.5 py-0.5 text-xs font-medium text-[var(--blue-dark)]">
                    Active
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

function AdminCategories({ user }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState("");
  const [type, setType] = useState("expense");

  const loadCategories = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      await categoryService.initializeDefaults(user.uid);
      const list = await categoryService.getByUser(user.uid);
      setCategories(list);
    } catch (error) {
      toast.error("Failed to load categories");
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    categoryService
      .initializeDefaults(user.uid)
      .then(() => categoryService.getByUser(user.uid))
      .then((list) => {
        if (!active) return;
        setCategories(list);
        setLoading(false);
      })
      .catch((error) => {
        if (!active) return;
        toast.error("Failed to load categories");
        console.error(error);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  function openCreate() {
    setEditingId(null);
    setName("");
    setType("expense");
    setFormOpen(true);
  }

  function openEdit(cat) {
    setEditingId(cat.id);
    setName(cat.name);
    setType(cat.type);
    setFormOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    try {
      if (editingId) {
        await categoryService.update(editingId, { name, type });
      } else {
        await categoryService.create({ name, type, userId: user.uid });
      }
      setFormOpen(false);
      await loadCategories();
      toast.success("Category saved");
    } catch (error) {
      toast.error("Failed to save category");
      console.error(error);
    }
  }

  async function handleDelete(id) {
    try {
      await categoryService.delete(id);
      await loadCategories();
      toast.success("Category deleted");
    } catch (error) {
      toast.error("Failed to delete category");
      console.error(error);
    }
  }

  if (loading) {
    return (
      <div className="h-48 animate-pulse rounded-2xl bg-white border border-[var(--line)]" />
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle>Categories</CardTitle>
        <Button onClick={openCreate} size="small">
          <Plus className="h-3.5 w-3.5" />
          Add Category
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {formOpen && (
          <form
            onSubmit={handleSave}
            className="rounded-xl border border-[var(--line)] bg-[var(--background)] p-4 space-y-3"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="cat-name">Name</Label>
                <Input
                  id="cat-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Groceries"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cat-type">Type</Label>
                <select
                  id="cat-type"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[var(--sand)] bg-white px-3 text-sm text-[var(--ink)]"
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="submit" size="small">
                Save
              </Button>
              <Button
                type="button"
                variant="outline"
                size="small"
                onClick={() => setFormOpen(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--line)] text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                <th className="py-3">Name</th>
                <th className="py-3">Type</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {categories.map((cat) => (
                <tr key={cat.id}>
                  <td className="py-3 font-medium text-[var(--ink)]">{cat.name}</td>
                  <td className="py-3 capitalize text-[var(--muted)]">{cat.type}</td>
                  <td className="py-3 text-right">
                    <div className="inline-flex gap-1">
                      <Button
                        variant="ghost"
                        size="small"
                        onClick={() => openEdit(cat)}
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="small"
                        onClick={() => handleDelete(cat.id)}
                        className="hover:text-[var(--coral)] hover:bg-[var(--background)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && (
                <tr>
                  <td
                    colSpan={3}
                    className="py-8 text-center text-xs text-[var(--muted)]"
                  >
                    No categories found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

function AdminStatistics({ user }) {
  const [stats, setStats] = useState({
    users: 1,
    transactions: 0,
    categories: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let active = true;
    Promise.all([
      transactionService.getByUser(user.uid),
      categoryService.getByUser(user.uid),
    ])
      .then(([transactions, categories]) => {
        if (!active) return;
        setStats({
          users: 1,
          transactions: transactions.length,
          categories: categories.length,
        });
        setLoading(false);
      })
      .catch((error) => {
        if (!active) return;
        console.error(error);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-24 rounded-2xl bg-white border border-[var(--line)] animate-pulse"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Card>
        <CardContent className="p-5">
          <p className="text-xs font-medium text-[var(--muted)]">Total Users</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-[var(--ink)]">
            {stats.users}
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-5">
          <p className="text-xs font-medium text-[var(--muted)]">
            Total Transactions
          </p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-[var(--ink)]">
            {stats.transactions}
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-5">
          <p className="text-xs font-medium text-[var(--muted)]">Total Categories</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-[var(--ink)]">
            {stats.categories}
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-5">
          <p className="text-xs font-medium text-[var(--muted)]">System Status</p>
          <p className="mt-2 text-2xl font-semibold text-[var(--blue-dark)]">Online</p>
        </CardContent>
      </Card>
    </div>
  );
}

function AdminActivity({ user }) {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let active = true;
    Promise.all([
      transactionService.getByUser(user.uid, { limitCount: 20 }),
      notificationService.getByUser(user.uid, { limitCount: 20 }),
    ])
      .then(([transactions, notifications]) => {
        if (!active) return;
        const activity = [
          ...transactions.map((tx) => ({
            id: `tx-${tx.id}`,
            action: `${tx.type === "income" ? "Income" : "Expense"} recorded`,
            detail: `${tx.description} — ${tx.amount} ${tx.currency || "INR"}`,
            time: tx.date || tx.createdAt,
          })),
          ...notifications.map((n) => ({
            id: `notif-${n.id}`,
            action: "Notification",
            detail: n.title,
            time: n.createdAt,
          })),
        ].sort((a, b) => new Date(b.time) - new Date(a.time));

        setActivities(activity.slice(0, 30));
        setLoading(false);
      })
      .catch((error) => {
        if (!active) return;
        console.error(error);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-12 animate-pulse rounded-xl bg-white border border-[var(--line)]"
          />
        ))}
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Activity Logs</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--line)] bg-[var(--background)]/70 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                <th className="py-3 pl-6 pr-3">Action</th>
                <th className="py-3 px-3">Details</th>
                <th className="py-3 pl-3 pr-6 text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {activities.map((act) => (
                <tr key={act.id}>
                  <td className="py-3 pl-6 pr-3 font-medium text-[var(--ink)]">
                    {act.action}
                  </td>
                  <td className="py-3 px-3 text-[var(--muted)]">{act.detail}</td>
                  <td className="py-3 pl-3 pr-6 text-right text-xs text-[var(--muted)]">
                    {act.time ? new Date(act.time).toLocaleString() : "—"}
                  </td>
                </tr>
              ))}
              {activities.length === 0 && (
                <tr>
                  <td
                    colSpan={3}
                    className="py-8 text-center text-xs text-[var(--muted)]"
                  >
                    No activity logs available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
