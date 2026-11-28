# REST API Reference

Local base URL: `http://localhost:5000/api`.

Protected endpoints require `Authorization: Bearer <JWT>`. Admin endpoints require a JWT for a user whose role is `admin`. JSON request bodies use `Content-Type: application/json`; item creation accepts `multipart/form-data` so an optional image can be uploaded.

## Health and authentication

| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/health` | Public | Server health |
| POST | `/auth/register` | Public | Register `{name,email,password}`; password minimum 8 characters |
| POST | `/auth/login` | Public | Login `{email,password}`; returns JWT and user |
| GET | `/auth/me` | User | Return current authenticated user |

## Items

| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/items` | Public | List items; query params: `q`, `category`, `location`, `type=lost\|found`, `sort=newest\|oldest` |
| GET | `/items/:id` | Public | Retrieve one item |
| POST | `/items` | User | Create report; required fields: `title`, `category`, `description`, `location`, `itemDate`, `listingType`; optional image field `image` |
| GET | `/items/mine` | User | Current user's listings |
| PATCH | `/items/:id` | Owner/Admin | Update title/category/description/location/date; owner can set status `open` or `closed` |
| DELETE | `/items/:id` | Owner/Admin | Delete item and related claims |
| PATCH | `/items/:id/status` | Admin | Set item status to `open`, `claimed`, `returned`, or `closed` |

## Claims and administration

| Method | Path | Access | Description |
|---|---|---|---|
| POST | `/claims` | User | Submit claim `{itemId,message,proof?}` for an open found item |
| GET | `/claims/mine` | User | Current user's claims |
| GET | `/claims` | Admin | Review all claims |
| PATCH | `/claims/:id` | Admin | Approve/reject `{status:"approved"}` or `{status:"rejected"}` |
| GET | `/admin/stats` | Admin | Counts for users, items, claims, lost/found, pending claims and returned items |
| GET | `/admin/items` | Admin | List all items for admin management |

## Typical response/error codes

- `200`: successful retrieval/update/delete.
- `201`: successful registration, item creation or claim creation.
- `400`: missing/invalid fields or invalid status.
- `401`: missing, invalid or expired token.
- `403`: user lacks the required role or does not own the item.
- `404`: requested item/claim/API route not found.
- `409`: duplicate email/claim or conflicting claim state.
- `413`: uploaded image exceeds 3 MB.

For actual request bodies and executable examples, import the Postman collection. Do not send real student identity-card details or personal information to a public test server.
