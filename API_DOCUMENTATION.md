# API Documentation

SpendSense exposes Next.js Route Handlers under `/api/`. All endpoints require a valid Firebase ID token in the `Authorization: Bearer <token>` header.

## Authentication

Every route verifies the ID token using the Firebase Admin SDK. If the token is missing or invalid, the endpoint returns `401 Unauthorized`.

### Headers

```
Authorization: Bearer <firebase_id_token>
Content-Type: application/json
```

## Endpoints

### GET /api/transactions

Fetch transactions for the authenticated user.

**Query Parameters**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `limitCount` | number | 50 | Maximum number of transactions |
| `type` | string | — | Filter by `"income"` or `"expense"` |

**Response**
```json
{
  "transactions": [
    {
      "id": "doc_id",
      "userId": "uid",
      "description": "Grocery shopping",
      "amount": 450.00,
      "currency": "INR",
      "type": "expense",
      "category": "Groceries",
      "date": "2026-12-10",
      "paymentMethod": "Cash",
      "notes": "",
      "createdAt": "...",
      "updatedAt": "..."
    }
  ]
}
```

### POST /api/transactions

Create a new transaction.

**Request Body**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `description` | string | Yes | Transaction description |
| `amount` | number | Yes | Transaction amount |
| `type` | string | Yes | `"income"` or `"expense"` |
| `category` | string | Yes | Category name |
| `date` | string | Yes | ISO date string |
| `paymentMethod` | string | Yes | Payment method |
| `notes` | string | No | Optional notes |
| `currency` | string | No | ISO currency code (default: "INR") |

**Response**
```json
{ "id": "doc_id", "success": true }
```

### PUT /api/transactions

Update an existing transaction.

**Request Body**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | Yes | Transaction document ID |
| `description` | string | No | |
| `amount` | number | No | |
| `type` | string | No | |
| `category` | string | No | |
| `date` | string | No | |
| `paymentMethod` | string | No | |
| `notes` | string | No | |
| `currency` | string | No | |

**Response**
```json
{ "id": "doc_id", "success": true }
```

### DELETE /api/transactions

Delete a transaction.

**Query Parameters**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | string | Yes | Transaction document ID |

**Response**
```json
{ "id": "doc_id", "success": true }
```

## Error Responses

| Status | Meaning |
|--------|---------|
| 401 | Unauthorized — missing or invalid ID token |
| 400 | Bad request — missing required fields |
| 403 | Forbidden — user doesn't own the resource |
| 404 | Not found — resource doesn't exist |
| 500 | Server error |

## Ownership

All mutations verify that the authenticated user's UID matches the `userId` field on the document. Cross-user access returns `403 Forbidden`.
