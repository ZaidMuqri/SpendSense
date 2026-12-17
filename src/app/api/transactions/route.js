import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { adminAuth, adminDb } from "@/lib/firebase/admin";

const COLLECTION = "transactions";

async function verifyAuth(req) {
  if (!adminAuth || !adminDb) {
    return null;
  }
  const authHeader = req.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  const idToken = authHeader.substring(7);
  try {
    return await adminAuth.verifyIdToken(idToken);
  } catch {
    return null;
  }
}

export async function GET(req) {
  const decoded = await verifyAuth(req);
  if (!decoded) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = decoded.uid;
  const { searchParams } = new URL(req.url);
  const limitCount = Math.min(200, Math.max(1, parseInt(searchParams.get("limitCount") || "50", 10)));
  const type = searchParams.get("type");

  try {
    let ref = adminDb.collection(COLLECTION).where("userId", "==", userId);
    if (type === "income" || type === "expense") {
      ref = ref.where("type", "==", type);
    }
    const snapshot = await ref.orderBy("date", "desc").limit(limitCount).get();
    const transactions = snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
    }));

    return NextResponse.json({ transactions });
  } catch (error) {
    console.error("GET /api/transactions error:", error);
    return NextResponse.json({ error: "Failed to fetch transactions" }, { status: 500 });
  }
}

export async function POST(req) {
  const decoded = await verifyAuth(req);
  if (!decoded) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = decoded.uid;
  try {
    const body = await req.json();
    const { description, amount, type, category, date, paymentMethod, notes, currency } = body;

    const numAmount = Number(amount);
    if (
      !description ||
      !Number.isFinite(numAmount) ||
      numAmount <= 0 ||
      !["income", "expense"].includes(type) ||
      !category ||
      !date ||
      !paymentMethod
    ) {
      return NextResponse.json({ error: "Invalid or missing required fields" }, { status: 400 });
    }

    const docRef = await adminDb.collection(COLLECTION).add({
      userId,
      description: String(description).trim(),
      amount: numAmount,
      currency: currency || "INR",
      type,
      category: String(category).trim(),
      date: String(date).slice(0, 10),
      paymentMethod: String(paymentMethod).trim(),
      notes: String(notes || "").trim(),
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ id: docRef.id, success: true });
  } catch (error) {
    console.error("POST /api/transactions error:", error);
    return NextResponse.json({ error: "Failed to create transaction" }, { status: 500 });
  }
}

export async function DELETE(req) {
  const decoded = await verifyAuth(req);
  if (!decoded) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "Missing transaction id" }, { status: 400 });
  }

  try {
    const docRef = adminDb.collection(COLLECTION).doc(id);
    const docSnap = await docRef.get();
    if (!docSnap.exists) {
      return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
    }
    const data = docSnap.data();
    if (data.userId !== decoded.uid) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await docRef.delete();
    return NextResponse.json({ id, success: true });
  } catch (error) {
    console.error("DELETE /api/transactions error:", error);
    return NextResponse.json({ error: "Failed to delete transaction" }, { status: 500 });
  }
}

export async function PUT(req) {
  const decoded = await verifyAuth(req);
  if (!decoded) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { id, ...rawUpdates } = body;

    if (!id) {
      return NextResponse.json({ error: "Missing transaction id" }, { status: 400 });
    }

    const docRef = adminDb.collection(COLLECTION).doc(id);
    const docSnap = await docRef.get();
    if (!docSnap.exists) {
      return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
    }
    const data = docSnap.data();
    if (data.userId !== decoded.uid) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const updates = {};
    if (rawUpdates.description !== undefined) {
      updates.description = String(rawUpdates.description).trim();
    }
    if (rawUpdates.amount !== undefined) {
      const numAmount = Number(rawUpdates.amount);
      if (!Number.isFinite(numAmount) || numAmount <= 0) {
        return NextResponse.json({ error: "Amount must be positive" }, { status: 400 });
      }
      updates.amount = numAmount;
    }
    if (rawUpdates.type !== undefined) {
      if (!["income", "expense"].includes(rawUpdates.type)) {
        return NextResponse.json({ error: "Invalid transaction type" }, { status: 400 });
      }
      updates.type = rawUpdates.type;
    }
    if (rawUpdates.category !== undefined) {
      updates.category = String(rawUpdates.category).trim();
    }
    if (rawUpdates.date !== undefined) {
      updates.date = String(rawUpdates.date).slice(0, 10);
    }
    if (rawUpdates.paymentMethod !== undefined) {
      updates.paymentMethod = String(rawUpdates.paymentMethod).trim();
    }
    if (rawUpdates.notes !== undefined) {
      updates.notes = String(rawUpdates.notes).trim();
    }
    if (rawUpdates.currency !== undefined) {
      updates.currency = rawUpdates.currency;
    }
    updates.updatedAt = FieldValue.serverTimestamp();

    await docRef.update(updates);
    return NextResponse.json({ id, success: true });
  } catch (error) {
    console.error("PUT /api/transactions error:", error);
    return NextResponse.json({ error: "Failed to update transaction" }, { status: 500 });
  }
}
