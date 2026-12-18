"use client";

import { useState, useEffect } from "react";
import { Download, Printer, FileText } from "lucide-react";
import { toast } from "sonner";
import { jsPDF } from "jspdf";
import "jspdf-autotable";
import { useAuth } from "@/contexts/AuthContext";
import { reportService } from "@/services/reports";
import { formatCurrency, formatDate, getStoredCurrency } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";

export default function ReportsPage() {
  const { user } = useAuth();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [currency] = useState(() => getStoredCurrency());

  useEffect(() => {
    if (!user) return;
    let active = true;
    reportService
      .generateReportData(user.uid, startDate || undefined, endDate || undefined)
      .then((data) => {
        if (!active) return;
        setReport(data);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        toast.error("Failed to load report");
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, startDate, endDate]);

  const exportCSV = () => {
    if (!report) return;
    const rows = [
      ["Date", "Description", "Category", "Type", "Amount", "Payment Method"],
      ...report.transactions.map((tx) => [
        formatDate(tx.date),
        tx.description,
        tx.category,
        tx.type,
        tx.amount,
        tx.paymentMethod,
      ]),
    ];
    const csvContent = rows
      .map((row) => row.map((cell) => `"${String(cell ?? "")}"`).join(","))
      .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `spendsense-report-${new Date().toISOString().split("T")[0]}.csv`
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("CSV exported");
  };

  const printReport = () => {
    window.print();
  };

  const exportPDF = () => {
    if (!report) return;
    const doc = new jsPDF();
    const title = "SpendSense Financial Report";
    const dateStr = new Date().toLocaleDateString();

    doc.setFontSize(18);
    doc.setTextColor(22, 36, 31);
    doc.text(title, 20, 20);
    doc.setFontSize(11);
    doc.setTextColor(90, 107, 99);
    doc.text(`Generated on ${dateStr}`, 20, 29);

    doc.setFontSize(13);
    doc.setTextColor(22, 36, 31);
    doc.text("Summary", 20, 44);
    doc.setFontSize(10.5);
    doc.setTextColor(75, 96, 87);
    doc.text(`Total Income: ${formatCurrency(report.totalIncome, currency)}`, 20, 53);
    doc.text(`Total Expenses: ${formatCurrency(report.totalExpenses, currency)}`, 20, 61);
    doc.text(`Net Savings: ${formatCurrency(report.netSavings, currency)}`, 20, 69);
    doc.text(`Transaction Count: ${report.transactionCount}`, 20, 77);

    doc.setFontSize(13);
    doc.setTextColor(22, 36, 31);
    doc.text("Transactions", 20, 94);

    const headers = ["Date", "Description", "Category", "Type", "Amount"];
    const rows = report.transactions.map((tx) => [
      formatDate(tx.date),
      tx.description,
      tx.category,
      tx.type,
      `${tx.type === "income" ? "+" : "-"}${formatCurrency(
        tx.amount,
        tx.currency || currency
      )}`,
    ]);

    doc.autoTable({
      startY: 100,
      head: [headers],
      body: rows,
      theme: "grid",
      headStyles: { fillColor: [24, 102, 78], textColor: [255, 255, 255] },
      alternateRowStyles: { fillColor: [250, 247, 242] },
      margin: { left: 20, right: 20 },
    });

    doc.save(`spendsense-report-${new Date().toISOString().split("T")[0]}.pdf`);
    toast.success("PDF exported");
  };

  const categoryBreakdown = report
    ? Object.entries(report.categoryBreakdown)
        .map(([category, amount]) => ({ category, amount }))
        .sort((a, b) => b.amount - a.amount)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--blue-dark)]">
            Statements
          </p>
          <h2 className="mt-1 font-serif-display text-3xl font-normal text-[var(--ink)]">
            Reports
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Filter by period and export your statement as CSV, PDF, or print.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 print:hidden">
          <Button variant="outline" size="small" onClick={exportCSV}>
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>
          <Button variant="outline" size="small" onClick={printReport}>
            <Printer className="h-3.5 w-3.5" />
            Print
          </Button>
          <Button size="small" onClick={exportPDF}>
            <FileText className="h-3.5 w-3.5" />
            Export PDF
          </Button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-[var(--muted)]">Total Income</p>
            <p className="mt-2 text-xl font-semibold tabular-nums text-[var(--blue-dark)]">
              {report ? formatCurrency(report.totalIncome, currency) : formatCurrency(0, currency)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-[var(--muted)]">Total Expenses</p>
            <p className="mt-2 text-xl font-semibold tabular-nums text-[var(--coral)]">
              {report ? formatCurrency(report.totalExpenses, currency) : formatCurrency(0, currency)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-[var(--muted)]">Net Savings</p>
            <p
              className={`mt-2 text-xl font-semibold tabular-nums ${
                report && report.netSavings < 0
                  ? "text-[var(--coral)]"
                  : "text-[var(--blue-dark)]"
              }`}
            >
              {report ? formatCurrency(report.netSavings, currency) : formatCurrency(0, currency)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-[var(--muted)]">Transactions</p>
            <p className="mt-2 text-xl font-semibold tabular-nums text-[var(--ink)]">
              {report ? report.transactionCount : 0}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Date Range Filters */}
      <Card className="print:hidden">
        <CardContent className="p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="startDate">From date</Label>
              <Input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="endDate">To date</Label>
              <Input
                id="endDate"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="h-64 rounded-2xl bg-white border border-[var(--line)] animate-pulse" />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle>Category breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              {categoryBreakdown.length === 0 ? (
                <p className="py-8 text-center text-xs text-[var(--muted)]">
                  No expense data available for this range.
                </p>
              ) : (
                <div className="divide-y divide-[var(--line)]">
                  {categoryBreakdown.map(({ category, amount }) => (
                    <div
                      key={category}
                      className="flex items-center justify-between py-3 text-sm"
                    >
                      <span className="text-[var(--muted)]">{category}</span>
                      <span className="font-semibold tabular-nums text-[var(--ink)]">
                        {formatCurrency(amount, currency)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>Statement entries</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {!report?.transactions?.length ? (
                <p className="py-10 text-center text-xs text-[var(--muted)]">
                  No transactions in this range.
                </p>
              ) : (
                <div
                  tabIndex={0}
                  role="region"
                  aria-label="Statement transactions"
                  className="overflow-x-auto"
                >
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[var(--line)] bg-[var(--background)]/70 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                        <th className="py-3 pl-6 pr-3">Date</th>
                        <th className="py-3 px-3">Description</th>
                        <th className="py-3 px-3">Category</th>
                        <th className="py-3 pl-3 pr-6 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--line)]">
                      {report.transactions.slice(0, 25).map((tx) => (
                        <tr key={tx.id}>
                          <td className="py-3 pl-6 pr-3 text-xs text-[var(--muted)]">
                            {formatDate(tx.date)}
                          </td>
                          <td className="py-3 px-3 font-medium text-[var(--ink)]">
                            {tx.description}
                          </td>
                          <td className="py-3 px-3 text-xs text-[var(--muted)]">
                            {tx.category}
                          </td>
                          <td
                            className={`py-3 pl-3 pr-6 text-right font-semibold tabular-nums ${
                              tx.type === "income"
                                ? "text-[var(--blue-dark)]"
                                : "text-[var(--coral)]"
                            }`}
                          >
                            {tx.type === "income" ? "+" : "-"}
                            {formatCurrency(tx.amount, tx.currency || currency)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
