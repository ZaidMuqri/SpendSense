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
import { transactionService } from "@/services/transactions";

const COLLECTION = "savingsGoals";

export const goalService = {
  async create(goalData) {
    const db = assertFirestoreReady(goalData?.userId);
    const targetAmount = Number(goalData.targetAmount);
    const currentAmount = Number(goalData.currentAmount || 0);
    if (!goalData.userId) throw new Error("User ID is required");
    if (!Number.isFinite(targetAmount) || targetAmount <= 0) {
      throw new Error("Target amount must be a positive number");
    }
    if (!Number.isFinite(currentAmount) || currentAmount < 0) {
      throw new Error("Starting amount cannot be negative");
    }

    const data = {
      userId: goalData.userId,
      name: String(goalData.name || "").trim(),
      targetAmount,
      currentAmount,
      targetDate: goalData.targetDate ? String(goalData.targetDate).slice(0, 10) : null,
      status: currentAmount >= targetAmount ? "completed" : "active",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const docRef = await runFirestoreOp(addDoc(collection(db, COLLECTION), data), {
      label: "Create savings goal",
    });

    if (currentAmount > 0) {
      try {
        await transactionService.create({
          userId: goalData.userId,
          description: `Savings Goal Contribution: ${data.name}`,
          amount: currentAmount,
          currency: goalData.currency || "INR",
          type: "expense",
          category: "Personal Care",
          date: new Date().toISOString().slice(0, 10),
          paymentMethod: "Bank Transfer",
          notes: `Automatic deduction for savings goal "${data.name}"`,
        });
      } catch (err) {
        console.error("Failed to record contribution transaction:", err);
      }
    }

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
      label: "Load savings goals",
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
      label: "Fetch savings goal",
    });
    if (!docSnap.exists()) return null;
    return { id: docSnap.id, ...docSnap.data() };
  },

  async update(id, updates, userId) {
    const db = assertFirestoreReady(userId);
    const docRef = doc(db, COLLECTION, id);

    const existing = await this.getById(id);
    if (!existing) throw new Error("Savings goal not found");
    if (userId && existing.userId !== userId) {
      throw new Error("You do not have permission to update this goal");
    }

    const sanitized = {};
    if (updates.name !== undefined) sanitized.name = String(updates.name).trim();
    if (updates.targetAmount !== undefined) {
      const target = Number(updates.targetAmount);
      if (!Number.isFinite(target) || target <= 0) {
        throw new Error("Target amount must be a positive number");
      }
      sanitized.targetAmount = target;
    }
    if (updates.currentAmount !== undefined) {
      const current = Number(updates.currentAmount);
      if (!Number.isFinite(current) || current < 0) {
        throw new Error("Saved amount cannot be negative");
      }
      sanitized.currentAmount = current;
    }
    if (updates.targetDate !== undefined) {
      sanitized.targetDate = updates.targetDate
        ? String(updates.targetDate).slice(0, 10)
        : null;
    }
    const finalTarget = sanitized.targetAmount ?? Number(existing.targetAmount || 0);
    const finalCurrent = sanitized.currentAmount ?? Number(existing.currentAmount || 0);
    if (updates.status && ["active", "completed", "paused"].includes(updates.status)) {
      sanitized.status = updates.status;
    } else if (finalTarget > 0) {
      sanitized.status = finalCurrent >= finalTarget ? "completed" : "active";
    }
    sanitized.updatedAt = serverTimestamp();

    await runFirestoreOp(updateDoc(docRef, sanitized), {
      label: "Update savings goal",
    });
    return { id, ...sanitized };
  },

  async delete(id, userId) {
    const db = assertFirestoreReady(userId);
    const docRef = doc(db, COLLECTION, id);

    if (userId) {
      const existing = await this.getById(id);
      if (!existing) throw new Error("Savings goal not found");
      if (existing.userId !== userId) {
        throw new Error("You do not have permission to delete this goal");
      }
    }

    await runFirestoreOp(deleteDoc(docRef), {
      label: "Delete savings goal",
    });
    return { id };
  },

  async addContribution(id, amount, userId) {
    const db = assertFirestoreReady(userId);
    const contribution = Number(amount);
    if (!Number.isFinite(contribution) || contribution <= 0) {
      throw new Error("Contribution amount must be positive");
    }

    const goal = await this.getById(id);
    if (!goal) throw new Error("Goal not found");
    if (userId && goal.userId !== userId) {
      throw new Error("You do not have permission to contribute to this goal");
    }

    const newCurrent = Number(goal.currentAmount || 0) + contribution;
    const status =
      Number(goal.targetAmount || 0) > 0 && newCurrent >= Number(goal.targetAmount)
        ? "completed"
        : "active";

    await runFirestoreOp(
      updateDoc(doc(db, COLLECTION, id), {
        currentAmount: newCurrent,
        status,
        updatedAt: serverTimestamp(),
      }),
      { label: "Add goal contribution" }
    );

    try {
      await transactionService.create({
        userId: goal.userId,
        description: `Savings Goal Contribution: ${goal.name}`,
        amount: contribution,
        currency: goal.currency || "INR",
        type: "expense",
        category: "Personal Care",
        date: new Date().toISOString().slice(0, 10),
        paymentMethod: "Bank Transfer",
        notes: `Automatic deduction for savings goal "${goal.name}"`,
      });
    } catch (err) {
      console.error("Failed to record contribution transaction:", err);
    }

    return { id, currentAmount: newCurrent, status };
  },
};
