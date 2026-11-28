# Database Design

MongoDB stores three collections. Mongoose schemas and validation are defined under `src/models/`.

## Users

| Field | Type | Purpose |
|---|---|---|
| `_id` | ObjectId | Primary identifier |
| `name` | String | Display name |
| `email` | String, unique | Login identifier |
| `password` | String | bcrypt password hash; never store plaintext |
| `role` | Enum (`user`, `admin`) | Authorization role |
| `createdAt`, `updatedAt` | Date | Mongoose timestamps |

## Items

| Field | Type | Purpose |
|---|---|---|
| `_id` | ObjectId | Primary identifier |
| `title` | String | Item name |
| `category` | Enum | Electronics, Books, Clothing, Accessories, ID Cards, Keys, Other |
| `description` | String | Identifying description |
| `location` | String | Campus location |
| `itemDate` | Date | Date lost/found; used for sorting |
| `listingType` | Enum (`lost`, `found`) | Report type |
| `imageUrl` | String | Relative path to optional image |
| `status` | Enum (`open`, `claimed`, `returned`, `closed`) | Recovery state |
| `owner` | ObjectId ref User | User who posted the report |

A text index is defined for title, description and location. The API uses escaped keyword and location filters and sorts by item date.

## Claims

| Field | Type | Purpose |
|---|---|---|
| `_id` | ObjectId | Primary identifier |
| `item` | ObjectId ref Item | Found item being claimed |
| `claimant` | ObjectId ref User | User submitting claim |
| `message` | String | Explanation / identifying information |
| `proof` | String | Optional additional information |
| `status` | Enum (`pending`, `approved`, `rejected`) | Admin decision |
| `createdAt`, `updatedAt` | Date | Mongoose timestamps |

A compound unique index on `{ item, claimant }` prevents a user from submitting duplicate claims for the same item.

## Relationships

```mermaid
erDiagram
  USER ||--o{ ITEM : posts
  USER ||--o{ CLAIM : submits
  ITEM ||--o{ CLAIM : receives
  USER {
    ObjectId _id PK
    string name
    string email UK
    string password
    string role
  }
  ITEM {
    ObjectId _id PK
    string title
    string category
    string listingType
    string status
    ObjectId owner FK
  }
  CLAIM {
    ObjectId _id PK
    ObjectId item FK
    ObjectId claimant FK
    string status
  }
```
