import {
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  getDoc,
} from "firebase/firestore";
import { assertFirestoreReady, runFirestoreOp } from "@/lib/firebase/firestoreUtils";

const COLLECTION = "transactions";

export const transactionService = {
  async create(transactionData) {
    const db = assertFirestoreReady(transactionData?.userId);
    const amount = Number(transactionData.amount);
    if (!transactionData.userId) throw new Error("User ID is required");
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new Error("Amount must be a positive number");
    }

    const data = {
      userId: transactionData.userId,
      description: String(transactionData.description || "").trim(),
      amount,
      currency: transactionData.currency || "INR",
      type: transactionData.type === "income" ? "income" : "expense",
      category: String(transactionData.category || "Other").trim(),
      date: String(transactionData.date || "").slice(0, 10),
      paymentMethod: String(transactionData.paymentMethod || "Cash").trim(),
      notes: String(transactionData.notes || "").trim(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const docRef = await runFirestoreOp(addDoc(collection(db, COLLECTION), data), {
      label: "Create transaction",
    });
    return { id: docRef.id, ...data };
  },

  async getById(id) {
    const db = assertFirestoreReady();
    const docRef = doc(db, COLLECTION, id);
    const docSnap = await runFirestoreOp(getDoc(docRef), {
      label: "Fetch transaction",
    });
    if (!docSnap.exists()) return null;
    return { id: docSnap.id, ...docSnap.data() };
  },

  async getByUser(userId, { limitCount = 50, filters = {} } = {}) {
    const db = assertFirestoreReady(userId);
    if (!userId) throw new Error("User ID is required");

    const constraints = [where("userId", "==", userId)];
    if (filters?.type && filters.type !== "all") {
      constraints.push(where("type", "==", filters.type));
    }
    if (filters?.startDate) {
      constraints.push(where("date", ">=", filters.startDate));
    }
    if (filters?.endDate) {
      constraints.push(where("date", "<=", filters.endDate));
    }
    constraints.push(orderBy("date", "desc"));
    constraints.push(orderBy("createdAt", "desc"));
    constraints.push(limit(limitCount));

    const q = query(collection(db, COLLECTION), ...constraints);
    const snapshot = await runFirestoreOp(getDocs(q), {
      label: "Load transactions",
    });
    return snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
    }));
  },

  async update(id, updates, userId) {
    const db = assertFirestoreReady(userId);
    const docRef = doc(db, COLLECTION, id);

    if (userId) {
      const existing = await this.getById(id);
      if (!existing) throw new Error("Transaction not found");
      if (existing.userId !== userId) {
        throw new Error("You do not have permission to edit this transaction");
      }
    }

    const sanitized = {};
    if (updates.description !== undefined) {
      sanitized.description = String(updates.description).trim();
    }
    if (updates.amount !== undefined) {
      const amount = Number(updates.amount);
      if (!Number.isFinite(amount) || amount <= 0) {
        throw new Error("Amount must be a positive number");
      }
      sanitized.amount = amount;
    }
    if (updates.currency !== undefined) sanitized.currency = updates.currency;
    if (updates.type !== undefined) {
      sanitized.type = updates.type === "income" ? "income" : "expense";
    }
    if (updates.category !== undefined) {
      sanitized.category = String(updates.category).trim();
    }
    if (updates.date !== undefined) {
      sanitized.date = String(updates.date).slice(0, 10);
    }
    if (updates.paymentMethod !== undefined) {
      sanitized.paymentMethod = String(updates.paymentMethod).trim();
    }
    if (updates.notes !== undefined) {
      sanitized.notes = String(updates.notes).trim();
    }
    sanitized.updatedAt = serverTimestamp();

    await runFirestoreOp(updateDoc(docRef, sanitized), {
      label: "Update transaction",
    });
    return { id, ...sanitized };
  },

  async delete(id, userId) {
    const db = assertFirestoreReady(userId);
    const docRef = doc(db, COLLECTION, id);

    if (userId) {
      const existing = await this.getById(id);
      if (!existing) throw new Error("Transaction not found");
      if (existing.userId !== userId) {
        throw new Error("You do not have permission to delete this transaction");
      }
    }

    await runFirestoreOp(deleteDoc(docRef), {
      label: "Delete transaction",
    });
    return { id };
  },

  async getSummary(userId, startDate, endDate) {
    const db = assertFirestoreReady(userId);
    const constraints = [where("userId", "==", userId)];
    if (startDate) {
      constraints.push(where("date", ">=", startDate));
    }
    if (endDate) {
      constraints.push(where("date", "<=", endDate));
    }
    const q = query(collection(db, COLLECTION), ...constraints);
    const snapshot = await runFirestoreOp(getDocs(q), {
      label: "Load transaction summary",
    });
    let income = 0;
    let expenses = 0;
    snapshot.forEach((docSnap) => {
      const tx = docSnap.data();
      if (tx.type === "income") income += Number(tx.amount || 0);
      if (tx.type === "expense") expenses += Number(tx.amount || 0);
    });
    return {
      income,
      expenses,
      savings: income - expenses,
      transactionCount: snapshot.size,
    };
  },
};
