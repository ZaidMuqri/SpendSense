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
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/constants";

const COLLECTION = "categories";

const DEFAULT_CATEGORIES = [
  ...EXPENSE_CATEGORIES.map((name) => ({ name, type: "expense", isDefault: true })),
  ...INCOME_CATEGORIES.map((name) => ({ name, type: "income", isDefault: true })),
];

export const categoryService = {
  async initializeDefaults(userId) {
    const db = assertFirestoreReady(userId);
    const existing = await this.getByUser(userId);
    if (existing.length > 0) return existing;

    const writes = DEFAULT_CATEGORIES.map((cat) =>
      runFirestoreOp(
        addDoc(collection(db, COLLECTION), {
          ...cat,
          userId,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }),
        { label: "Initialize default category" }
      )
    );
    await Promise.all(writes);
    return this.getByUser(userId);
  },

  async getByUser(userId) {
    const db = assertFirestoreReady(userId);
    const q = query(
      collection(db, COLLECTION),
      where("userId", "==", userId),
      orderBy("type", "asc"),
      orderBy("name", "asc")
    );
    const snapshot = await runFirestoreOp(getDocs(q), {
      label: "Load categories",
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
      label: "Fetch category",
    });
    if (!docSnap.exists()) return null;
    return { id: docSnap.id, ...docSnap.data() };
  },

  async create(categoryData) {
    const db = assertFirestoreReady(categoryData?.userId);
    const data = {
      userId: categoryData.userId,
      name: String(categoryData.name || "").trim(),
      type: categoryData.type === "income" ? "income" : "expense",
      isDefault: Boolean(categoryData.isDefault),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const docRef = await runFirestoreOp(addDoc(collection(db, COLLECTION), data), {
      label: "Create category",
    });
    return { id: docRef.id, ...data };
  },

  async update(id, updates) {
    const db = assertFirestoreReady();
    const docRef = doc(db, COLLECTION, id);
    const sanitized = {};
    if (updates.name !== undefined) sanitized.name = String(updates.name).trim();
    if (updates.type !== undefined) {
      sanitized.type = updates.type === "income" ? "income" : "expense";
    }
    sanitized.updatedAt = serverTimestamp();

    await runFirestoreOp(updateDoc(docRef, sanitized), {
      label: "Update category",
    });
    return { id, ...sanitized };
  },

  async delete(id) {
    const db = assertFirestoreReady();
    await runFirestoreOp(deleteDoc(doc(db, COLLECTION, id)), {
      label: "Delete category",
    });
    return { id };
  },
};
