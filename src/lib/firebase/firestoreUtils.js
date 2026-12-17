import { auth, db } from "@/lib/firebase/config";

export function assertFirestoreReady(expectedUserId) {
  if (!db) {
    throw new Error("Firestore is not initialized. Check your Firebase configuration.");
  }
  if (expectedUserId && auth?.currentUser && auth.currentUser.uid !== expectedUserId) {
    throw new Error("Authenticated user mismatch. Please sign in again.");
  }
  return db;
}

export function formatFirebaseError(error, fallbackMessage = "Operation failed") {
  const code = error?.code || "";
  const message = error?.message || "";

  if (code === "permission-denied") {
    return "Permission denied by Firestore security rules. Please ensure you are signed in with the owning account.";
  }
  if (code === "unauthenticated") {
    return "Your session has expired. Please sign in again.";
  }
  if (code === "failed-precondition") {
    return "Firestore query requires an index or precondition that is not yet ready.";
  }
  if (code === "not-found" || message.includes("NOT_FOUND")) {
    return "Firestore database or requested document was not found.";
  }
  if (code === "unavailable" || message.toLowerCase().includes("offline")) {
    return "Unable to reach Firestore. Check your internet connection and try again.";
  }
  if (code === "deadline-exceeded" || message.includes("timed out")) {
    return "Request timed out while waiting for Firestore. Please check your connection and try again.";
  }
  return message || fallbackMessage;
}

export async function runFirestoreOp(promise, { label = "Firestore operation", timeoutMs = 15000 } = {}) {
  let timerId;
  try {
    const timeoutPromise = new Promise((_, reject) => {
      timerId = setTimeout(() => {
        const err = new Error(`${label} timed out after ${Math.round(timeoutMs / 1000)}s. Please check your connection and try again.`);
        err.code = "deadline-exceeded";
        reject(err);
      }, timeoutMs);
    });

    return await Promise.race([promise, timeoutPromise]);
  } catch (error) {
    console.error(`[SpendSense] ${label} failed:`, error);
    const wrapped = new Error(formatFirebaseError(error, `${label} failed`));
    wrapped.code = error?.code;
    throw wrapped;
  } finally {
    if (timerId) clearTimeout(timerId);
  }
}

