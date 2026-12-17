import {
  collection,
  query,
  where,
  orderBy,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  getDoc,
} from "firebase/firestore";
import { assertFirestoreReady, runFirestoreOp } from "@/lib/firebase/firestoreUtils";
import { notificationService } from "@/services/notifications";
import { formatCurrency } from "@/lib/utils";

const COLLECTION = "budgets";

export const budgetService = {
  async create(budgetData) {
    const db = assertFirestoreReady(budgetData?.userId);
    const amount = Number(budgetData.amount);
    if (!budgetData.userId) throw new Error("User ID is required");
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new Error("Budget limit must be a positive number");
    }

    const data = {
      userId: budgetData.userId,
      name: String(budgetData.name || "").trim(),
      amount,
      currency: budgetData.currency || "INR",
      category: String(budgetData.category || "Other").trim(),
      period: ["monthly", "weekly", "yearly"].includes(budgetData.period)
        ? budgetData.period
        : "monthly",
      spent: Number(budgetData.spent || 0),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const docRef = await runFirestoreOp(addDoc(collection(db, COLLECTION), data), {
      label: "Create budget",
    });
    return { id: docRef.id, ...data };
  },

  async getByUser(userId) {
    const db = assertFirestoreReady(userId);
    if (!userId) throw new Error("User ID is required");
    const q = query(
      collection(db, COLLECTION),
      where("userId", "==", userId),
      orderBy("createdAt", "desc")
    );
    const snapshot = await runFirestoreOp(getDocs(q), {
      label: "Load budgets",
    });
    return snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
    }));
  },

  async getById(id) {
    const db = assertFirestoreReady();
    const docRef = doc(db, COLLECTION, id);
    const docSnap = await runFirestoreOp(getDoc(docRef), {
      label: "Fetch budget",
    });
    if (!docSnap.exists()) return null;
    return { id: docSnap.id, ...docSnap.data() };
  },

  async update(id, updates, userId) {
    const db = assertFirestoreReady(userId);
    const docRef = doc(db, COLLECTION, id);

    if (userId) {
      const existing = await this.getById(id);
      if (!existing) throw new Error("Budget not found");
      if (existing.userId !== userId) {
        throw new Error("You do not have permission to update this budget");
      }
    }

    const sanitized = {};
    if (updates.name !== undefined) sanitized.name = String(updates.name).trim();
    if (updates.amount !== undefined) {
      const amount = Number(updates.amount);
      if (!Number.isFinite(amount) || amount <= 0) {
        throw new Error("Budget limit must be a positive number");
      }
      sanitized.amount = amount;
    }
    if (updates.currency !== undefined) sanitized.currency = updates.currency;
    if (updates.category !== undefined) {
      sanitized.category = String(updates.category).trim();
    }
    if (updates.period !== undefined) {
      sanitized.period = ["monthly", "weekly", "yearly"].includes(updates.period)
        ? updates.period
        : "monthly";
    }
    if (updates.spent !== undefined) {
      sanitized.spent = Math.max(0, Number(updates.spent || 0));
    }
    sanitized.updatedAt = serverTimestamp();

    await runFirestoreOp(updateDoc(docRef, sanitized), {
      label: "Update budget",
    });
    return { id, ...sanitized };
  },

  async delete(id, userId) {
    const db = assertFirestoreReady(userId);
    const docRef = doc(db, COLLECTION, id);

    if (userId) {
      const existing = await this.getById(id);
      if (!existing) throw new Error("Budget not found");
      if (existing.userId !== userId) {
        throw new Error("You do not have permission to delete this budget");
      }
    }

    await runFirestoreOp(deleteDoc(docRef), {
      label: "Delete budget",
    });
    return { id };
  },

  async generateBudgetNotifications(userId, spendingByCategory) {
    assertFirestoreReady(userId);
    const budgets = await this.getByUser(userId);
    const notifications = [];

    for (const budget of budgets) {
      const spent = Number(spendingByCategory[budget.category] || 0);
      const limitAmt = Number(budget.amount || 0);
      if (limitAmt <= 0) continue;

      const utilization = spent / limitAmt;
      let title, body, type;

      if (spent > limitAmt) {
        title = "Budget exceeded";
        body = `You've exceeded your ${budget.category} budget (${formatCurrency(spent, budget.currency || "INR")} of ${formatCurrency(limitAmt, budget.currency || "INR")}).`;
        type = "budget_exceeded";
      } else if (utilization >= 0.9) {
        title = "Budget nearly exhausted";
        body = `Your ${budget.category} budget is ${Math.round(utilization * 100)}% used.`;
        type = "budget_warning";
      } else if (utilization >= 0.7) {
        title = "Budget approaching limit";
        body = `Your ${budget.category} budget is ${Math.round(utilization * 100)}% used.`;
        type = "budget_warning";
      } else {
        continue;
      }

      notifications.push(
        notificationService.create({
          userId,
          title,
          body,
          type,
          category: budget.category,
          budgetId: budget.id,
        })
      );
    }

    return Promise.all(notifications);
  },
};
