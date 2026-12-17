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
} from "firebase/firestore";
import { assertFirestoreReady, runFirestoreOp } from "@/lib/firebase/firestoreUtils";

const COLLECTION = "notifications";

export const notificationService = {
  async create(notificationData) {
    const db = assertFirestoreReady(notificationData?.userId);
    const data = {
      userId: notificationData.userId,
      title: String(notificationData.title || "").trim(),
      body: String(notificationData.body || "").trim(),
      type: String(notificationData.type || "info").trim(),
      read: false,
      ...(notificationData.category ? { category: String(notificationData.category) } : {}),
      ...(notificationData.budgetId ? { budgetId: String(notificationData.budgetId) } : {}),
      createdAt: serverTimestamp(),
    };
    const docRef = await runFirestoreOp(addDoc(collection(db, COLLECTION), data), {
      label: "Create notification",
    });
    return { id: docRef.id, ...data };
  },

  async getByUser(userId, { limitCount = 50 } = {}) {
    const db = assertFirestoreReady(userId);
    const q = query(
      collection(db, COLLECTION),
      where("userId", "==", userId),
      orderBy("createdAt", "desc"),
      limit(limitCount)
    );
    const snapshot = await runFirestoreOp(getDocs(q), {
      label: "Load notifications",
    });
    return snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
    }));
  },

  async markAsRead(id) {
    const db = assertFirestoreReady();
    await runFirestoreOp(updateDoc(doc(db, COLLECTION, id), { read: true }), {
      label: "Mark notification read",
    });
    return { id };
  },

  async markAllAsRead(userId) {
    const db = assertFirestoreReady(userId);
    const notifications = await this.getByUser(userId);
    const updates = notifications
      .filter((n) => !n.read)
      .map((n) =>
        runFirestoreOp(updateDoc(doc(db, COLLECTION, n.id), { read: true }), {
          label: "Mark notification read",
        })
      );
    await Promise.all(updates);
    return { count: updates.length };
  },

  async delete(id) {
    const db = assertFirestoreReady();
    await runFirestoreOp(deleteDoc(doc(db, COLLECTION, id)), {
      label: "Delete notification",
    });
    return { id };
  },

  async getUnreadCount(userId) {
    const db = assertFirestoreReady(userId);
    const q = query(
      collection(db, COLLECTION),
      where("userId", "==", userId),
      where("read", "==", false)
    );
    const snapshot = await runFirestoreOp(getDocs(q), {
      label: "Count unread notifications",
    });
    return snapshot.size;
  },
};
