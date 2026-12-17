# Database Schema

SpendSense uses Firebase Cloud Firestore. All collections are user-scoped — every document contains a `userId` field, and Firestore security rules enforce owner-only access.

## Collections

### `transactions`

| Field | Type | Description |
|-------|------|-------------|
| `userId` | string | Firebase Auth UID of the owner |
| `description` | string | Transaction description |
| `amount` | number | Transaction amount (positive number) |
| `currency` | string | ISO currency code (default: "INR") |
| `type` | string | `"income"` or `"expense"` |
| `category` | string | Category name (from EXPENSE_CATEGORIES or INCOME_CATEGORIES) |
| `date` | string | ISO date string (YYYY-MM-DD) |
| `paymentMethod` | string | Payment method (from PAYMENT_METHODS) |
| `notes` | string | Optional notes |
| `createdAt` | timestamp | Server timestamp |
| `updatedAt` | timestamp | Server timestamp |

### `budgets`

| Field | Type | Description |
|-------|------|-------------|
| `userId` | string | Firebase Auth UID |
| `name` | string | Budget name |
| `amount` | number | Budget limit amount |
| `currency` | string | ISO currency code |
| `category` | string | Expense category this budget applies to |
| `period` | string | `"monthly"`, `"weekly"`, or `"yearly"` |
| `spent` | number | Amount spent (updated by application logic) |
| `createdAt` | timestamp | Server timestamp |
| `updatedAt` | timestamp | Server timestamp |

### `savingsGoals`

| Field | Type | Description |
|-------|------|-------------|
| `userId` | string | Firebase Auth UID |
| `name` | string | Goal name |
| `targetAmount` | number | Target savings amount |
| `currentAmount` | number | Current saved amount |
| `targetDate` | string \| null | Optional target date (ISO) |
| `createdAt` | timestamp | Server timestamp |
| `updatedAt` | timestamp | Server timestamp |

### `notifications`

| Field | Type | Description |
|-------|------|-------------|
| `userId` | string | Firebase Auth UID |
| `title` | string | Notification title |
| `body` | string | Notification body text |
| `type` | string | Notification type (e.g., "budget_alert", "goal_milestone") |
| `read` | boolean | Whether the notification has been read |
| `createdAt` | timestamp | Server timestamp |

### `users`

| Field | Type | Description |
|-------|------|-------------|
| `userId` | string | Firebase Auth UID (document ID) |
| `displayName` | string | User's display name |
| `email` | string | User's email |
| `currency` | string | Preferred currency code (default: "INR") |
| `createdAt` | timestamp | Server timestamp |

## Indexes

Composite indexes are defined in `firestore.indexes.json` for:

- `transactions`: userId + date (descending) + createdAt (descending)
- `budgets`: userId + createdAt (descending)
- `savingsGoals`: userId + createdAt (descending)
- `notifications`: userId + createdAt (descending) + read (ascending)

## Security Rules

All collections enforce owner-only access via `firestore.rules`:

```
allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
```

A default `match /{document=**}` rule denies all other access.
