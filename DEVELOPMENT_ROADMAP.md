# Development Roadmap

## Phase 1 — Foundation (Complete)

- [x] Next.js 16 App Router setup (JavaScript only)
- [x] Firebase Auth + Firestore configuration (client + admin SDK)
- [x] Tailwind CSS with pastel brand palette and dark mode
- [x] AuthContext with email/password and Google authentication
- [x] Core UI component library (Button, Input, Card, Label, Link, ThemeToggle)
- [x] Landing page, login, register, forgot-password pages
- [x] Dashboard layout with sidebar and header

## Phase 2 — Core Financial Modules (Complete)

- [x] Dashboard page with summary cards, recent transactions, budgets, goals
- [x] Transactions page with full CRUD, search, filter, category suggestions
- [x] Budgets page with spending limits and progress tracking
- [x] Savings Goals page with contributions and progress bars
- [x] Analytics page with income/expense charts and category breakdown
- [x] Reports page with CSV export and print support
- [x] AI Insights page (deterministic analysis only)
- [x] AI Assistant page (rule-based intent detection)
- [x] Settings page with currency preferences (INR default)
- [x] API Route Handlers for transactions with admin token verification
- [x] Firestore security rules and indexes

## Phase 3 — Polish & Hardening

- [ ] Production build verification (`npm run build`)
- [ ] Linting (`npm run lint`)
- [ ] Fix vulnerabilities from `npm install` (13 vulnerabilities: 8 moderate, 5 high)
- [ ] User journey testing (signup → add transaction → view dashboard)
- [ ] Dark mode persistence verification
- [ ] Mobile responsiveness testing
- [ ] Error handling edge cases (network failure, unauthenticated access)

## Phase 4 — Future Enhancements (Planned)

- [ ] Budget update/edit modal (currently delete-only in UI)
- [ ] Transaction edit modal (currently delete-only in UI)
- [ ] Pagination for transactions table
- [ ] Notification generation based on budget thresholds
- [ ] PDF export for reports (currently CSV only)
- [ ] Admin panel sub-pages (users, categories, statistics, activity)
- [ ] Firestore user profiles collection integration
- [ ] Future ML: Python FastAPI service for categorization, anomaly detection, pattern analysis
- [ ] Recurring transactions
- [ ] Multi-currency support in transactions
- [ ] Data import/export (CSV import)

## Phase 5 — ML Integration (Future Architecture)

Not implemented in this phase. Planned architecture:

```
Next.js -> Application Backend -> Python FastAPI -> Custom Scikit-learn Models
```

Models:
1. Expense categorization — TF-IDF + Multinomial Naive Bayes
2. Unusual transaction detection — Isolation Forest
3. Spending pattern analysis — K-Means
4. Personalized recommendations
5. Financial assistant — Custom NLP intent classification
