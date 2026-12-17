export const BRAND = {
  primary: "#18664E",
  secondary: "#3D876E",
  neutral: "#E6E2D6",
  ivory: "#FAF7F2",
  coral: "#B36E5F",
  champagne: "#C29752",
  dark: "#16241F",
};

export const CURRENCIES = [
  { code: "INR", name: "Indian Rupee", symbol: "₹" },
  { code: "USD", name: "US Dollar", symbol: "$" },
  { code: "EUR", name: "Euro", symbol: "€" },
  { code: "GBP", name: "British Pound", symbol: "£" },
  { code: "AED", name: "UAE Dirham", symbol: "خ.إ." },
  { code: "SAR", name: "Saudi Riyal", symbol: "ر.س." },
  { code: "CAD", name: "Canadian Dollar", symbol: "CA$" },
  { code: "AUD", name: "Australian Dollar", symbol: "A$" },
  { code: "JPY", name: "Japanese Yen", symbol: "¥" },
];

export const DEFAULT_CURRENCY = "INR";

export const EXPENSE_CATEGORIES = [
  "Food & Dining",
  "Groceries",
  "Transportation",
  "Shopping",
  "Entertainment",
  "Healthcare",
  "Education",
  "Housing",
  "Utilities",
  "Travel",
  "Personal Care",
  "Subscriptions",
  "Other",
];

export const INCOME_CATEGORIES = [
  "Salary",
  "Freelance",
  "Business",
  "Investments",
  "Allowance",
  "Gifts",
  "Other",
];

export const TRANSACTION_TYPES = ["income", "expense"];

export const PAYMENT_METHODS = [
  "Cash",
  "Credit Card",
  "Debit Card",
  "UPI",
  "Bank Transfer",
  "Wallet",
  "Cheque",
  "Other",
];

export const BUDGET_STATUS_THRESHOLDS = {
  normal: 0.7,
  warning: 0.9,
};

export const GOAL_STATUSES = ["active", "completed", "paused"];

export const NAVIGATION = [
  { label: "Dashboard", href: "/dashboard", icon: "LayoutDashboard", group: "OVERVIEW" },
  { label: "Transactions", href: "/transactions", icon: "List", group: "MONEY MANAGEMENT" },
  { label: "Budgets", href: "/budgets", icon: "CreditCard", group: "MONEY MANAGEMENT" },
  { label: "Savings Goals", href: "/goals", icon: "PiggyBank", group: "MONEY MANAGEMENT" },
  { label: "Analytics", href: "/analytics", icon: "BarChart", group: "ANALYSIS" },
  { label: "Reports", href: "/reports", icon: "FileText", group: "ANALYSIS" },
  { label: "AI Insights", href: "/insights", icon: "Sparkles", group: "ANALYSIS" },
  { label: "AI Assistant", href: "/assistant", icon: "Bot", group: "ANALYSIS" },
  { label: "Settings", href: "/settings", icon: "Settings", group: "ACCOUNT" },
  { label: "Profile", href: "/settings/profile", icon: "User", group: "ACCOUNT" },
];

export const ADMIN_NAVIGATION = [
  { label: "Users", href: "/admin/users", icon: "Users" },
  { label: "Categories", href: "/admin/categories", icon: "List" },
  { label: "Statistics", href: "/admin/stats", icon: "BarChart" },
  { label: "Activity Logs", href: "/admin/activity", icon: "Activity" },
];

export const DATE_RANGES = [
  { label: "Last 7 Days", value: "7d" },
  { label: "Last 30 Days", value: "30d" },
  { label: "Last 3 Months", value: "3m" },
  { label: "Last 6 Months", value: "6m" },
  { label: "Current Year", value: "ytd" },
  { label: "Custom Range", value: "custom" },
];
