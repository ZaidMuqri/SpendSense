/**
 * ML Integration Service
 *
 * This module prepares the application for future custom-trained ML models.
 * No actual ML training or inference is implemented in this phase.
 *
 * Future architecture:
 *   Next.js -> Application Backend -> Python FastAPI -> Custom Scikit-learn Models
 *
 * Planned models:
 *   1. Expense categorization - TF-IDF + Multinomial Naive Bayes
 *   2. Unusual transaction detection - Isolation Forest
 *   3. Spending pattern analysis - K-Means
 *   4. Personalized recommendations - ML-enhanced financial analysis
 *   5. Financial assistant - Custom NLP intent classification
 *
 * All current features function independently of the ML service.
 */

const ML_SERVICE_URL = process.env.NEXT_PUBLIC_ML_SERVICE_URL || "";

/**
 * Suggest a category for a transaction description using a rule-based fallback.
 * This is NOT ML - it's a deterministic keyword matcher used until the ML model is ready.
 */
export function suggestCategory(description) {
  if (!description) return null;
  const text = String(description).toLowerCase();

  const keywordMap = {
    "Food & Dining": ["restaurant", "cafe", "dining", "food", "lunch", "dinner", "breakfast", "pizza", "burger"],
    Groceries: ["grocery", "supermarket", "walmart", "target", "produce", "vegetables", "fruit"],
    Transportation: ["uber", "lyft", "taxi", "bus", "train", "fuel", "gas", "petrol", "metro", "parking"],
    Shopping: ["amazon", "flipkart", "mall", "clothes", "shoes", "fashion", "retail"],
    Entertainment: ["movie", "cinema", "netflix", "spotify", "concert", "game", "gaming"],
    Healthcare: ["doctor", "hospital", "pharmacy", "medicine", "dentist", "clinic", "health"],
    Education: ["school", "college", "tuition", "course", "book", "training", "university"],
    Housing: ["rent", "mortgage", "apartment", "flat", "housing"],
    Utilities: ["electricity", "water", "internet", "wifi", "phone bill", "gas bill", "utility"],
    Travel: ["hotel", "flight", "airline", "booking", "vacation", "trip"],
    "Personal Care": ["salon", "spa", "haircut", "gym", "fitness", "beauty"],
    Subscriptions: ["subscription", "monthly", "yearly plan", "membership"],
  };

  for (const [category, keywords] of Object.entries(keywordMap)) {
    if (keywords.some((kw) => text.includes(kw))) {
      return category;
    }
  }
  return "Other";
}

/**
 * Placeholder for future ML categorization via FastAPI service.
 * Returns null until the ML integration is implemented.
 */
export async function mlCategorize(description) {
  // Future: call ML_SERVICE_URL/categorize
  return null;
}

/**
 * Placeholder for future anomaly detection via ML service.
 * Returns null until the ML integration is implemented.
 */
export async function mlDetectAnomaly(transaction) {
  // Future: call ML_SERVICE_URL/detect-anomaly
  return null;
}

/**
 * Placeholder for future spending pattern analysis via ML service.
 * Returns null until the ML integration is implemented.
 */
export async function mlAnalyzePatterns(transactions) {
  // Future: call ML_SERVICE_URL/analyze-patterns
  return null;
}

export const mlService = {
  suggestCategory,
  mlCategorize,
  mlDetectAnomaly,
  mlAnalyzePatterns,
};

export { ML_SERVICE_URL };
