# System Architecture

The project uses a browser → Express REST API → MongoDB architecture.

```mermaid
flowchart LR
  U[Student / Administrator browser] -->|HTML CSS ES module JS; Fetch API| E[Node.js + Express]
  E --> MW[Helmet, rate limit, auth, upload middleware]
  MW --> R[REST route handlers]
  R --> M[Mongoose models]
  M --> DB[(MongoDB: Users, Items, Claims)]
  E --> AS[Static assets and uploaded images]
```

## Request flow

1. The browser loads `public/index.html`, `public/styles.css`, and `public/app.js` from Express static hosting.
2. The browser uses Fetch API to call `/api/...` endpoints.
3. Public routes allow browsing and authentication. Protected routes require `Authorization: Bearer <JWT>`.
4. `protect` verifies the JWT and loads the user. `adminOnly` checks the role.
5. Route handlers validate input and use Mongoose models to read/write MongoDB.
6. JSON responses update the page through DOM manipulation.

## Main code areas

- `server.js`: configuration, security middleware, static hosting, route registration, MongoDB connection and error handling.
- `src/routes/`: authentication, item, claim and administrator REST endpoints.
- `src/models/`: Mongoose schemas and indexes.
- `src/middleware/`: JWT authentication and image upload checks.
- `public/`: responsive frontend.
- `seed/`: repeatable sample data setup.
