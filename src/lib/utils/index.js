import { DEFAULT_CURRENCY } from "@/constants";

export function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

export function getStoredCurrency() {
  if (typeof window === "undefined") return DEFAULT_CURRENCY;
  return localStorage.getItem("spendsense_currency") || DEFAULT_CURRENCY;
}

export function formatCurrency(amount, currency = DEFAULT_CURRENCY, options = {}) {
  const symbols = {
    INR: "₹",
    USD: "$",
    EUR: "€",
    GBP: "£",
    AED: "خ.إ.",
    SAR: "ر.س.",
    CAD: "CA$",
    AUD: "A$",
    JPY: "¥",
  };
  const num = Number(amount || 0);
  const symbol = symbols[currency] || currency;
  const abs = Math.abs(num);
  const { decimals = 2 } = options;
  const locale = currency === "INR" ? "en-IN" : undefined;
  const formatted = abs.toLocaleString(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  const sign = num < 0 ? "-" : "";
  return `${sign}${symbol}${formatted}`;
}

export function formatDate(date) {
  if (!date) return "—";
  return new Date(date).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatShortDate(date) {
  if (!date) return "—";
  return new Date(date).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

export function formatRelativeDate(date) {
  const d = new Date(date);
  const now = new Date();
  const diffMs = now - d;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  return formatDate(d);
}

export function getMonthLabel(date) {
  return new Date(date).toLocaleDateString(undefined, {
    month: "short",
    year: "numeric",
  });
}

export function parseCurrencyString(value) {
  if (value === null || value === undefined || value === "") return 0;
  const cleaned = String(value).replace(/[^0-9.-]/g, "");
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
}

export function debounce(func, wait) {
  let timeout;
  return function (...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), wait);
  };
}

export function generateId() {
  return (
    Date.now().toString(36) + Math.random().toString(36).slice(2, 9)
  );
}

export function truncate(text, length = 50) {
  if (!text) return "";
  if (text.length <= length) return text;
  return `${text.slice(0, length)}...`;
}

export function getCurrencySymbol(currency) {
  const symbols = {
    INR: "₹",
    USD: "$",
    EUR: "€",
    GBP: "£",
    AED: "خ.إ.",
    SAR: "ر.س.",
    CAD: "CA$",
    AUD: "A$",
    JPY: "¥",
  };
  return symbols[currency] || currency;
}

export const CHART_PALETTE = [
  "var(--blue-dark)",
  "var(--blue-dark)",
  "var(--sand)",
  "var(--coral)",
  "var(--muted)",
  "var(--sand)",
  "var(--muted)",
];
