import { collection, query, where, orderBy, getDocs } from "firebase/firestore";
import { assertFirestoreReady, runFirestoreOp } from "@/lib/firebase/firestoreUtils";

const TRANSACTIONS = "transactions";
const BUDGETS = "budgets";
const GOALS = "savingsGoals";

export const reportService = {
  async getTransactions(userId, startDate, endDate) {
    const db = assertFirestoreReady(userId);
    const constraints = [where("userId", "==", userId)];
    if (startDate) constraints.push(where("date", ">=", startDate));
    if (endDate) constraints.push(where("date", "<=", endDate));
    constraints.push(orderBy("date", "asc"));
    const q = query(collection(db, TRANSACTIONS), ...constraints);
    const snapshot = await runFirestoreOp(getDocs(q), {
      label: "Load report transactions",
    });
    return snapshot.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }));
  },

  async getBudgets(userId) {
    const db = assertFirestoreReady(userId);
    const q = query(collection(db, BUDGETS), where("userId", "==", userId));
    const snapshot = await runFirestoreOp(getDocs(q), {
      label: "Load report budgets",
    });
    return snapshot.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }));
  },

  async getGoals(userId) {
    const db = assertFirestoreReady(userId);
    const q = query(collection(db, GOALS), where("userId", "==", userId));
    const snapshot = await runFirestoreOp(getDocs(q), {
      label: "Load report goals",
    });
    return snapshot.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }));
  },

  async generateReportData(userId, startDate, endDate) {
    const [transactions, budgets, goals] = await Promise.all([
      this.getTransactions(userId, startDate, endDate),
      this.getBudgets(userId),
      this.getGoals(userId),
    ]);

    let totalIncome = 0;
    let totalExpenses = 0;
    const categoryBreakdown = {};
    const monthlyData = {};

    transactions.forEach((tx) => {
      const amount = Number(tx.amount || 0);
      const date = tx.date ? String(tx.date).slice(0, 7) : "unknown";
      if (tx.type === "income") {
        totalIncome += amount;
      } else if (tx.type === "expense") {
        totalExpenses += amount;
        categoryBreakdown[tx.category] = (categoryBreakdown[tx.category] || 0) + amount;
      }
      monthlyData[date] = monthlyData[date] || { income: 0, expenses: 0 };
      if (tx.type === "income") monthlyData[date].income += amount;
      else monthlyData[date].expenses += amount;
    });

    return {
      totalIncome,
      totalExpenses,
      netSavings: totalIncome - totalExpenses,
      categoryBreakdown,
      monthlyData,
      transactions,
      budgets,
      goals,
      transactionCount: transactions.length,
    };
  },
};
