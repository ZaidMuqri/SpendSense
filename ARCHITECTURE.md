# Architecture

SpendSense follows a Next.js App Router architecture with client-side Firebase integration for authentication and database operations, backed by server-side Route Handlers for protected API access.

## High-Level Data Flow

```
Client (React) <-> Firebase Client SDK (Auth + Firestore)
Client (React) <-> Next.js Route Handlers <-> Firebase Admin SDK (Firestore)
```

## Layers

### 1. Presentation Layer (`src/app/`, `src/components/`)

- **App Router**: Next.js 16 App Router with route groups `(auth)`, `(dashboard)`
- **Client Components**: All pages are `"use client"` since they use Firebase client SDK, hooks, and browser APIs
- **UI Components**: Reusable Button, Input, Card, Label, Link, ThemeToggle in `src/components/ui/`
- **Layout**: Sidebar, Header, DashboardLayout provide the dashboard shell
- **Providers**: NextThemesProvider + Sonner Toaster in `src/components/providers.js`

### 2. State & Context Layer (`src/contexts/`)

- **AuthContext**: Wraps Firebase Auth `onAuthStateChanged`, exposes `user`, `signInWithEmail`, `signUpWithEmail`, `signInWithGoogle`, `resetPassword`, `signOut`

### 3. Service Layer (`src/services/`)

Each service wraps Firestore collection operations:

| Service | Collection | Operations |
|---------|-----------|------------|
| `transactionService` | `transactions` | create, getById, getByUser, update, delete, getSummary |
| `budgetService` | `budgets` | create, getByUser, getById, update, delete |
| `goalService` | `savingsGoals` | create, getByUser, getById, update, delete, addContribution |
| `notificationService` | `notifications` | create, getByUser, markAsRead, markAllAsRead, delete, getUnreadCount |
| `reportService` | (aggregates) | generateReportData combining transactions, budgets, goals |
| `mlService` | (none) | `suggestCategory` (deterministic keyword matcher), stubs for future ML |

### 4. Data Layer

- **Firebase Client SDK** (`src/lib/firebase/config.js`): `initializeApp`, `getAuth`, `getFirestore` — used directly by client components
- **Firebase Admin SDK** (`src/lib/firebase/admin.js`): `initializeApp`, `getAuth`, `getFirestore` — used in Route Handlers for server-side token verification
- **Auth Client** (`src/lib/auth/client.js`): wraps `signUpWithEmail`, `signInWithEmail`, `signInWithGoogle`, `resetPassword`, `signOut`

### 5. API Layer (`src/app/api/`)

Route Handlers use Firebase Admin SDK to verify ID tokens from the `Authorization: Bearer <token>` header, then perform Firestore operations on behalf of the authenticated user.

### 6. Security

- **Firestore Security Rules** (`firestore.rules`): Owner-based read/write — users can only access their own documents (`userId == request.auth.uid`)
- **Route Handler Auth**: Every endpoint verifies the Firebase ID token via Admin SDK before processing

## Future ML Architecture (Not Implemented)

Per project requirements, no external AI/ML APIs are used. The future architecture is:

```
Next.js -> Application Backend -> Python FastAPI -> Custom Scikit-learn Models
```

Planned models:
1. Expense categorization — TF-IDF + Multinomial Naive Bayes
2. Unusual transaction detection — Isolation Forest
3. Spending pattern analysis — K-Means
4. Personalized recommendations — ML-enhanced financial analysis
5. Financial assistant — Custom NLP intent classification

The `mlService` provides `suggestCategory` as a deterministic keyword matcher today, with `mlCategorize`, `mlDetectAnomaly`, and `mlAnalyzePatterns` as stubs returning `null` until the ML service is ready.

## Theming

- CSS variables in `src/app/globals.css` define the pastel brand palette
- `next-themes` manages light/dark mode with `attribute="class"` and `defaultTheme="light"`
- Theme toggle persists preference via `next-themes` storage

## Constraints

- **JavaScript only**: No `.ts` or `.tsx` files
- **No external AI/ML**: No Gemini, OpenAI, or other external AI APIs
- **No fake data**: All data comes from Firestore; empty states shown when no data exists
- **Deterministic insights only**: AI Insights and AI Assistant use rule-based logic
